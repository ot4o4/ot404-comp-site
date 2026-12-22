use crate::math::{Vec2, Vec3};
use core::f32::consts::PI;

/// Vertex stride in f32 elements:
/// pos(3) + normal(3) + uv(2) + color(3) + metallic(1) + roughness(1) + flag(1) = 14 floats.
pub const VERTEX_STRIDE: usize = 14;

#[derive(Clone, Copy, Debug)]
pub struct Material {
    pub color: [f32; 3],
    pub metallic: f32,
    pub roughness: f32,
    pub flag: f32,
}

impl Material {
    pub const fn new(r: f32, g: f32, b: f32, metallic: f32, roughness: f32, flag: f32) -> Self {
        Self {
            color: [r, g, b],
            metallic,
            roughness,
            flag,
        }
    }
}

pub struct MeshBuilder {
    pub vertices: Vec<f32>,
    pub indices: Vec<u32>,
    part_min: Vec3,
    part_max: Vec3,
    part_has_verts: bool,
}

impl MeshBuilder {
    pub fn new() -> Self {
        Self {
            vertices: Vec::with_capacity(14 * 12000),
            indices: Vec::with_capacity(24000),
            part_min: Vec3::ZERO,
            part_max: Vec3::ZERO,
            part_has_verts: false,
        }
    }

    pub fn begin_part(&mut self) -> usize {
        self.part_has_verts = false;
        self.part_min = Vec3::new(1e9, 1e9, 1e9);
        self.part_max = Vec3::new(-1e9, -1e9, -1e9);
        self.indices.len()
    }

    pub fn finish_part(&self, start_i: usize) -> PartMeshSpan {
        let i_end = self.indices.len();
        PartMeshSpan {
            i_offset: start_i,
            i_count: i_end - start_i,
            aabb_min: if self.part_has_verts { self.part_min } else { Vec3::ZERO },
            aabb_max: if self.part_has_verts { self.part_max } else { Vec3::ZERO },
        }
    }

    #[inline]
    pub fn push_vertex(&mut self, pos: Vec3, normal: Vec3, uv: Vec2, mat: Material) -> u32 {
        let idx = (self.vertices.len() / VERTEX_STRIDE) as u32;
        self.vertices.extend_from_slice(&[
            pos.x, pos.y, pos.z,
            normal.x, normal.y, normal.z,
            uv.x, uv.y,
            mat.color[0], mat.color[1], mat.color[2],
            mat.metallic, mat.roughness, mat.flag,
        ]);
        if !self.part_has_verts {
            self.part_min = pos;
            self.part_max = pos;
            self.part_has_verts = true;
        } else {
            self.part_min = self.part_min.min(pos);
            self.part_max = self.part_max.max(pos);
        }
        idx
    }

    #[inline]
    pub fn push_tri_oriented(&mut self, a: u32, b: u32, c: u32, expected_n: Vec3) {
        let pa = self.vertex_pos(a);
        let pb = self.vertex_pos(b);
        let pc = self.vertex_pos(c);
        let geo_n = (pb - pa).cross(pc - pa);
        if geo_n.dot(expected_n) >= 0.0 {
            self.indices.extend_from_slice(&[a, b, c]);
        } else {
            self.indices.extend_from_slice(&[a, c, b]);
        }
    }

    #[inline]
    pub fn vertex_pos(&self, idx: u32) -> Vec3 {
        let base = (idx as usize) * VERTEX_STRIDE;
        Vec3::new(self.vertices[base], self.vertices[base + 1], self.vertices[base + 2])
    }

