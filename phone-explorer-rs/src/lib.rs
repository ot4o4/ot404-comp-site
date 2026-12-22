mod math;
mod mesh;
mod phone;

use core::f32::consts::PI;
use math::{clamp, damp, ray_aabb, ray_triangle, shortest_angle_diff, Mat4, Vec3};
use mesh::{MeshBuilder, VERTEX_STRIDE};
use phone::{build_smartphone, PartSpec, PART_COUNT};

/// Packed per-part render metadata exported to WebGL each frame.
/// 12 floats per part:
/// [0..3]  offset (x, y, z)
/// [3]     alpha (0..1)
/// [4]     highlight (0..1, hover/select rim glow)
/// [5]     index_offset (as f32)
/// [6]     index_count (as f32)
/// [7]     screen_x (0..1 normalized canvas coords)
/// [8]     screen_y (0..1 normalized canvas coords)
/// [9]     screen_visible (1.0 if in front of camera, else 0.0)
/// [10]    is_transparent_pass (1.0 if alpha < 0.98)
/// [11]    selected (1.0 if selected, 0.5 if hovered, 0.0 otherwise)
pub const PART_META_STRIDE: usize = 12;

/// Packed camera + global uniform data:
/// [0..16]  view_proj (Mat4)
/// [16..19] eye_pos (Vec3)
/// [19]     time (f32)
/// [20]     explode_current (f32)
/// [21]     xray_current (f32)
/// [22]     selected_part (f32, -1 if none)
/// [23]     hovered_part (f32, -1 if none)
pub const CAMERA_DATA_LEN: usize = 24;

struct Engine {
    vertices: Vec<f32>,
    indices: Vec<u32>,
    parts: Vec<PartSpec>,

    // Runtime per-part smooth state
    part_offsets: [Vec3; PART_COUNT],
    part_alphas: [f32; PART_COUNT],
    part_highlights: [f32; PART_COUNT],

    // Packed output buffers read by JS/WebGL2 without allocations
    part_meta: [f32; PART_COUNT * PART_META_STRIDE],
    camera_data: [f32; CAMERA_DATA_LEN],

    // Orbital camera state with inertia & smooth spring targets
    yaw: f32,
    pitch: f32,
    dist: f32,
    target: Vec3,

    yaw_vel: f32,
    pitch_vel: f32,

    goal_yaw: f32,
    goal_pitch: f32,
    goal_dist: f32,
    goal_target: Vec3,
    camera_guided: bool,

    dragging: bool,
    last_px: f32,
    last_py: f32,

    // Explode & X-Ray state
    explode_current: f32,
    explode_target: f32,
    xray_current: f32,
    xray_target: f32,

    // Selection & hover
    selected_part: i32,
    hovered_part: i32,

    // Viewport & cached matrices
    width: f32,
    height: f32,
    view_proj: Mat4,
    inv_view_proj: Mat4,
    eye: Vec3,
    time: f32,
    idle_time: f32,
    reduced_motion: bool,
}

impl Engine {
    fn new() -> Self {
        let mut mb = MeshBuilder::new();
        let parts = build_smartphone(&mut mb);

        let mut engine = Self {
            vertices: mb.vertices,
            indices: mb.indices,
            parts,
            part_offsets: [Vec3::ZERO; PART_COUNT],
            part_alphas: [1.0; PART_COUNT],
            part_highlights: [0.0; PART_COUNT],
            part_meta: [0.0; PART_COUNT * PART_META_STRIDE],
            camera_data: [0.0; CAMERA_DATA_LEN],
            yaw: 0.44,
            pitch: 0.14,
            dist: 2.95,
            target: Vec3::ZERO,
            yaw_vel: 0.0,
            pitch_vel: 0.0,
            goal_yaw: 0.44,
            goal_pitch: 0.14,
            goal_dist: 2.95,
            goal_target: Vec3::ZERO,
            camera_guided: false,
            dragging: false,
            last_px: 0.0,
            last_py: 0.0,
            explode_current: 0.0,
            explode_target: 0.0,
            xray_current: 0.0,
            xray_target: 0.0,
            selected_part: -1,
            hovered_part: -1,
            width: 800.0,
            height: 600.0,
            view_proj: Mat4::identity(),
            inv_view_proj: Mat4::identity(),
            eye: Vec3::new(0.0, 0.0, 2.65),
            time: 0.0,
            idle_time: 0.0,
            reduced_motion: false,
        };
        engine.update_matrices();
        engine.pack_outputs();
        engine
    }

