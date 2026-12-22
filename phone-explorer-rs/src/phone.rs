use crate::math::Vec3;
use crate::mesh::{Material, MeshBuilder, PartMeshSpan};

pub const PART_COUNT: usize = 12;

#[derive(Clone, Copy, Debug)]
pub struct PartSpec {
    pub id: usize,
    pub span: PartMeshSpan,
    pub explode_offset: Vec3,
    pub anchor_local: Vec3,
    pub focus_yaw: f32,
    pub focus_pitch: f32,
    pub focus_dist: f32,
    pub focus_explode: f32,
    pub is_shell: bool,
    pub is_internal: bool,
}

/// Real flagship smartphone dimensions (scaled so height ~ 1.48 units, width ~ 0.72, depth ~ 0.084).
const PHONE_W: f32 = 0.72;
const PHONE_H: f32 = 1.48;
const PHONE_R: f32 = 0.115;

pub fn build_smartphone(mb: &mut MeshBuilder) -> Vec<PartSpec> {
    let mut parts = Vec::with_capacity(PART_COUNT);

    // Shared realistic materials (flag: 0=std, 1=OLED screen tex, 2=PCB macro tex, 3=brushed dark titanium,
    // 4=sapphire lens, 5=MagSafe copper coil, 6=frosted dark titanium back glass, 7=battery pouch tex,
    // 8=MagSafe & graphite rear interior tex, 9=display rear copper-graphite thermal foil)
    let m_titanium = Material::new(0.28, 0.285, 0.30, 0.92, 0.24, 3.0);
    let m_titanium_dark = Material::new(0.14, 0.145, 0.16, 0.88, 0.32, 3.0);
    let m_titanium_in = Material::new(0.09, 0.095, 0.105, 0.76, 0.42, 0.0);
    let m_antenna = Material::new(0.19, 0.195, 0.21, 0.10, 0.58, 0.0);
    let m_glass_bezel = Material::new(0.025, 0.026, 0.030, 0.14, 0.06, 0.0);
    let m_oled = Material::new(0.04, 0.04, 0.05, 0.08, 0.05, 1.0);
    let m_display_back = Material::new(0.18, 0.13, 0.10, 0.72, 0.34, 9.0);
    let m_copper = Material::new(0.80, 0.46, 0.22, 0.90, 0.24, 0.0);
    let m_copper_coil = Material::new(0.86, 0.50, 0.22, 0.92, 0.22, 5.0);
    let m_kapton = Material::new(0.76, 0.38, 0.10, 0.38, 0.28, 0.0);
    let m_gold = Material::new(0.94, 0.76, 0.30, 0.95, 0.18, 0.0);
    let m_pcb = Material::new(0.075, 0.078, 0.088, 0.28, 0.34, 2.0);
    let m_chip = Material::new(0.055, 0.058, 0.066, 0.26, 0.28, 0.0);
    let m_pmic = Material::new(0.11, 0.095, 0.085, 0.38, 0.24, 0.0);
    let m_shield = Material::new(0.74, 0.76, 0.79, 0.94, 0.20, 0.0);
    let m_flex = Material::new(0.08, 0.075, 0.07, 0.28, 0.44, 0.0);
    let m_battery = Material::new(0.07, 0.072, 0.08, 0.18, 0.46, 7.0);
    let m_pull_tab = Material::new(0.86, 0.86, 0.84, 0.04, 0.68, 0.0);
    let m_lens_glass = Material::new(0.03, 0.05, 0.11, 0.26, 0.04, 4.0);
    let m_lidar = Material::new(0.04, 0.035, 0.055, 0.22, 0.10, 0.0);
    let m_flash = Material::new(0.96, 0.91, 0.78, 0.15, 0.16, 0.0);
    let m_steel = Material::new(0.62, 0.64, 0.68, 0.90, 0.24, 0.0);
    let m_acoustic = Material::new(0.11, 0.11, 0.125, 0.22, 0.58, 0.0);
    let m_back_glass = Material::new(0.11, 0.115, 0.13, 0.30, 0.22, 6.0);
    let m_back_inner = Material::new(0.12, 0.125, 0.14, 0.32, 0.36, 8.0);

    // =========================================================================
    // 0. ÉCRAN OLED & VITRE TACTILE (Front +Z shell)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Outer protective black glass bezel plate
        mb.add_rounded_slab(
            Vec3::new(0.0, 0.0, 0.036),
            PHONE_W - 0.022,
            PHONE_H - 0.022,
            0.015,
            PHONE_R - 0.010,
            0.004,
            10,
            m_glass_bezel,
            m_display_back, // Dark copper-graphite thermal foil on back of display
            m_titanium_dark,
        );
        // Active OLED screen plane (slightly forward of bezel for razor-clean shader UI)
        mb.add_rounded_slab(
            Vec3::new(0.0, 0.0, 0.0442),
            PHONE_W - 0.056,
            PHONE_H - 0.056,
            0.0022,
            PHONE_R - 0.026,
            0.0,
            10,
            m_oled,
            m_glass_bezel,
            m_glass_bezel,
        );
        // Dynamic Island pill bezel on top of OLED
        mb.add_pill_z(Vec3::new(0.0, 0.625, 0.0458), 0.195, 0.052, 0.0022, m_glass_bezel);
        // Front lens hint inside Dynamic Island
        mb.add_cylinder_z(
            Vec3::new(0.058, 0.625, 0.0466),
            0.014,
            0.014,
            0.0018,
            16,
            Some(m_lens_glass),
            None,
            m_titanium_dark,
        );
        // Top earpiece micro-slit
        mb.add_pill_z(Vec3::new(0.0, 0.712, 0.0445), 0.135, 0.009, 0.002, m_titanium_dark);
        // Rear display controller IC bar & dual Kapton/FPC flex cables visible when exploded!
        mb.add_box(Vec3::new(0.0, -0.58, 0.026), 0.34, 0.048, 0.005, m_flex);
        mb.add_box(Vec3::new(0.14, 0.10, 0.026), 0.055, 0.22, 0.004, m_kapton);
        mb.add_box(Vec3::new(0.14, 0.02, 0.024), 0.062, 0.028, 0.005, m_gold);

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 0,
            span,
            explode_offset: Vec3::new(0.0, 0.0, 0.56),
            anchor_local: Vec3::new(0.0, 0.08, 0.045),
            focus_yaw: 0.34,
            focus_pitch: 0.10,
            focus_dist: 2.75,
            focus_explode: 0.0,
            is_shell: true,
            is_internal: false,
        });
    }

    // =========================================================================
    // 1. CAMÉRA FRONTALE & FACE ID (TrueDepth module, upper front inner)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Precision black optical carrier bracket
        mb.add_rounded_slab(
            Vec3::new(0.0, 0.618, 0.015),
            0.225,
            0.072,
            0.022,
            0.014,
            0.003,
            6,
            m_titanium_dark,
            m_titanium_dark,
            m_steel,
        );
        // Selfie camera lens (+Z)
        mb.add_cylinder_z(Vec3::new(0.062, 0.618, 0.027), 0.022, 0.024, 0.008, 18, Some(m_lens_glass), None, m_titanium);
        // Infrared camera lens
        mb.add_cylinder_z(Vec3::new(-0.062, 0.618, 0.027), 0.018, 0.020, 0.007, 16, Some(m_lidar), None, m_titanium_dark);
        // Dot projector + Flood illuminator center optics
        mb.add_box(Vec3::new(-0.006, 0.618, 0.027), 0.044, 0.032, 0.006, m_chip);
        mb.add_cylinder_z(Vec3::new(-0.006, 0.618, 0.030), 0.011, 0.011, 0.004, 14, Some(m_lens_glass), None, m_gold);
        // Flex ribbon down toward logic board
        mb.add_box(Vec3::new(0.085, 0.545, 0.012), 0.036, 0.085, 0.004, m_flex);
        mb.add_box(Vec3::new(0.085, 0.502, 0.011), 0.042, 0.018, 0.005, m_gold);

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 1,
            span,
            explode_offset: Vec3::new(0.0, 0.16, 0.34),
            anchor_local: Vec3::new(0.0, 0.618, 0.022),
            focus_yaw: 0.68,
            focus_pitch: 0.20,
            focus_dist: 2.35,
            focus_explode: 0.92,
            is_shell: false,
            is_internal: true,
        });
    }

    // =========================================================================
    // 2. ÉCOUTEUR INTERNE (Top earpiece speaker)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Top acoustic module
        mb.add_rounded_slab(
            Vec3::new(0.0, 0.692, 0.008),
            0.19,
            0.044,
            0.022,
            0.010,
            0.003,
            6,
            m_acoustic,
            m_acoustic,
            m_steel,
        );
        // Acoustic mesh strip
        mb.add_pill_z(Vec3::new(0.0, 0.706, 0.019), 0.125, 0.014, 0.005, m_steel);
        // Gold contact spring pads
        mb.add_box(Vec3::new(0.068, 0.675, 0.004), 0.020, 0.014, 0.006, m_gold);
        mb.add_box(Vec3::new(0.042, 0.675, 0.004), 0.020, 0.014, 0.006, m_gold);

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 2,
            span,
            explode_offset: Vec3::new(0.0, 0.27, 0.24),
            anchor_local: Vec3::new(0.0, 0.695, 0.012),
            focus_yaw: -0.62,
            focus_pitch: 0.24,
            focus_dist: 2.35,
            focus_explode: 0.95,
            is_shell: false,
            is_internal: true,
        });
    }

    // =========================================================================
    // 3. CHÂSSIS EN TITANE & BOUTONS LATÉRAUX (Center structural frame)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Hollow milled titanium perimeter band
        mb.add_rounded_frame(
            Vec3::new(0.0, 0.0, 0.0),
            PHONE_W,
            PHONE_H,
            0.072,
            PHONE_R,
            0.032,
            0.008,
            10,
            m_titanium,
            m_titanium_in,
        );
        // Subtle recessed internal aluminum midplate structural ribs (leaving battery/camera bays visible)
        mb.add_box(Vec3::new(0.0, 0.0, -0.008), PHONE_W - 0.066, 0.034, 0.008, m_titanium_in);
        mb.add_box(Vec3::new(0.0, -0.45, -0.008), PHONE_W - 0.066, 0.026, 0.008, m_titanium_in);
        mb.add_box(Vec3::new(0.0, 0.34, -0.008), PHONE_W - 0.066, 0.024, 0.008, m_titanium_in);

        // Right side: Power / Side button
        mb.add_box(Vec3::new(PHONE_W * 0.5 + 0.007, 0.14, 0.0), 0.016, 0.185, 0.024, m_titanium);
        // Left side: Action button, Volume Up, Volume Down
        mb.add_box(Vec3::new(-PHONE_W * 0.5 - 0.007, 0.38, 0.0), 0.015, 0.062, 0.022, m_titanium);
        mb.add_box(Vec3::new(-PHONE_W * 0.5 - 0.007, 0.23, 0.0), 0.016, 0.108, 0.024, m_titanium);
        mb.add_box(Vec3::new(-PHONE_W * 0.5 - 0.007, 0.09, 0.0), 0.016, 0.108, 0.024, m_titanium);
        // Left lower: SIM tray outline
        mb.add_box(Vec3::new(-PHONE_W * 0.5 - 0.002, -0.22, 0.0), 0.006, 0.165, 0.026, m_titanium_dark);

        // Antenna dielectric breaks (6 subtle lines on perimeter)
        for &y in &[0.58, -0.58] {
            mb.add_box(Vec3::new(PHONE_W * 0.5 + 0.0008, y, 0.0), 0.004, 0.016, 0.070, m_antenna);
            mb.add_box(Vec3::new(-PHONE_W * 0.5 - 0.0008, y, 0.0), 0.004, 0.016, 0.070, m_antenna);
        }
        mb.add_box(Vec3::new(0.20, PHONE_H * 0.5 + 0.0008, 0.0), 0.016, 0.004, 0.070, m_antenna);
        mb.add_box(Vec3::new(-0.20, -PHONE_H * 0.5 - 0.0008, 0.0), 0.016, 0.004, 0.070, m_antenna);

        // Bottom acoustic speaker/mic perforations & twin pentalobe screws
        for &x in &[-0.22, -0.19, -0.16, 0.14, 0.17, 0.20, 0.23, 0.26] {
            mb.add_box(Vec3::new(x, -PHONE_H * 0.5 - 0.0008, 0.0), 0.013, 0.005, 0.013, m_chip);
        }
        for &sx in &[-0.088, 0.088] {
            mb.add_box(Vec3::new(sx, -PHONE_H * 0.5 - 0.0008, 0.0), 0.014, 0.005, 0.014, m_steel);
        }

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 3,
            span,
            explode_offset: Vec3::new(0.0, 0.0, 0.0),
            anchor_local: Vec3::new(PHONE_W * 0.5, 0.14, 0.0),
            focus_yaw: 0.96,
            focus_pitch: 0.12,
            focus_dist: 2.75,
            focus_explode: 0.35,
            is_shell: false,
            is_internal: false,
        });
    }

    // =========================================================================
    // 4. CARTE MÈRE (Logic Board — stacked multi-layer PCB with SoC & shields)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Main right-hand vertical PCB spine
        mb.add_rounded_slab(
            Vec3::new(0.185, 0.05, 0.005),
            0.235,
            0.78,
            0.016,
            0.022,
            0.002,
            6,
            m_pcb,
            m_pcb,
            m_gold,
        );
        // Upper PCB extension bridging toward camera/Face ID
        mb.add_rounded_slab(
            Vec3::new(0.115, 0.435, 0.005),
            0.31,
            0.17,
            0.015,
            0.018,
            0.002,
            6,
            m_pcb,
            m_pcb,
            m_gold,
        );
        // Main A-series SoC silicon package
        mb.add_box(Vec3::new(0.18, 0.21, 0.017), 0.125, 0.125, 0.010, m_chip);
        mb.add_box(Vec3::new(0.18, 0.21, 0.0225), 0.088, 0.088, 0.002, m_titanium_dark);
        // Metallic EMI RF shield cans (front & back of sandwich board)
        mb.add_rounded_slab(
            Vec3::new(0.185, -0.14, 0.016),
            0.165,
            0.20,
            0.010,
            0.012,
            0.002,
            4,
            m_shield,
            m_shield,
            m_shield,
        );
        mb.add_rounded_slab(
            Vec3::new(0.185, 0.08, -0.008),
            0.175,
            0.34,
            0.010,
            0.014,
            0.002,
            4,
            m_shield,
            m_shield,
            m_shield,
        );
        // NAND storage IC on back
        mb.add_box(Vec3::new(0.18, -0.20, -0.008), 0.11, 0.12, 0.009, m_chip);
        // Gold FPC board-to-board connectors & SMD capacitors array
        for &cy in &[0.39, 0.34, 0.05, -0.01, -0.28] {
            mb.add_box(Vec3::new(0.10, cy, 0.015), 0.044, 0.022, 0.007, m_gold);
            mb.add_box(Vec3::new(0.10, cy, 0.019), 0.034, 0.012, 0.003, m_chip);
        }
        // Micro SMD capacitors & copper test pads
        for idx in 0..8 {
            let fy = -0.24 + (idx as f32) * 0.042;
            mb.add_box(Vec3::new(0.275, fy, 0.015), 0.014, 0.022, 0.006, m_copper);
            mb.add_box(Vec3::new(0.255, fy + 0.015, 0.015), 0.010, 0.010, 0.005, m_gold);
        }
        // Screw mounting gold rings
        for &(sx, sy) in &[(0.27, 0.48), (0.27, -0.30), (0.09, 0.48)] {
            mb.add_ring_z(Vec3::new(sx, sy, 0.014), 0.008, 0.018, 0.004, 12, m_gold);
        }

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 4,
            span,
            explode_offset: Vec3::new(0.14, 0.02, 0.16),
            anchor_local: Vec3::new(0.185, 0.12, 0.016),
            focus_yaw: 0.82,
            focus_pitch: 0.14,
            focus_dist: 2.45,
            focus_explode: 0.95,
            is_shell: false,
            is_internal: true,
        });
    }

    // =========================================================================
    // 5. PUCE DE CHARGE & ALIMENTATION (PMIC / Tristar IC — distinct clickable chip!)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Raised PMIC / Charging IC mounted on lower logic board zone
        mb.add_box(Vec3::new(0.185, -0.295, 0.020), 0.092, 0.088, 0.012, m_pmic);
        // Laser-etched dark silicon top die
        mb.add_box(Vec3::new(0.185, -0.295, 0.0265), 0.068, 0.064, 0.003, m_chip);
        // Gold micro-pins around perimeter
        for i in 0..5 {
            let offset = -0.032 + (i as f32) * 0.016;
            mb.add_box(Vec3::new(0.185 + offset, -0.247, 0.018), 0.008, 0.010, 0.006, m_gold);
            mb.add_box(Vec3::new(0.185 + offset, -0.343, 0.018), 0.008, 0.010, 0.006, m_gold);
            mb.add_box(Vec3::new(0.135, -0.295 + offset, 0.018), 0.010, 0.008, 0.006, m_gold);
            mb.add_box(Vec3::new(0.235, -0.295 + offset, 0.018), 0.010, 0.008, 0.006, m_gold);
        }
        // Adjacent power inductors (buck coils)
        mb.add_box(Vec3::new(0.115, -0.355, 0.019), 0.032, 0.028, 0.011, m_titanium_dark);
        mb.add_box(Vec3::new(0.155, -0.355, 0.019), 0.032, 0.028, 0.011, m_titanium_dark);
        mb.add_box(Vec3::new(0.220, -0.355, 0.019), 0.028, 0.024, 0.009, m_copper);

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 5,
            span,
            explode_offset: Vec3::new(0.18, -0.05, 0.25),
            anchor_local: Vec3::new(0.185, -0.295, 0.024),
            focus_yaw: 0.78,
            focus_pitch: -0.08,
            focus_dist: 2.20,
            focus_explode: 1.0,
            is_shell: false,
            is_internal: true,
        });
    }

    // =========================================================================
    // 6. BATTERIE LITHIUM-ION (L-shaped high-density cell)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Main vertical battery cell (left side)
        mb.add_rounded_slab(
            Vec3::new(-0.135, -0.04, 0.002),
            0.345,
            0.78,
            0.036,
            0.026,
            0.005,
            8,
            m_battery,
            m_battery,
            m_titanium_dark,
        );
        // L-shape lower horizontal wing extending under logic board
        mb.add_rounded_slab(
            Vec3::new(0.045, -0.345, 0.002),
            0.29,
            0.175,
            0.034,
            0.022,
            0.005,
            6,
            m_battery,
            m_battery,
            m_titanium_dark,
        );
        // BMS protection circuit bar + amber Kapton flex ribbon to motherboard
        mb.add_box(Vec3::new(0.042, -0.08, 0.018), 0.028, 0.16, 0.010, m_flex);
        mb.add_box(Vec3::new(0.072, -0.08, 0.018), 0.042, 0.036, 0.005, m_kapton);
        mb.add_box(Vec3::new(0.095, -0.08, 0.017), 0.022, 0.028, 0.006, m_gold);
        // White stretch-release adhesive pull tabs at bottom
        mb.add_box(Vec3::new(-0.22, -0.435, -0.014), 0.038, 0.048, 0.004, m_pull_tab);
        mb.add_box(Vec3::new(-0.08, -0.435, -0.014), 0.038, 0.048, 0.004, m_pull_tab);

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 6,
            span,
            explode_offset: Vec3::new(-0.14, -0.02, 0.10),
            anchor_local: Vec3::new(-0.13, -0.05, 0.022),
            focus_yaw: -0.78,
            focus_pitch: 0.12,
            focus_dist: 2.55,
            focus_explode: 0.90,
            is_shell: false,
            is_internal: true,
        });
    }

    // =========================================================================
    // 7. TRIPLE MODULE CAMÉRA ARRIÈRE & LiDAR (Pro camera cluster)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Internal aluminum optical cage (facing -Z rear)
        mb.add_rounded_slab(
            Vec3::new(-0.138, 0.478, -0.014),
            0.335,
            0.345,
            0.044,
            0.058,
            0.006,
            8,
            m_titanium_dark,
            m_titanium_dark,
            m_steel,
        );
        // 3 Pro camera lenses protruding through rear plateau (-Z)
        let lenses = [
            (-0.215, 0.558), // Grand-angle (top-left on rear)
            (-0.215, 0.398), // Ultra grand-angle (bottom-left)
            (-0.062, 0.478), // Téléobjectif (middle-right)
        ];
        for &(lx, ly) in &lenses {
            // Outer anodized titanium camera bezel ring
            mb.add_ring_z(Vec3::new(lx, ly, -0.052), 0.054, 0.068, 0.036, 28, m_titanium);
            // Inner dark barrel
            mb.add_cylinder_z(
                Vec3::new(lx, ly, -0.050),
                0.054,
                0.054,
                0.028,
                24,
                None,
                Some(m_lens_glass),
                m_titanium_dark,
            );
            // Optical inner sapphire iris reflection ring
            mb.add_ring_z(Vec3::new(lx, ly, -0.065), 0.022, 0.036, 0.004, 24, m_titanium_dark);
        }
        // True Tone LED Flash (top-right of island)
        mb.add_cylinder_z(
            Vec3::new(-0.062, 0.585, -0.048),
            0.028,
            0.028,
            0.016,
            20,
            None,
            Some(m_flash),
            m_steel,
        );
        // LiDAR Scanner dot (bottom-right of island)
        mb.add_cylinder_z(
            Vec3::new(-0.062, 0.372, -0.048),
            0.026,
            0.026,
            0.016,
            20,
            None,
            Some(m_lidar),
            m_titanium_dark,
        );
        // Rear microphone pinhole
        mb.add_cylinder_z(
            Vec3::new(-0.025, 0.410, -0.048),
            0.008,
            0.008,
            0.012,
            12,
            None,
            Some(m_chip),
            m_titanium_dark,
        );
        // Camera flex cables connecting into logic board (signature amber Kapton)
        mb.add_box(Vec3::new(0.055, 0.46, 0.002), 0.075, 0.095, 0.005, m_kapton);
        mb.add_box(Vec3::new(0.092, 0.46, 0.003), 0.020, 0.075, 0.006, m_gold);

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 7,
            span,
            explode_offset: Vec3::new(-0.08, 0.10, -0.22),
            anchor_local: Vec3::new(-0.14, 0.48, -0.062),
            focus_yaw: 2.62,
            focus_pitch: 0.16,
            focus_dist: 2.35,
            focus_explode: 0.35,
            is_shell: false,
            is_internal: false,
        });
    }

    // =========================================================================
    // 8. VIBREUR (Taptic Engine — linear resonant actuator, bottom-left)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Brushed steel linear haptic actuator housing
        mb.add_rounded_slab(
            Vec3::new(-0.145, -0.575, 0.002),
            0.295,
            0.125,
            0.032,
            0.020,
            0.004,
            6,
            m_steel,
            m_titanium_dark,
            m_steel,
        );
        // Internal copper induction coil highlight stripe
        mb.add_box(Vec3::new(-0.145, -0.575, 0.019), 0.165, 0.052, 0.004, m_copper);
        // Mounting ear & gold contact flex
        mb.add_box(Vec3::new(-0.295, -0.575, 0.002), 0.028, 0.034, 0.012, m_titanium);
        mb.add_box(Vec3::new(0.012, -0.545, 0.006), 0.040, 0.024, 0.005, m_gold);

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 8,
            span,
            explode_offset: Vec3::new(-0.14, -0.14, 0.12),
            anchor_local: Vec3::new(-0.145, -0.575, 0.018),
            focus_yaw: -0.72,
            focus_pitch: -0.18,
            focus_dist: 2.30,
            focus_explode: 0.95,
            is_shell: false,
            is_internal: true,
        });
    }

    // =========================================================================
    // 9. HAUT-PARLEUR PRINCIPAL (Bottom loudspeaker box, bottom-right)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Acoustic enclosure box
        mb.add_rounded_slab(
            Vec3::new(0.185, -0.575, 0.002),
            0.225,
            0.145,
            0.032,
            0.022,
            0.004,
            6,
            m_acoustic,
            m_acoustic,
            m_titanium_dark,
        );
        // Metallic diaphragm dome hint + acoustic mesh port
        mb.add_ring_z(Vec3::new(0.195, -0.565, 0.019), 0.018, 0.044, 0.004, 20, m_steel);
        mb.add_cylinder_z(Vec3::new(0.195, -0.565, 0.019), 0.018, 0.018, 0.005, 16, Some(m_copper), None, m_copper);
        // Bottom acoustic outlet duct
        mb.add_box(Vec3::new(0.185, -0.665, 0.0), 0.12, 0.042, 0.018, m_titanium_dark);
        // Gold contact spring pins
        mb.add_box(Vec3::new(0.11, -0.51, 0.012), 0.036, 0.018, 0.006, m_gold);

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 9,
            span,
            explode_offset: Vec3::new(0.16, -0.14, 0.12),
            anchor_local: Vec3::new(0.185, -0.575, 0.018),
            focus_yaw: 0.74,
            focus_pitch: -0.18,
            focus_dist: 2.30,
            focus_explode: 0.95,
            is_shell: false,
            is_internal: true,
        });
    }

    // =========================================================================
    // 10. CONNECTEUR DE CHARGE USB-C & MICROS BAS (Charging port flex assembly)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Metallic USB-C port shell seated at bottom edge
        mb.add_rounded_slab(
            Vec3::new(0.0, -0.695, 0.0),
            0.125,
            0.095,
            0.032,
            0.014,
            0.004,
            6,
            m_steel,
            m_steel,
            m_titanium,
        );
        // USB-C recessed opening facing -Y + internal gold tongue
        mb.add_box(Vec3::new(0.0, -0.742, 0.0), 0.096, 0.012, 0.022, m_chip);
        mb.add_box(Vec3::new(0.0, -0.735, 0.0), 0.072, 0.024, 0.006, m_gold);
        // Primary flex ribbon snaking up to logic board
        mb.add_box(Vec3::new(0.025, -0.565, -0.008), 0.052, 0.185, 0.005, m_flex);
        mb.add_box(Vec3::new(0.075, -0.475, -0.006), 0.125, 0.038, 0.005, m_flex);
        mb.add_box(Vec3::new(0.125, -0.425, 0.002), 0.038, 0.095, 0.006, m_flex);
        mb.add_box(Vec3::new(0.125, -0.378, 0.006), 0.044, 0.022, 0.007, m_gold);
        // Dual bottom microphones on flex wings
        mb.add_box(Vec3::new(-0.095, -0.692, -0.004), 0.038, 0.032, 0.014, m_gold);
        mb.add_box(Vec3::new(0.095, -0.692, -0.004), 0.038, 0.032, 0.014, m_gold);

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 10,
            span,
            explode_offset: Vec3::new(0.0, -0.26, -0.06),
            anchor_local: Vec3::new(0.0, -0.70, 0.0),
            focus_yaw: 0.52,
            focus_pitch: -0.48,
            focus_dist: 2.35,
            focus_explode: 0.90,
            is_shell: false,
            is_internal: true,
        });
    }

    // =========================================================================
    // 11. VITRE ARRIÈRE & BOBINE MAGSAFE (Rear glass + copper induction coil)
    // =========================================================================
    {
        let si = mb.begin_part();
        // Frosted dark titanium rear glass panel (inner face displays Nano Banana MagSafe coil & graphite assembly)
        mb.add_rounded_slab(
            Vec3::new(0.0, 0.0, -0.036),
            PHONE_W - 0.022,
            PHONE_H - 0.022,
            0.014,
            PHONE_R - 0.010,
            0.004,
            10,
            m_back_inner,    // Inner MagSafe & graphite thermal face (+Z)
            m_back_glass,    // Outer frosted titanium glass (-Z)
            m_titanium,
        );
        // Raised glossy camera island plateau on back glass (-Z)
        mb.add_rounded_slab(
            Vec3::new(-0.138, 0.478, -0.046),
            0.345,
            0.355,
            0.012,
            0.062,
            0.004,
            8,
            m_back_glass,
            m_titanium_dark,
            m_titanium,
        );
        // Subtle 3D raised MagSafe coil perimeter rim & amber Kapton flex connector tab to motherboard
        mb.add_ring_z(Vec3::new(0.0, 0.005, -0.0285), 0.195, 0.205, 0.0025, 40, m_copper_coil);
        mb.add_box(Vec3::new(0.245, 0.005, -0.028), 0.065, 0.028, 0.003, m_kapton);
        mb.add_box(Vec3::new(0.280, 0.005, -0.027), 0.020, 0.026, 0.004, m_gold);

        let span = mb.finish_part(si);
        parts.push(PartSpec {
            id: 11,
            span,
            explode_offset: Vec3::new(0.0, 0.0, -0.56),
            anchor_local: Vec3::new(0.0, -0.03, -0.038),
            focus_yaw: 2.74,
            focus_pitch: 0.12,
            focus_dist: 2.75,
            focus_explode: 0.65,
            is_shell: true,
            is_internal: false,
        });
    }

    parts
}