    pub fn add_quad(
        &mut self,
        p0: Vec3,
        p1: Vec3,
        p2: Vec3,
        p3: Vec3,
        normal: Vec3,
        mat: Material,
    ) {
        let n = normal.normalize();
        let i0 = self.push_vertex(p0, n, Vec2::new(0.0, 0.0), mat);
        let i1 = self.push_vertex(p1, n, Vec2::new(1.0, 0.0), mat);
        let i2 = self.push_vertex(p2, n, Vec2::new(1.0, 1.0), mat);
        let i3 = self.push_vertex(p3, n, Vec2::new(0.0, 1.0), mat);
        self.push_tri_oriented(i0, i1, i2, n);
        self.push_tri_oriented(i0, i2, i3, n);
    }

    /// Axis-aligned box centered at `c` with full dimensions `(sx, sy, sz)`.
    pub fn add_box(&mut self, c: Vec3, sx: f32, sy: f32, sz: f32, mat: Material) {
        let hx = sx * 0.5;
        let hy = sy * 0.5;
        let hz = sz * 0.5;
        let x0 = c.x - hx;
        let x1 = c.x + hx;
        let y0 = c.y - hy;
        let y1 = c.y + hy;
        let z0 = c.z - hz;
        let z1 = c.z + hz;

        // +Z front
        self.add_quad(Vec3::new(x0, y0, z1), Vec3::new(x1, y0, z1), Vec3::new(x1, y1, z1), Vec3::new(x0, y1, z1), Vec3::new(0.0, 0.0, 1.0), mat);
        // -Z back
        self.add_quad(Vec3::new(x1, y0, z0), Vec3::new(x0, y0, z0), Vec3::new(x0, y1, z0), Vec3::new(x1, y1, z0), Vec3::new(0.0, 0.0, -1.0), mat);
        // +X right
        self.add_quad(Vec3::new(x1, y0, z1), Vec3::new(x1, y0, z0), Vec3::new(x1, y1, z0), Vec3::new(x1, y1, z1), Vec3::new(1.0, 0.0, 0.0), mat);
        // -X left
        self.add_quad(Vec3::new(x0, y0, z0), Vec3::new(x0, y0, z1), Vec3::new(x0, y1, z1), Vec3::new(x0, y1, z0), Vec3::new(-1.0, 0.0, 0.0), mat);
        // +Y top
        self.add_quad(Vec3::new(x0, y1, z1), Vec3::new(x1, y1, z1), Vec3::new(x1, y1, z0), Vec3::new(x0, y1, z0), Vec3::new(0.0, 1.0, 0.0), mat);
        // -Y bottom
        self.add_quad(Vec3::new(x0, y0, z0), Vec3::new(x1, y0, z0), Vec3::new(x1, y0, z1), Vec3::new(x0, y0, z1), Vec3::new(0.0, -1.0, 0.0), mat);
    }

    /// Generates CCW perimeter points + outward 2D normals for a rounded rectangle centered at (0,0).
    pub fn rounded_rect_contour(w: f32, h: f32, radius: f32, segs_per_corner: usize) -> Vec<(f32, f32, f32, f32)> {
        let r = radius.min(w * 0.49).min(h * 0.49).max(0.001);
        let hx = w * 0.5 - r;
        let hy = h * 0.5 - r;
        let corners = [
            (hx, hy, 0.0, PI * 0.5),
            (-hx, hy, PI * 0.5, PI),
            (-hx, -hy, PI, PI * 1.5),
            (hx, -hy, PI * 1.5, PI * 2.0),
        ];
        let mut pts = Vec::with_capacity((segs_per_corner + 1) * 4);
        for (cx, cy, a0, a1) in corners {
            for s in 0..=segs_per_corner {
                let t = (s as f32) / (segs_per_corner as f32);
                let a = a0 + (a1 - a0) * t;
                let nx = a.cos();
                let ny = a.sin();
                pts.push((cx + nx * r, cy + ny * r, nx, ny));
            }
        }
        pts
    }