    fn update_matrices(&mut self) {
        let aspect = (self.width / self.height.max(1.0)).max(0.3);
        // Slightly widen framing on portrait/narrow viewports and when exploded so all layers stay in frame
        let portrait_boost = if aspect < 0.95 { (0.95 - aspect) * 0.75 } else { 0.0 };
        let explode_boost = self.explode_current * 0.42;
        let eff_dist = self.dist + portrait_boost + explode_boost;

        let cp = self.pitch.cos();
        let sp = self.pitch.sin();
        let cy = self.yaw.cos();
        let sy = self.yaw.sin();

        // Subtle organic floating breath when idle
        let float_y = if self.reduced_motion {
            0.0
        } else {
            (self.time * 1.15).sin() * 0.012
        };

        let center = self.target + Vec3::new(0.0, float_y, 0.0);
        let eye = Vec3::new(
            center.x + eff_dist * cp * sy,
            center.y + eff_dist * sp,
            center.z + eff_dist * cp * cy,
        );
        self.eye = eye;

        let proj = Mat4::perspective(34.0 * PI / 180.0, aspect, 0.08, 30.0);
        let view = Mat4::look_at(eye, center, Vec3::new(0.0, 1.0, 0.0));
        self.view_proj = proj.mul(view);
        self.inv_view_proj = self.view_proj.inverse().unwrap_or_else(Mat4::identity);
    }