    /// Rounded-corner slab extruded along Z with optional front/back bevel and separate face/edge materials.
    pub fn add_rounded_slab(
        &mut self,
        c: Vec3,
        w: f32,
        h: f32,
        d: f32,
        radius: f32,
        bevel: f32,
        segs: usize,
        front_mat: Material,
        back_mat: Material,
        edge_mat: Material,
    ) {
        let b = bevel.min(d * 0.45).min(radius * 0.45).max(0.0);
        let outer = Self::rounded_rect_contour(w, h, radius, segs);
        let inner = if b > 1e-5 {
            Self::rounded_rect_contour(w - 2.0 * b, h - 2.0 * b, (radius - b).max(0.002), segs)
        } else {
            outer.clone()
        };
        let n = outer.len();
        let z_front = c.z + d * 0.5;
        let z_front_mid = z_front - b;
        let z_back_mid = c.z - d * 0.5 + b;
        let z_back = c.z - d * 0.5;

        // Front cap (+Z)
        let center_f = self.push_vertex(
            Vec3::new(c.x, c.y, z_front),
            Vec3::new(0.0, 0.0, 1.0),
            Vec2::new(0.5, 0.5),
            front_mat,
        );
        let mut ring_f = Vec::with_capacity(n);
        for &(x, y, _, _) in &inner {
            let u = (x / w) + 0.5;
            let v = (y / h) + 0.5;
            ring_f.push(self.push_vertex(
                Vec3::new(c.x + x, c.y + y, z_front),
                Vec3::new(0.0, 0.0, 1.0),
                Vec2::new(u, v),
                front_mat,
            ));
        }
        for i in 0..n {
            let j = (i + 1) % n;
            self.push_tri_oriented(center_f, ring_f[i], ring_f[j], Vec3::new(0.0, 0.0, 1.0));
        }

        // Back cap (-Z)
        let center_b = self.push_vertex(
            Vec3::new(c.x, c.y, z_back),
            Vec3::new(0.0, 0.0, -1.0),
            Vec2::new(0.5, 0.5),
            back_mat,
        );
        let mut ring_b = Vec::with_capacity(n);
        for &(x, y, _, _) in &inner {
            let u = 0.5 - (x / w);
            let v = (y / h) + 0.5;
            ring_b.push(self.push_vertex(
                Vec3::new(c.x + x, c.y + y, z_back),
                Vec3::new(0.0, 0.0, -1.0),
                Vec2::new(u, v),
                back_mat,
            ));
        }
        for i in 0..n {
            let j = (i + 1) % n;
            self.push_tri_oriented(center_b, ring_b[j], ring_b[i], Vec3::new(0.0, 0.0, -1.0));
        }

        // Perimeter bands: front bevel -> side wall -> back bevel
        let mut add_ring_strip = |a_pts: &[(f32, f32, f32, f32)], za: f32, b_pts: &[(f32, f32, f32, f32)], zb: f32, nz_bias: f32, mat: Material| {
            let mut va = Vec::with_capacity(n);
            let mut vb = Vec::with_capacity(n);
            for i in 0..n {
                let u = (i as f32) / (n as f32);
                let (ax, ay, anx, any) = a_pts[i];
                let (bx, by, bnx, bny) = b_pts[i];
                let na = Vec3::new(anx, any, nz_bias).normalize();
                let nb = Vec3::new(bnx, bny, nz_bias).normalize();
                va.push(self.push_vertex(Vec3::new(c.x + ax, c.y + ay, za), na, Vec2::new(u, 0.0), mat));
                vb.push(self.push_vertex(Vec3::new(c.x + bx, c.y + by, zb), nb, Vec2::new(u, 1.0), mat));
            }
            for i in 0..n {
                let j = (i + 1) % n;
                let (_, _, anx, any) = a_pts[i];
                let expected = Vec3::new(anx, any, nz_bias).normalize();
                self.push_tri_oriented(va[i], vb[i], vb[j], expected);
                self.push_tri_oriented(va[i], vb[j], va[j], expected);
            }
        };

        if b > 1e-5 {
            add_ring_strip(&inner, z_front, &outer, z_front_mid, 0.65, edge_mat);
            add_ring_strip(&outer, z_front_mid, &outer, z_back_mid, 0.0, edge_mat);
            add_ring_strip(&outer, z_back_mid, &inner, z_back, -0.65, edge_mat);
        } else {
            add_ring_strip(&outer, z_front, &outer, z_back, 0.0, edge_mat);
        }
    }

    /// Hollow milled rounded-rectangle perimeter frame (for titanium smartphone chassis).
    pub fn add_rounded_frame(
        &mut self,
        c: Vec3,
        w: f32,
        h: f32,
        d: f32,
        radius: f32,
        wall: f32,
        bevel: f32,
        segs: usize,
        outer_mat: Material,
        inner_mat: Material,
    ) {
        let b = bevel.min(d * 0.25).min(wall * 0.45);
        let out_mid = Self::rounded_rect_contour(w, h, radius, segs);
        let out_bev = Self::rounded_rect_contour(w - 2.0 * b, h - 2.0 * b, (radius - b).max(0.005), segs);
        let inn = Self::rounded_rect_contour(
            (w - 2.0 * wall).max(0.02),
            (h - 2.0 * wall).max(0.02),
            (radius - wall).max(0.005),
            segs,
        );
        let n = out_mid.len();
        let zf = c.z + d * 0.5;
        let zfm = zf - b;
        let zbm = c.z - d * 0.5 + b;
        let zb = c.z - d * 0.5;

        let mut strip = |a: &[(f32, f32, f32, f32)], za: f32, b_ring: &[(f32, f32, f32, f32)], zb_val: f32, n_sign: f32, nz: f32, mat: Material| {
            let mut va = Vec::with_capacity(n);
            let mut vb = Vec::with_capacity(n);
            for i in 0..n {
                let u = (i as f32) / (n as f32);
                let (ax, ay, anx, any) = a[i];
                let (bx, by, bnx, bny) = b_ring[i];
                let na = Vec3::new(anx * n_sign, any * n_sign, nz).normalize();
                let nb = Vec3::new(bnx * n_sign, bny * n_sign, nz).normalize();
                va.push(self.push_vertex(Vec3::new(c.x + ax, c.y + ay, za), na, Vec2::new(u, 0.0), mat));
                vb.push(self.push_vertex(Vec3::new(c.x + bx, c.y + by, zb_val), nb, Vec2::new(u, 1.0), mat));
            }
            for i in 0..n {
                let j = (i + 1) % n;
                let (_, _, anx, any) = a[i];
                let expected = Vec3::new(anx * n_sign, any * n_sign, nz).normalize();
                self.push_tri_oriented(va[i], vb[i], vb[j], expected);
                self.push_tri_oriented(va[i], vb[j], va[j], expected);
            }
        };

        // Outer metallic side + top/bottom chamfers
        strip(&out_bev, zf, &out_mid, zfm, 1.0, 0.7, outer_mat);
        strip(&out_mid, zfm, &out_mid, zbm, 1.0, 0.0, outer_mat);
        strip(&out_mid, zbm, &out_bev, zb, 1.0, -0.7, outer_mat);
        // Front flat lip (+Z)
        strip(&inn, zf, &out_bev, zf, 0.0, 1.0, outer_mat);
        // Back flat lip (-Z)
        strip(&out_bev, zb, &inn, zb, 0.0, -1.0, outer_mat);
        // Inner milled cavity wall (inward normals)
        strip(&inn, zf, &inn, zb, -1.0, 0.0, inner_mat);
    }