    fn tick(&mut self, raw_dt: f32) -> u32 {
        let dt = clamp(raw_dt, 0.001, 0.05);
        self.time += dt;

        let snap = if self.reduced_motion { 40.0 } else { 9.5 };
        let cam_snap = if self.reduced_motion { 40.0 } else { 7.5 };

        if !self.dragging {
            self.idle_time += dt;
            if self.camera_guided {
                let dy = shortest_angle_diff(self.yaw, self.goal_yaw);
                self.yaw = damp(self.yaw, self.yaw + dy, cam_snap, dt);
                self.pitch = damp(self.pitch, self.goal_pitch, cam_snap, dt);
                self.dist = damp(self.dist, self.goal_dist, cam_snap, dt);
                self.target = Vec3::new(
                    damp(self.target.x, self.goal_target.x, cam_snap, dt),
                    damp(self.target.y, self.goal_target.y, cam_snap, dt),
                    damp(self.target.z, self.goal_target.z, cam_snap, dt),
                );
                if dy.abs() < 0.002
                    && (self.pitch - self.goal_pitch).abs() < 0.002
                    && (self.dist - self.goal_dist).abs() < 0.004
                    && (self.target - self.goal_target).len() < 0.004
                {
                    self.camera_guided = false;
                }
            } else {
                // Smooth inertia decay after user drag
                self.yaw += self.yaw_vel * dt;
                self.pitch = clamp(self.pitch + self.pitch_vel * dt, -1.28, 1.28);
                let decay = (-7.0 * dt).exp();
                self.yaw_vel *= decay;
                self.pitch_vel *= decay;
                if self.yaw_vel.abs() < 0.001 {
                    self.yaw_vel = 0.0;
                }
                if self.pitch_vel.abs() < 0.001 {
                    self.pitch_vel = 0.0;
                }

                // Gentle showcase slow orbit when nothing is selected and untouched
                if !self.reduced_motion
                    && self.selected_part < 0
                    && self.idle_time > 1.8
                    && self.yaw_vel.abs() < 0.01
                {
                    self.yaw += 0.14 * dt;
                }
                self.dist = damp(self.dist, self.goal_dist, cam_snap, dt);
                self.target = Vec3::new(
                    damp(self.target.x, self.goal_target.x, cam_snap, dt),
                    damp(self.target.y, self.goal_target.y, cam_snap, dt),
                    damp(self.target.z, self.goal_target.z, cam_snap, dt),
                );
            }
        } else {
            self.idle_time = 0.0;
            self.dist = damp(self.dist, self.goal_dist, cam_snap, dt);
        }

        self.explode_current = damp(self.explode_current, self.explode_target, snap, dt);
        self.xray_current = damp(self.xray_current, self.xray_target, snap, dt);

        // Update each component's exploded offset, highlight & X-Ray/focus transparency
        let selected_internal = if self.selected_part >= 0 && (self.selected_part as usize) < PART_COUNT {
            self.parts[self.selected_part as usize].is_internal
        } else {
            false
        };

        for i in 0..PART_COUNT {
            let p = self.parts[i];
            let is_sel = self.selected_part == i as i32;
            let is_hov = self.hovered_part == i as i32;

            // Smooth exploded displacement + subtle lift when selected
            let mut off = p.explode_offset * self.explode_current;
            if is_sel {
                let lift_dir = if p.explode_offset.len() > 0.01 {
                    p.explode_offset.normalize()
                } else {
                    Vec3::new(0.0, 0.0, 1.0)
                };
                off = off + lift_dir * 0.045;
            }
            self.part_offsets[i] = Vec3::new(
                damp(self.part_offsets[i].x, off.x, snap, dt),
                damp(self.part_offsets[i].y, off.y, snap, dt),
                damp(self.part_offsets[i].z, off.z, snap, dt),
            );

            // Highlight intensity
            let target_hl = if is_sel {
                1.0
            } else if is_hov {
                0.55
            } else {
                0.0
            };
            self.part_highlights[i] = damp(self.part_highlights[i], target_hl, 13.0, dt);

            // Alpha (X-Ray ghosts outer shells, and selecting an internal part softens shells slightly)
            let mut target_alpha = 1.0f32;
            if self.xray_current > 0.01 && p.is_shell && !is_sel {
                target_alpha = 1.0 - 0.80 * self.xray_current;
            } else if selected_internal && p.is_shell && self.explode_current < 0.55 {
                target_alpha = 0.24;
            } else if self.selected_part >= 0 && !is_sel && !is_hov && self.xray_current > 0.5 {
                target_alpha = 0.55;
            }
            self.part_alphas[i] = damp(self.part_alphas[i], target_alpha, 10.0, dt);
        }

        self.update_matrices();
        self.pack_outputs();
        1
    }

    fn pack_outputs(&mut self) {
        for i in 0..16 {
            self.camera_data[i] = self.view_proj.m[i];
        }
        self.camera_data[16] = self.eye.x;
        self.camera_data[17] = self.eye.y;
        self.camera_data[18] = self.eye.z;
        self.camera_data[19] = self.time;
        self.camera_data[20] = self.explode_current;
        self.camera_data[21] = self.xray_current;
        self.camera_data[22] = self.selected_part as f32;
        self.camera_data[23] = self.hovered_part as f32;

        for i in 0..PART_COUNT {
            let p = self.parts[i];
            let off = self.part_offsets[i];
            let anchor = p.anchor_local + off;
            let (cx, cy, cz, cw) = self.view_proj.project_point(anchor);
            let visible = if cw > 0.05 && cz >= -cw && cz <= cw { 1.0 } else { 0.0 };
            let sx = if cw.abs() > 1e-5 { (cx / cw) * 0.5 + 0.5 } else { -1.0 };
            let sy = if cw.abs() > 1e-5 { 0.5 - (cy / cw) * 0.5 } else { -1.0 };

            let base = i * PART_META_STRIDE;
            self.part_meta[base + 0] = off.x;
            self.part_meta[base + 1] = off.y;
            self.part_meta[base + 2] = off.z;
            self.part_meta[base + 3] = self.part_alphas[i];
            self.part_meta[base + 4] = self.part_highlights[i];
            self.part_meta[base + 5] = p.span.i_offset as f32;
            self.part_meta[base + 6] = p.span.i_count as f32;
            self.part_meta[base + 7] = sx;
            self.part_meta[base + 8] = sy;
            self.part_meta[base + 9] = visible;
            self.part_meta[base + 10] = if self.part_alphas[i] < 0.96 { 1.0 } else { 0.0 };
            self.part_meta[base + 11] = if self.selected_part == i as i32 {
                1.0
            } else if self.hovered_part == i as i32 {
                0.5
            } else {
                0.0
            };
        }
    }