    /// Cylinder along Z axis centered at `c` with radii `r_front`, `r_back`, thickness `d`.
    pub fn add_cylinder_z(
        &mut self,
        c: Vec3,
        r_front: f32,
        r_back: f32,
        d: f32,
        segs: usize,
        cap_front: Option<Material>,
        cap_back: Option<Material>,
        side_mat: Material,
    ) {
        let zf = c.z + d * 0.5;
        let zb = c.z - d * 0.5;
        let mut vf = Vec::with_capacity(segs);
        let mut vb = Vec::with_capacity(segs);
        for i in 0..segs {
            let a = (i as f32) * (2.0 * PI) / (segs as f32);
            let ca = a.cos();
            let sa = a.sin();
            let n = Vec3::new(ca, sa, 0.0);
            let u = (i as f32) / (segs as f32);
            vf.push(self.push_vertex(Vec3::new(c.x + ca * r_front, c.y + sa * r_front, zf), n, Vec2::new(u, 0.0), side_mat));
            vb.push(self.push_vertex(Vec3::new(c.x + ca * r_back, c.y + sa * r_back, zb), n, Vec2::new(u, 1.0), side_mat));
        }
        for i in 0..segs {
            let j = (i + 1) % segs;
            let a = ((i as f32) + 0.5) * (2.0 * PI) / (segs as f32);
            let expected = Vec3::new(a.cos(), a.sin(), 0.0);
            self.push_tri_oriented(vf[i], vb[i], vb[j], expected);
            self.push_tri_oriented(vf[i], vb[j], vf[j], expected);
        }

        if let Some(mat) = cap_front {
            let center = self.push_vertex(Vec3::new(c.x, c.y, zf), Vec3::new(0.0, 0.0, 1.0), Vec2::new(0.5, 0.5), mat);
            let mut ring = Vec::with_capacity(segs);
            for i in 0..segs {
                let a = (i as f32) * (2.0 * PI) / (segs as f32);
                let ca = a.cos();
                let sa = a.sin();
                ring.push(self.push_vertex(
                    Vec3::new(c.x + ca * r_front, c.y + sa * r_front, zf),
                    Vec3::new(0.0, 0.0, 1.0),
                    Vec2::new(0.5 + ca * 0.5, 0.5 + sa * 0.5),
                    mat,
                ));
            }
            for i in 0..segs {
                let j = (i + 1) % segs;
                self.push_tri_oriented(center, ring[i], ring[j], Vec3::new(0.0, 0.0, 1.0));
            }
        }

        if let Some(mat) = cap_back {
            let center = self.push_vertex(Vec3::new(c.x, c.y, zb), Vec3::new(0.0, 0.0, -1.0), Vec2::new(0.5, 0.5), mat);
            let mut ring = Vec::with_capacity(segs);
            for i in 0..segs {
                let a = (i as f32) * (2.0 * PI) / (segs as f32);
                let ca = a.cos();
                let sa = a.sin();
                ring.push(self.push_vertex(
                    Vec3::new(c.x + ca * r_back, c.y + sa * r_back, zb),
                    Vec3::new(0.0, 0.0, -1.0),
                    Vec2::new(0.5 - ca * 0.5, 0.5 + sa * 0.5),
                    mat,
                ));
            }
            for i in 0..segs {
                let j = (i + 1) % segs;
                self.push_tri_oriented(center, ring[j], ring[i], Vec3::new(0.0, 0.0, -1.0));
            }
        }
    }