    /// Exact 3D ray-triangle hit-testing in Rust!
    /// When X-Ray is enabled (or a shell is ghosted), rays pass cleanly through ghosted outer glass
    /// so you can click internal components directly!
    fn pick_at(&self, px: f32, py: f32) -> i32 {
        if self.width < 1.0 || self.height < 1.0 {
            return -1;
        }
        let ndc_x = (px / self.width) * 2.0 - 1.0;
        let ndc_y = 1.0 - (py / self.height) * 2.0;

        let p_near = Mat4::unproject_ndc(self.inv_view_proj, ndc_x, ndc_y, -1.0);
        let p_far = Mat4::unproject_ndc(self.inv_view_proj, ndc_x, ndc_y, 1.0);
        let dir = (p_far - p_near).normalize();
        let origin = self.eye;

        let mut best_t = 1e9f32;
        let mut best_part = -1i32;

        // First pass: test solid/non-ghosted parts (and if X-Ray is on, skip heavily ghosted shells so inner chips are clickable!)
        for i in 0..PART_COUNT {
            if self.xray_current > 0.45 && self.parts[i].is_shell && self.selected_part != i as i32 {
                continue;
            }
            if let Some(t) = self.intersect_part(i, origin, dir, best_t) {
                best_t = t;
                best_part = i as i32;
            }
        }

        // Fallback pass: if X-Ray is on and ray missed internal parts, allow clicking the glass shell itself
        if best_part < 0 && self.xray_current > 0.45 {
            for i in 0..PART_COUNT {
                if !self.parts[i].is_shell {
                    continue;
                }
                if let Some(t) = self.intersect_part(i, origin, dir, best_t) {
                    best_t = t;
                    best_part = i as i32;
                }
            }
        }

        best_part
    }

    fn intersect_part(&self, part_idx: usize, origin: Vec3, dir: Vec3, max_t: f32) -> Option<f32> {
        let span = self.parts[part_idx].span;
        let off = self.part_offsets[part_idx];
        let bmin = span.aabb_min + off - Vec3::new(0.01, 0.01, 0.01);
        let bmax = span.aabb_max + off + Vec3::new(0.01, 0.01, 0.01);

        let aabb_t = ray_aabb(origin, dir, bmin, bmax)?;
        if aabb_t > max_t {
            return None;
        }

        let local_origin = origin - off;
        let mut closest = max_t;
        let mut hit = false;
        let mut idx = span.i_offset;
        let end = span.i_offset + span.i_count;

        while idx + 2 < end {
            let i0 = self.indices[idx] as usize * VERTEX_STRIDE;
            let i1 = self.indices[idx + 1] as usize * VERTEX_STRIDE;
            let i2 = self.indices[idx + 2] as usize * VERTEX_STRIDE;
            let v0 = Vec3::new(self.vertices[i0], self.vertices[i0 + 1], self.vertices[i0 + 2]);
            let v1 = Vec3::new(self.vertices[i1], self.vertices[i1 + 1], self.vertices[i1 + 2]);
            let v2 = Vec3::new(self.vertices[i2], self.vertices[i2 + 1], self.vertices[i2 + 2]);

            if let Some(t) = ray_triangle(local_origin, dir, v0, v1, v2) {
                if t < closest {
                    closest = t;
                    hit = true;
                }
            }
            idx += 3;
        }

        if hit { Some(closest) } else { None }
    }