    /// Flat annular ring extruded along Z (ideal for MagSafe copper coil and camera bezel rings).
    pub fn add_ring_z(
        &mut self,
        c: Vec3,
        r_inner: f32,
        r_outer: f32,
        d: f32,
        segs: usize,
        mat: Material,
    ) {
        let zf = c.z + d * 0.5;
        let zb = c.z - d * 0.5;

        let mut of = Vec::with_capacity(segs);
        let mut ob = Vec::with_capacity(segs);
        let mut inf = Vec::with_capacity(segs);
        let mut inb = Vec::with_capacity(segs);
        let mut cap_of = Vec::with_capacity(segs);
        let mut cap_if = Vec::with_capacity(segs);
        let mut cap_ob = Vec::with_capacity(segs);
        let mut cap_ib = Vec::with_capacity(segs);

        for i in 0..segs {
            let a = (i as f32) * (2.0 * PI) / (segs as f32);
            let ca = a.cos();
            let sa = a.sin();
            let u = (i as f32) / (segs as f32);
            let n_out = Vec3::new(ca, sa, 0.0);
            let n_in = Vec3::new(-ca, -sa, 0.0);

            of.push(self.push_vertex(Vec3::new(c.x + ca * r_outer, c.y + sa * r_outer, zf), n_out, Vec2::new(u, 0.0), mat));
            ob.push(self.push_vertex(Vec3::new(c.x + ca * r_outer, c.y + sa * r_outer, zb), n_out, Vec2::new(u, 1.0), mat));
            inf.push(self.push_vertex(Vec3::new(c.x + ca * r_inner, c.y + sa * r_inner, zf), n_in, Vec2::new(u, 0.0), mat));
            inb.push(self.push_vertex(Vec3::new(c.x + ca * r_inner, c.y + sa * r_inner, zb), n_in, Vec2::new(u, 1.0), mat));

            cap_of.push(self.push_vertex(Vec3::new(c.x + ca * r_outer, c.y + sa * r_outer, zf), Vec3::new(0.0, 0.0, 1.0), Vec2::new(u, 1.0), mat));
            cap_if.push(self.push_vertex(Vec3::new(c.x + ca * r_inner, c.y + sa * r_inner, zf), Vec3::new(0.0, 0.0, 1.0), Vec2::new(u, 0.0), mat));
            cap_ob.push(self.push_vertex(Vec3::new(c.x + ca * r_outer, c.y + sa * r_outer, zb), Vec3::new(0.0, 0.0, -1.0), Vec2::new(u, 1.0), mat));
            cap_ib.push(self.push_vertex(Vec3::new(c.x + ca * r_inner, c.y + sa * r_inner, zb), Vec3::new(0.0, 0.0, -1.0), Vec2::new(u, 0.0), mat));
        }

        for i in 0..segs {
            let j = (i + 1) % segs;
            let a = ((i as f32) + 0.5) * (2.0 * PI) / (segs as f32);
            let n_out = Vec3::new(a.cos(), a.sin(), 0.0);
            let n_in = -n_out;
            // Outer rim
            self.push_tri_oriented(of[i], ob[i], ob[j], n_out);
            self.push_tri_oriented(of[i], ob[j], of[j], n_out);
            // Inner rim
            self.push_tri_oriented(inf[i], inb[j], inb[i], n_in);
            self.push_tri_oriented(inf[i], inf[j], inb[j], n_in);
            // Front face
            self.push_tri_oriented(cap_if[i], cap_of[i], cap_of[j], Vec3::new(0.0, 0.0, 1.0));
            self.push_tri_oriented(cap_if[i], cap_of[j], cap_if[j], Vec3::new(0.0, 0.0, 1.0));
            // Back face
            self.push_tri_oriented(cap_ib[i], cap_ob[j], cap_ob[i], Vec3::new(0.0, 0.0, -1.0));
            self.push_tri_oriented(cap_ib[i], cap_ib[j], cap_ob[j], Vec3::new(0.0, 0.0, -1.0));
        }
    }

    /// Pill / capsule shape extruded along Z (ideal for Dynamic Island, buttons, USB-C port).
    pub fn add_pill_z(&mut self, c: Vec3, w: f32, h: f32, d: f32, mat: Material) {
        let r = (w.min(h) * 0.49).max(0.002);
        self.add_rounded_slab(c, w, h, d, r, (d * 0.18).min(r * 0.35), 6, mat, mat, mat);
    }
}

#[derive(Clone, Copy, Debug)]
pub struct PartMeshSpan {
    pub i_offset: usize,
    pub i_count: usize,
    pub aabb_min: Vec3,
    pub aabb_max: Vec3,
}