    fn select_part(&mut self, part_id: i32, focus_camera: bool) {
        if part_id < 0 || (part_id as usize) >= PART_COUNT {
            self.selected_part = -1;
            if focus_camera {
                self.goal_target = Vec3::ZERO;
                self.goal_dist = 2.95;
                self.camera_guided = true;
            }
            return;
        }
        self.selected_part = part_id;
        let p = self.parts[part_id as usize];

        if focus_camera {
            // Automatically explode if user selects an internal component while assembled!
            if p.is_internal && self.explode_target < 0.72 && self.xray_target < 0.5 {
                self.explode_target = p.focus_explode;
            } else if !p.is_internal && p.focus_explode > self.explode_target && p.id != 0 {
                // Gently keep user's current explode if already opened
            }
            let target_off = p.explode_offset * self.explode_target;
            let center = (p.span.aabb_min + p.span.aabb_max) * 0.5 + target_off;
            self.goal_target = center * 0.72;
            self.goal_yaw = p.focus_yaw;
            self.goal_pitch = p.focus_pitch;
            self.goal_dist = p.focus_dist;
            self.yaw_vel = 0.0;
            self.pitch_vel = 0.0;
            self.camera_guided = true;
            self.idle_time = 0.0;
        }
    }
}

static mut ENGINE: Option<Engine> = None;

#[inline]
fn with_engine<R>(f: impl FnOnce(&mut Engine) -> R) -> R {
    unsafe {
        let ptr = core::ptr::addr_of_mut!(ENGINE);
        if (*ptr).is_none() {
            *ptr = Some(Engine::new());
        }
        f((*ptr).as_mut().unwrap())
    }
}

#[no_mangle]
pub extern "C" fn init() -> u32 {
    with_engine(|_| PART_COUNT as u32)
}

#[no_mangle]
pub extern "C" fn resize(w: f32, h: f32) {
    with_engine(|e| {
        e.width = w.max(1.0);
        e.height = h.max(1.0);
        e.update_matrices();
        e.pack_outputs();
    });
}

#[no_mangle]
pub extern "C" fn set_reduced_motion(v: u32) {
    with_engine(|e| e.reduced_motion = v != 0);
}

#[no_mangle]
pub extern "C" fn pointer_down(x: f32, y: f32) {
    with_engine(|e| {
        e.dragging = true;
        e.camera_guided = false;
        e.last_px = x;
        e.last_py = y;
        e.yaw_vel = 0.0;
        e.pitch_vel = 0.0;
        e.idle_time = 0.0;
    });
}

#[no_mangle]
pub extern "C" fn pointer_move(x: f32, y: f32, dragging: u32) -> i32 {
    with_engine(|e| {
        if dragging != 0 && e.dragging {
            let dx = x - e.last_px;
            let dy = y - e.last_py;
            e.last_px = x;
            e.last_py = y;
            let sens = 0.0085;
            let d_yaw = -dx * sens;
            let d_pitch = dy * sens;
            e.yaw += d_yaw;
            e.pitch = clamp(e.pitch + d_pitch, -1.28, 1.28);
            e.yaw_vel = clamp(d_yaw * 42.0, -5.0, 5.0);
            e.pitch_vel = clamp(d_pitch * 42.0, -4.0, 4.0);
            e.idle_time = 0.0;
            e.hovered_part
        } else {
            let hit = e.pick_at(x, y);
            e.hovered_part = hit;
            hit
        }
    })
}

#[no_mangle]
pub extern "C" fn pointer_up() {
    with_engine(|e| {
        e.dragging = false;
    });
}

#[no_mangle]
pub extern "C" fn zoom_delta(delta: f32) {
    with_engine(|e| {
        e.camera_guided = false;
        e.goal_dist = clamp(e.goal_dist + delta, 1.15, 4.4);
        e.idle_time = 0.0;
    });
}

#[no_mangle]
pub extern "C" fn nudge_orbit(dyaw: f32, dpitch: f32) {
    with_engine(|e| {
        e.camera_guided = false;
        e.yaw += dyaw;
        e.pitch = clamp(e.pitch + dpitch, -1.28, 1.28);
        e.idle_time = 0.0;
    });
}

#[no_mangle]
pub extern "C" fn set_explode(value: f32) {
    with_engine(|e| {
        let next = clamp(value, 0.0, 1.0);
        // Swing gently to a crisp 3/4 exploded angle when opening from near-front
        if next > 0.65 && e.explode_target < 0.4 && e.selected_part < 0 {
            e.goal_yaw = 0.76;
            e.goal_pitch = 0.16;
            e.camera_guided = true;
        }
        e.explode_target = next;
        e.idle_time = 0.0;
    });
}

#[no_mangle]
pub extern "C" fn get_explode() -> f32 {
    with_engine(|e| e.explode_target)
}

#[no_mangle]
pub extern "C" fn set_xray(enabled: u32) {
    with_engine(|e| {
        e.xray_target = if enabled != 0 { 1.0 } else { 0.0 };
        e.idle_time = 0.0;
    });
}

#[no_mangle]
pub extern "C" fn get_xray() -> u32 {
    with_engine(|e| if e.xray_target > 0.5 { 1 } else { 0 })
}

#[no_mangle]
pub extern "C" fn flip_view() {
    with_engine(|e| {
        e.goal_yaw = e.yaw + PI;
        e.goal_pitch = e.pitch;
        e.camera_guided = true;
        e.yaw_vel = 0.0;
        e.pitch_vel = 0.0;
        e.idle_time = 0.0;
    });
}

#[no_mangle]
pub extern "C" fn reset_view() {
    with_engine(|e| {
        e.selected_part = -1;
        e.hovered_part = -1;
        e.explode_target = 0.0;
        e.xray_target = 0.0;
        e.goal_yaw = 0.44;
        e.goal_pitch = 0.14;
        e.goal_dist = 2.95;
        e.goal_target = Vec3::ZERO;
        e.yaw_vel = 0.0;
        e.pitch_vel = 0.0;
        e.camera_guided = true;
        e.idle_time = 0.0;
    });
}

#[no_mangle]
pub extern "C" fn select_part(part_id: i32, focus_camera: u32) {
    with_engine(|e| e.select_part(part_id, focus_camera != 0));
}

#[no_mangle]
pub extern "C" fn get_selected_part() -> i32 {
    with_engine(|e| e.selected_part)
}

#[no_mangle]
pub extern "C" fn pick_at(x: f32, y: f32) -> i32 {
    with_engine(|e| {
        let hit = e.pick_at(x, y);
        e.hovered_part = hit;
        hit
    })
}

#[no_mangle]
pub extern "C" fn tick(dt: f32) -> u32 {
    with_engine(|e| e.tick(dt))
}

#[no_mangle]
pub extern "C" fn vertices_ptr() -> *const f32 {
    with_engine(|e| e.vertices.as_ptr())
}

#[no_mangle]
pub extern "C" fn vertices_len() -> usize {
    with_engine(|e| e.vertices.len())
}

#[no_mangle]
pub extern "C" fn indices_ptr() -> *const u32 {
    with_engine(|e| e.indices.as_ptr())
}

#[no_mangle]
pub extern "C" fn indices_len() -> usize {
    with_engine(|e| e.indices.len())
}

#[no_mangle]
pub extern "C" fn part_meta_ptr() -> *const f32 {
    with_engine(|e| e.part_meta.as_ptr())
}

#[no_mangle]
pub extern "C" fn camera_data_ptr() -> *const f32 {
    with_engine(|e| e.camera_data.as_ptr())
}
