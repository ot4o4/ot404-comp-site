'use strict';

(function () {
  const PARTS = [
    {
      id: 0,
      short: 'Écran OLED',
      name: 'Écran OLED & vitre tactile',
      category: 'Affichage',
      pick: 'mobile',
      definition:
        'Dalle OLED haute précision qui affiche l’image et capte chaque geste. Elle est reliée à la carte mère par deux nappes souples protégées au dos par un film dissipateur en cuivre.',
      faults: [
        'Vitre fissurée ou brisée après une chute',
        'Écran totalement noir alors que le téléphone vibre ou sonne',
        'Lignes vertes, roses ou taches noires qui s’étendent',
        'Tactile figé ou appuis fantômes (ghost touch)'
      ],
      repair:
        'Contrôle du connecteur d’écran et remplacement par une dalle calibrée, avec récupération de l’affichage fidèle et étanchéité refaite.'
    },
    {
      id: 1,
      short: 'Caméra & Face ID',
      name: 'Caméra frontale & Face ID',
      category: 'Optique',
      pick: 'mobile',
      definition:
        'Bloc optique frontal regroupant la caméra selfie, la caméra infrarouge, le projecteur de points et le capteur de proximité qui éteint l’écran pendant un appel.',
      faults: [
        'Face ID ou reconnaissance faciale indisponible après chute ou eau',
        'Caméra avant floue, noire ou qui plante à l’ouverture',
        'L’écran reste allumé contre l’oreille pendant les appels'
      ],
      repair:
        'Diagnostic au microscope, nettoyage d’oxydation et micro-réparation de nappe pour préserver les fonctions biométriques quand c’est possible.'
    },
    {
      id: 2,
      short: 'Écouteur d’appel',
      name: 'Écouteur interne (haut-parleur d’appel)',
      category: 'Audio',
      pick: 'mobile',
      definition:
        'Petit haut-parleur logé en haut du châssis qui diffuse la voix de votre correspondant à l’oreille et assure la deuxième voie stéréo.',
      faults: [
        'Voix de l’interlocuteur très faible ou étouffée',
        'Grésillements ou vibrations désagréables en appel',
        'Plus aucun son à l’oreille alors que le haut-parleur externe marche'
      ],
      repair:
        'Décrassage complet de la grille acoustique, contrôle des contacts dorés et remplacement du module écouteur.'
    },
    {
      id: 3,
      short: 'Châssis & boutons',
      name: 'Châssis en titane & boutons latéraux',
      category: 'Structure',
      pick: 'mobile',
      definition:
        'Armature métallique usinée qui aligne chaque composant interne, absorbe les chocs et intègre les antennes réseau ainsi que les nappes Power et Volume.',
      faults: [
        'Cadre tordu après choc empêchant l’écran de bien se plaquer',
        'Bouton Power, Volume ou Action bloqué, dur ou inactif',
        'Perte de réseau mobile ou Wi-Fi après un choc sur le bord'
      ],
      repair:
        'Redressage de précision ou transfert complet des composants dans un châssis neuf, et remplacement des nappes de boutons.'
    },
    {
      id: 4,
      short: 'Carte mère',
      name: 'Carte mère (Logic Board)',
      category: 'Microsoudure',
      pick: 'chip',
      definition:
        'Le cerveau électronique du téléphone : circuit multicouche portant le processeur, le stockage NAND, la puce réseau et tous les connecteurs internes.',
      faults: [
        'Téléphone totalement éteint suite à un court-circuit ou dégât liquide',
        'Redémarrage en boucle sur le logo sans jamais démarrer',
        'Surchauffe anormale, absence de rétroéclairage ou perte de réseau',
        'Connecteur interne arraché avec pistes endommagées'
      ],
      repair:
        'Localisation du court-circuit, mesures au multimètre et microsoudure au microscope (reballage BGA, reconstruction de pistes) pour sauver la carte et vos données.'
    },
    {
      id: 5,
      short: 'Puce de charge',
      name: 'Puce de charge & alimentation (PMIC)',
      category: 'Microsoudure',
      pick: 'chip',
      definition:
        'Circuit intégré spécialisé soudé sur la carte mère qui régule le courant venant du chargeur vers la batterie et alimente chaque ligne de tension.',
      faults: [
        'Charge bloquée à 1 % ou très lente malgré un câble neuf',
        'Message « accessoire non pris en charge » ou chargeur non reconnu',
        'Batterie qui se vide rapidement même après remplacement',
        'Chauffe prononcée près du bas de la carte mère en charge'
      ],
      repair:
        'Test des lignes de charge et remplacement de la puce PMIC/Tristar sous microscope à air chaud.'
    },
    {
      id: 6,
      short: 'Batterie',
      name: 'Batterie lithium-ion',
      category: 'Énergie',
      pick: 'mobile',
      definition:
        'Cellule lithium-ion en L haute densité dotée d’une carte BMS qui protège contre les surtensions et communique le niveau de charge réel.',
      faults: [
        'Autonomie qui fond en quelques heures',
        'Extinction brutale à 20 ou 30 % de batterie restante',
        'Batterie gonflée qui soulève l’écran ou le dos (urgence sécurité)',
        'Téléphone qui ne fonctionne que branché sur secteur'
      ],
      repair:
        'Mesure de capacité et de consommation, remplacement par une batterie neuve certifiée avec adhésifs de maintien d’origine.'
    },
    {
      id: 7,
      short: 'Caméra arrière',
      name: 'Triple module caméra & capteur LiDAR',
      category: 'Optique',
      pick: 'mobile',
      definition:
        'Bloc photo principal (grand-angle, ultra grand-angle, téléobjectif) avec stabilisation optique mécanique, flash True Tone et scanner LiDAR pour la mise au point.',
      faults: [
        'Image qui tremble avec bruit mécanique (stabilisateur OIS HS)',
        'Écran noir en ouvrant l’appareil photo ou zoom impossible',
        'Taches sombres fixes sur les photos ou mise au point floue',
        'Vitre de lentille cassée laissant entrer la poussière'
      ],
      repair:
        'Remplacement ciblé de la vitre de lentille si le capteur est sain, ou changement complet du bloc optique et calibration.'
    },
    {
      id: 8,
      short: 'Vibreur',
      name: 'Vibreur (Taptic Engine)',
      category: 'Mécanique',
      pick: 'mobile',
      definition:
        'Moteur linéaire à résonance qui produit des vibrations nettes et les retours haptiques instantanés lors des notifications et interactions.',
      faults: [
        'Aucune vibration en mode silencieux ou lors des appels',
        'Cliquetis métallique ou bruit sec à l’intérieur après une chute',
        'Vibration faible ou irrégulière'
      ],
      repair:
        'Vérification de la fixation, nettoyage du connecteur et remplacement rapide du module vibreur.'
    },
    {
      id: 9,
      short: 'Haut-parleur bas',
      name: 'Haut-parleur principal (bas)',
      category: 'Audio',
      pick: 'mobile',
      definition:
        'Enceinte acoustique principale située en bas du téléphone pour les sonneries, la musique, les vidéos et les appels en mode mains libres.',
      faults: [
        'Son saturé, craquements ou grésillements à fort volume',
        'Volume très faible suite à la poussière ou l’humidité',
        'Coupure totale du son multimédia'
      ],
      repair:
        'Nettoyage acoustique, test du circuit audio sur carte mère et remplacement de l’enceinte inférieure.'
    },
    {
      id: 10,
      short: 'Port USB-C',
      name: 'Connecteur de charge USB-C & micros bas',
      category: 'Connectique',
      pick: 'mobile',
      definition:
        'Prise de charge et de transfert de données montée sur une nappe inférieure qui héberge également les microphones principaux d’appel.',
      faults: [
        'Faux contact obligeant à incliner ou maintenir le câble pour charger',
        'Charge intermittente ou téléphone non reconnu par un ordinateur',
        'Votre correspondant ne vous entend plus ou entend un souffle fort',
        'Alerte liquide ou broches oxydées dans le connecteur'
      ],
      repair:
        'Désoxydation et nettoyage sécurisé du port, ou remplacement complet de la nappe de charge / microsoudure du connecteur.'
    },
    {
      id: 11,
      short: 'Vitre arrière & MagSafe',
      name: 'Vitre arrière & bobine sans fil (MagSafe)',
      category: 'Coque & Énergie',
      pick: 'mobile',
      definition:
        'Dos en verre trempé dépoli qui protège l’arrière du téléphone et intègre la bobine en cuivre de charge sans fil par induction, les aimants et l’antenne NFC.',
      faults: [
        'Vitre arrière brisée ou étoilée laissant passer poussière et humidité',
        'Charge sans fil (induction) lente, coupée ou surchauffe au dos',
        'Paiement sans contact ou lecture NFC inopérante'
      ],
      repair:
        'Remplacement propre de la vitre arrière et vérification de la bobine de charge sans fil et de l’antenne NFC.'
    }
  ];

  const VERT_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec3 aColor;
layout(location = 4) in vec3 aMat; // x: metallic, y: roughness, z: flag

uniform mat4 uViewProj;
uniform vec3 uPartOffset;

out vec3 vWorldPos;
out vec3 vNormal;
out vec2 vUv;
out vec3 vColor;
out vec3 vMat;
out vec3 vLocalPos;

void main() {
  vec3 worldPos = aPos + uPartOffset;
  vWorldPos = worldPos;
  vLocalPos = aPos;
  vNormal = aNormal;
  vUv = aUv;
  vColor = aColor;
  vMat = aMat;
  gl_Position = uViewProj * vec4(worldPos, 1.0);
}
`;

  const FRAG_SRC = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in vec2 vUv;
in vec3 vColor;
in vec3 vMat;
in vec3 vLocalPos;

uniform vec3 uEyePos;
uniform float uTime;
uniform float uAlpha;
uniform float uHighlight;

out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 studioEnv(vec3 R, float rough) {
  float y = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 floorCol = vec3(0.05, 0.05, 0.06);
  vec3 horizCol = vec3(0.26, 0.24, 0.23);
  vec3 skyCol = vec3(0.11, 0.12, 0.14);
  vec3 env = mix(floorCol, horizCol, smoothstep(0.18, 0.50, y));
  env = mix(env, skyCol, smoothstep(0.50, 0.92, y));

  // Soft studio lightboxes
  float box1 = smoothstep(0.55 - rough * 0.3, 0.92, dot(R, normalize(vec3(0.65, 0.65, 0.45))));
  float box2 = smoothstep(0.60 - rough * 0.3, 0.94, dot(R, normalize(vec3(-0.75, 0.25, 0.55))));
  float box3 = smoothstep(0.62 - rough * 0.28, 0.95, dot(R, normalize(vec3(0.1, 0.4, -0.9))));
  env += vec3(1.0, 0.86, 0.74) * box1 * (0.95 - rough * 0.55);
  env += vec3(0.76, 0.84, 0.98) * box2 * (0.65 - rough * 0.35);
  env += vec3(0.95, 0.62, 0.42) * box3 * (0.55 - rough * 0.30);
  return env;
}

void main() {
  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(uEyePos - vWorldPos);
  float NdotV = max(dot(N, V), 0.001);

  vec3 baseColor = vColor;
  float metallic = vMat.x;
  float roughness = clamp(vMat.y, 0.04, 0.95);
  float flag = vMat.z;
  vec3 emissive = vec3(0.0);

  // 1: Active OLED smartphone display (sleek dark obsidian + curved titanium/copper light ribbon + crisp minimal lockscreen)
  if (flag > 0.5 && flag < 1.5) {
    vec2 p = vUv; // 0..1 across OLED screen
    vec3 bg = mix(vec3(0.012, 0.013, 0.018), vec3(0.032, 0.025, 0.030), p.y);

    // Sculpted S-curve titanium + warm OT404 copper silk wallpaper (inspired by flagship Pro display)
    float s1 = p.x - 0.5 + 0.24 * sin(p.y * 4.4 - 0.5);
    float s2 = p.x - 0.5 - 0.20 * cos(p.y * 3.6 + 0.4);
    float ribbon1 = exp(-pow(s1 * 6.5, 2.0)) * smoothstep(0.06, 0.35, p.y) * smoothstep(0.96, 0.58, p.y);
    float ribbon2 = exp(-pow(s2 * 7.8, 2.0)) * smoothstep(0.08, 0.42, p.y) * smoothstep(0.92, 0.52, p.y);
    float core = exp(-length((p - vec2(0.50, 0.44)) * vec2(2.1, 1.25)) * 3.4);

    bg += vec3(0.96, 0.38, 0.10) * ribbon1 * 0.42;
    bg += vec3(0.45, 0.14, 0.12) * ribbon2 * 0.34;
    bg += vec3(1.00, 0.58, 0.28) * core * 0.18;

    // Subtle crisp lockscreen elements: slim white home indicator, delicate status bar & minimalist lock ring
    float homeBar = 1.0 - smoothstep(0.0, 0.004, max(abs(p.x - 0.5) - 0.16, abs(p.y - 0.026) - 0.0035));
    float batt = 1.0 - smoothstep(0.0, 0.003, max(abs(p.x - 0.855) - 0.032, abs(p.y - 0.958) - 0.007));
    float sig1 = 1.0 - smoothstep(0.0, 0.002, max(abs(p.x - 0.765) - 0.005, abs(p.y - 0.954) - 0.004));
    float sig2 = 1.0 - smoothstep(0.0, 0.002, max(abs(p.x - 0.782) - 0.005, abs(p.y - 0.956) - 0.006));
    float sig3 = 1.0 - smoothstep(0.0, 0.002, max(abs(p.x - 0.799) - 0.005, abs(p.y - 0.958) - 0.008));

    // Minimalist OT404 diagnostic arc reticle centered gracefully below Dynamic Island
    vec2 cp = (p - vec2(0.5, 0.69)) * vec2(1.0, 2.02);
    float cd = length(cp);
    float ringOuter = 1.0 - smoothstep(0.0, 0.006, abs(cd - 0.135));
    float ringInner = (1.0 - smoothstep(0.0, 0.004, abs(cd - 0.078))) * 0.45;
    float dotCenter = 1.0 - smoothstep(0.012, 0.018, cd);

    emissive = bg;
    emissive += vec3(0.95, 0.94, 0.92) * homeBar * 0.62;
    emissive += vec3(0.90, 0.90, 0.92) * (batt * 0.42 + (sig1 + sig2 + sig3) * 0.36);
    emissive += vec3(1.0, 0.52, 0.22) * (ringOuter * 0.42 + ringInner * 0.35 + dotCenter * 0.65);

    baseColor = vec3(0.018, 0.019, 0.024);
    roughness = 0.05;
    metallic = 0.06;
  }
  // 2: Logic board PCB micro-traces & golden vias
  else if (flag > 1.5 && flag < 2.5) {
    vec2 g = vLocalPos.xy * 56.0;
    float traceX = smoothstep(0.86, 0.96, abs(sin(g.x * 3.14159)));
    float traceY = smoothstep(0.88, 0.97, abs(sin(g.y * 3.14159)));
    float busMask = step(0.45, fract(floor(g.x * 0.25) * 0.37 + floor(g.y * 0.25) * 0.21));
    float trace = max(traceX * busMask, traceY * (1.0 - busMask)) * 0.55;
    vec2 cell = fract(g * 0.5) - 0.5;
    float via = 1.0 - smoothstep(0.10, 0.17, length(cell));
    float viaMask = step(0.74, hash21(floor(g * 0.5)));
    float goldBit = clamp(trace * 0.45 + via * viaMask, 0.0, 1.0);
    baseColor = mix(baseColor, vec3(0.72, 0.56, 0.22), goldBit * 0.65);
    metallic = mix(metallic, 0.85, goldBit * 0.7);
    roughness = mix(roughness, 0.22, goldBit * 0.6);
  }
  // 3: Brushed titanium frame anisotropy
  else if (flag > 2.5 && flag < 3.5) {
    float grain = sin(vLocalPos.y * 420.0 + vLocalPos.x * 90.0) * 0.5 + 0.5;
    baseColor *= 0.92 + grain * 0.14;
    roughness = clamp(roughness + (grain - 0.5) * 0.08, 0.15, 0.55);
  }
  // 4: Sapphire camera lens optical AR coating
  else if (flag > 3.5 && flag < 4.5) {
    float r = length(vUv - 0.5) * 2.0;
    float iris = smoothstep(0.16, 0.20, r) - smoothstep(0.32, 0.36, r);
    float ring2 = smoothstep(0.56, 0.60, r) - smoothstep(0.68, 0.72, r);
    float arShift = pow(1.0 - NdotV, 2.2);
    baseColor = vec3(0.02, 0.03, 0.06) + vec3(0.06, 0.10, 0.24) * (iris + ring2 * 0.6);
    emissive += mix(vec3(0.08, 0.22, 0.52), vec3(0.32, 0.12, 0.48), r) * arShift * 0.42;
    roughness = 0.04;
    metallic = 0.20;
  }
  // 5: MagSafe concentric wound copper coil
  else if (flag > 4.5 && flag < 5.5) {
    float rings = sin(vUv.y * 78.0) * 0.5 + 0.5;
    baseColor = mix(vec3(0.55, 0.28, 0.11), vec3(0.92, 0.56, 0.24), rings);
    metallic = 0.92;
    roughness = 0.20 + (1.0 - rings) * 0.16;
  }
  // 6: Frosted matte titanium back glass
  else if (flag > 5.5 && flag < 6.5) {
    float frost = hash21(floor(vUv * 260.0));
    baseColor *= 0.94 + frost * 0.10;
    // Subtle minimalist OT404 center geometric mark on rear glass
    vec2 c = (vUv - vec2(0.5, 0.50)) * vec2(1.0, 2.05);
    float d = length(c);
    float ring = (1.0 - smoothstep(0.108, 0.115, d)) * smoothstep(0.082, 0.089, d);
    baseColor = mix(baseColor, vec3(0.32, 0.33, 0.36), ring * 0.55);
    roughness = mix(roughness, 0.08, ring * 0.8);
  }
  // 7: Battery pouch technical band
  else if (flag > 6.5 && flag < 7.5) {
    float border = smoothstep(0.45, 0.48, abs(vUv.x - 0.5)) + smoothstep(0.46, 0.49, abs(vUv.y - 0.5));
    float stripe = step(0.46, vUv.y) * step(vUv.y, 0.54) * step(0.18, vUv.x) * step(vUv.x, 0.82);
    baseColor = mix(baseColor, vec3(0.16, 0.16, 0.18), clamp(border * 0.5 + stripe * 0.35, 0.0, 1.0));
  }

  // Lighting (3 studio lights + studio reflection)
  vec3 F0 = mix(vec3(0.04), baseColor, metallic);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - NdotV, 5.0);

  vec3 L1 = normalize(vec3(0.62, 0.72, 0.65));
  vec3 L2 = normalize(vec3(-0.78, 0.24, 0.58));
  vec3 L3 = normalize(vec3(0.15, -0.55, -0.82));

  vec3 lightCols[3];
  lightCols[0] = vec3(1.05, 0.97, 0.90) * 1.45;
  lightCols[1] = vec3(0.78, 0.86, 1.02) * 0.85;
  lightCols[2] = vec3(1.00, 0.68, 0.48) * 0.72;

  vec3 lightDirs[3];
  lightDirs[0] = L1;
  lightDirs[1] = L2;
  lightDirs[2] = L3;

  vec3 diffuse = vec3(0.0);
  vec3 specular = vec3(0.0);
  float shininess = mix(140.0, 10.0, roughness * roughness);

  for (int i = 0; i < 3; i++) {
    vec3 L = lightDirs[i];
    float NdotL = max(dot(N, L), 0.0);
    vec3 H = normalize(L + V);
    float NdotH = max(dot(N, H), 0.0);
    float spec = pow(NdotH, shininess) * (shininess + 8.0) / 25.1327;
    diffuse += lightCols[i] * NdotL * (1.0 - metallic);
    specular += lightCols[i] * spec * F * (1.15 - roughness * 0.65) * NdotL;
  }

  vec3 R = reflect(-V, N);
  vec3 env = studioEnv(R, roughness);
  vec3 ambient = baseColor * (0.20 * (1.0 - metallic)) + env * F * (0.95 - roughness * 0.55);

  vec3 color = baseColor * diffuse * 0.78 + specular * 0.55 + ambient + emissive;

  // Interactive OT404 orange rim highlight on hover / selection
  if (uHighlight > 0.005) {
    float pulse = 0.88 + 0.12 * sin(uTime * 4.2);
    float rim = pow(1.0 - NdotV, 2.0);
    vec3 accent = vec3(1.0, 0.46, 0.14);
    color = mix(color, color * 1.18 + accent * 0.16, uHighlight * 0.55);
    color += accent * rim * uHighlight * pulse * 0.95;
  }

  // X-Ray glass Fresnel boost so translucent shells stay crisply readable
  float outAlpha = uAlpha;
  if (uAlpha < 0.96) {
    float edge = pow(1.0 - NdotV, 2.4);
    color += vec3(0.75, 0.82, 0.95) * edge * 0.35;
    outAlpha = clamp(uAlpha + edge * 0.45, 0.12, 0.85);
  }

  // Filmic tone mapping + gamma
  color = (color * (2.51 * color + 0.03)) / (color * (2.43 * color + 0.59) + 0.14);
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(color, outAlpha);
}
`;

  function compileShader(gl, type, source) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error('Shader compile error: ' + log);
    }
    return sh;
  }

  function createProgram(gl, vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compileShader(gl, gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compileShader(gl, gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(p);
      gl.deleteProgram(p);
      throw new Error('Program link error: ' + log);
    }
    return p;
  }

  const root = document.getElementById('explorer');
  if (!root) return;

  const stage = root.querySelector('.stage-3d');
  const canvas = document.getElementById('phone-canvas');
  const tooltip = document.getElementById('phone-tooltip');
  const statusEl = document.getElementById('phone-status');
  const slider = document.getElementById('explode-slider');
  const explodeVal = document.getElementById('explode-val');
  const chipList = document.getElementById('part-chips');
  const detailBox = document.getElementById('part-detail');
  const modeBtns = [...root.querySelectorAll('[data-mode]')];

  let wasm = null;
  let gl = null;
  let program = null;
  let vao = null;
  let uniforms = null;
  let running = false;
  let loading = false;
  let ready = false;
  let rafId = 0;
  let lastTime = 0;
  let activePart = -1;
  let hoveredPart = -1;

  // Build quick-select pills for all 12 parts
  const chipButtons = PARTS.map(part => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'part-chip';
    btn.dataset.part = String(part.id);
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = `<span>${String(part.id + 1).padStart(2, '0')}</span>${part.short}`;
    btn.addEventListener('click', () => selectPartUI(part.id, true));
    chipList.append(btn);
    return btn;
  });

  function renderPartDetail(partId) {
    chipButtons.forEach((btn, i) => {
      const active = i === partId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
      if (active) btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });

    if (partId < 0 || partId >= PARTS.length) {
      detailBox.innerHTML = `
        <div class="part-empty">
          <span class="part-cat">12 composants modélisés</span>
          <h3>Cliquez une pièce sur le téléphone</h3>
          <p>Faites pivoter le téléphone, ouvrez la vue éclatée ou activez les rayons X pour cliquer directement sur chaque composant interne et découvrir ses pannes fréquentes.</p>
          <div class="part-quick-actions">
            <button type="button" class="btn orange" data-quick-explode>Ouvrir la vue éclatée</button>
            <button type="button" class="btn ghost" data-quick-xray>Activer les rayons X</button>
          </div>
        </div>
      `;
      detailBox.querySelector('[data-quick-explode]')?.addEventListener('click', () => setMode('exploded'));
      detailBox.querySelector('[data-quick-xray]')?.addEventListener('click', () => setMode('xray'));
      return;
    }

    const p = PARTS[partId];
    const faultsHtml = p.faults.map(f => `<li>${f}</li>`).join('');
    detailBox.innerHTML = `
      <div class="part-card" key="${p.id}">
        <div class="part-head">
          <span class="part-cat">${p.category}</span>
          <span class="part-num">#${String(p.id + 1).padStart(2, '0')} / 12</span>
        </div>
        <h3>${p.name}</h3>
        <div class="part-block">
          <h4>Définition</h4>
          <p>${p.definition}</p>
        </div>
        <div class="part-block">
          <h4>Pannes souvent connues</h4>
          <ul class="fault-list">${faultsHtml}</ul>
        </div>
        <div class="part-block part-atelier">
          <h4>Intervention OT404</h4>
          <p>${p.repair}</p>
        </div>
        <div class="part-cta-row">
          <a href="#devis" class="btn orange" data-report-part="${p.id}">
            Signaler cette panne
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
          </a>
          <button type="button" class="btn ghost" data-clear-part>Vue globale</button>
        </div>
      </div>
    `;

    detailBox.querySelector('[data-report-part]')?.addEventListener('click', () => {
      if (root.classList.contains('is-fullscreen')) toggleFullscreen(false);
      const deviceType = document.getElementById('type');
      const problemText = document.getElementById('problemText');
      if (deviceType) deviceType.value = p.pick;
      if (problemText) {
        problemText.value = p.name + ' : ';
        problemText.setCustomValidity('');
        setTimeout(() => problemText.focus(), 220);
      }
    });
    detailBox.querySelector('[data-clear-part]')?.addEventListener('click', () => {
      selectPartUI(-1, true);
    });
  }

  function updateModeUI(explodeTarget, xrayOn) {
    const pct = Math.round(explodeTarget * 100);
    if (slider) slider.value = String(pct);
    if (explodeVal) explodeVal.textContent = pct + '%';
    modeBtns.forEach(btn => {
      const m = btn.dataset.mode;
      const isOn =
        (m === 'xray' && xrayOn) ||
        (m === 'exploded' && !xrayOn && explodeTarget >= 0.5) ||
        (m === 'assembled' && !xrayOn && explodeTarget < 0.5);
      btn.classList.toggle('active', isOn);
      btn.setAttribute('aria-pressed', String(isOn));
    });
  }

  function setMode(mode) {
    if (!wasm) return;
    if (mode === 'assembled') {
      wasm.set_xray(0);
      wasm.set_explode(0.0);
      updateModeUI(0.0, false);
    } else if (mode === 'exploded') {
      wasm.set_xray(0);
      wasm.set_explode(1.0);
      updateModeUI(1.0, false);
    } else if (mode === 'xray') {
      const next = wasm.get_xray() ? 0 : 1;
      wasm.set_xray(next);
      if (next && wasm.get_explode() < 0.25) wasm.set_explode(0.22);
      updateModeUI(wasm.get_explode(), Boolean(next));
    }
  }

  function selectPartUI(partId, focusCamera) {
    activePart = partId;
    if (wasm) {
      wasm.select_part(partId, focusCamera ? 1 : 0);
      updateModeUI(wasm.get_explode(), Boolean(wasm.get_xray()));
    }
    renderPartDetail(partId);
  }

  function resizeCanvas() {
    if (!canvas || !gl || !wasm) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    wasm.resize(rect.width || 1, rect.height || 1);
  }

  function drawFrame(now) {
    if (!running || !wasm || !gl) return;
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
    lastTime = now;

    wasm.tick(dt);

    const mem = wasm.memory.buffer;
    const camPtr = wasm.camera_data_ptr();
    const cam = new Float32Array(mem, camPtr, 24);
    const metaPtr = wasm.part_meta_ptr();
    const meta = new Float32Array(mem, metaPtr, PARTS.length * 12);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.uniformMatrix4fv(uniforms.viewProj, false, cam.subarray(0, 16));
    gl.uniform3f(uniforms.eyePos, cam[16], cam[17], cam[18]);
    gl.uniform1f(uniforms.time, cam[19]);

    // Pass 1: Opaque components
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    for (let i = 0; i < PARTS.length; i++) {
      const b = i * 12;
      if (meta[b + 10] > 0.5) continue;
      gl.uniform3f(uniforms.partOffset, meta[b], meta[b + 1], meta[b + 2]);
      gl.uniform1f(uniforms.alpha, meta[b + 3]);
      gl.uniform1f(uniforms.highlight, meta[b + 4]);
      gl.drawElements(gl.TRIANGLES, meta[b + 6] | 0, gl.UNSIGNED_INT, (meta[b + 5] | 0) * 4);
    }

    // Pass 2: Translucent / X-Ray shells
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    for (let i = 0; i < PARTS.length; i++) {
      const b = i * 12;
      if (meta[b + 10] <= 0.5) continue;
      gl.uniform3f(uniforms.partOffset, meta[b], meta[b + 1], meta[b + 2]);
      gl.uniform1f(uniforms.alpha, meta[b + 3]);
      gl.uniform1f(uniforms.highlight, meta[b + 4]);
      gl.drawElements(gl.TRIANGLES, meta[b + 6] | 0, gl.UNSIGNED_INT, (meta[b + 5] | 0) * 4);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    rafId = requestAnimationFrame(drawFrame);
  }

  function startLoop() {
    if (running || !ready) return;
    running = true;
    lastTime = 0;
    rafId = requestAnimationFrame(drawFrame);
  }

  function stopLoop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function toggleFullscreen(force) {
    const next = typeof force === 'boolean' ? force : !root.classList.contains('is-fullscreen');
    root.classList.toggle('is-fullscreen', next);
    document.body.classList.toggle('explorer-lock', next);
    const fsBtn = root.querySelector('[data-action="fullscreen"]');
    if (fsBtn) {
      fsBtn.setAttribute('aria-pressed', String(next));
      fsBtn.setAttribute('aria-label', next ? 'Quitter le plein écran' : 'Plein écran');
    }
    requestAnimationFrame(resizeCanvas);
  }

  function bindControls() {
    const pointers = new Map();
    let downX = 0;
    let downY = 0;
    let moved = false;
    let pinchStartDist = 0;

    function localCoords(e) {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    }

    function updateTooltip(partId, x, y) {
      if (!tooltip) return;
      if (partId >= 0 && partId < PARTS.length) {
        tooltip.textContent = PARTS[partId].short;
        tooltip.style.left = Math.min(Math.max(x, 60), canvas.clientWidth - 60) + 'px';
        tooltip.style.top = Math.max(y - 18, 22) + 'px';
        tooltip.hidden = false;
        canvas.style.cursor = 'pointer';
      } else {
        tooltip.hidden = true;
        canvas.style.cursor = pointers.size ? 'grabbing' : 'grab';
      }
    }

    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId);
      const [x, y] = localCoords(e);
      pointers.set(e.pointerId, { x, y });
      if (pointers.size === 1) {
        downX = x;
        downY = y;
        moved = false;
        wasm.pointer_down(x, y);
        canvas.style.cursor = 'grabbing';
        if (tooltip) tooltip.hidden = true;
      } else if (pointers.size === 2) {
        const pts = [...pointers.values()];
        pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        wasm.pointer_up();
      }
    });

    canvas.addEventListener('pointermove', e => {
      if (!wasm) return;
      const [x, y] = localCoords(e);
      if (pointers.has(e.pointerId)) {
        pointers.set(e.pointerId, { x, y });
        if (pointers.size === 2) {
          const pts = [...pointers.values()];
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          if (pinchStartDist > 0) {
            wasm.zoom_delta((pinchStartDist - dist) * 0.008);
          }
          pinchStartDist = dist;
          moved = true;
          return;
        }
        if (Math.hypot(x - downX, y - downY) > 6) moved = true;
        wasm.pointer_move(x, y, 1);
      } else if (e.pointerType === 'mouse') {
        const hit = wasm.pointer_move(x, y, 0);
        hoveredPart = hit;
        updateTooltip(hit, x, y);
      }
    });

    function endPointer(e) {
      if (!wasm) return;
      const [x, y] = localCoords(e);
      const wasSingle = pointers.size === 1;
      pointers.delete(e.pointerId);
      if (pointers.size === 0) {
        wasm.pointer_up();
        pinchStartDist = 0;
        if (wasSingle && !moved) {
          const hit = wasm.pick_at(x, y);
          if (hit >= 0) {
            selectPartUI(hit, true);
          } else if (activePart >= 0) {
            selectPartUI(-1, false);
          }
        }
        canvas.style.cursor = hoveredPart >= 0 ? 'pointer' : 'grab';
      }
    }

    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('pointerleave', () => {
      hoveredPart = -1;
      if (tooltip) tooltip.hidden = true;
    });

    canvas.addEventListener(
      'wheel',
      e => {
        if (!wasm) return;
        e.preventDefault();
        wasm.zoom_delta(Math.sign(e.deltaY) * 0.16);
      },
      { passive: false }
    );

    canvas.addEventListener('keydown', e => {
      if (!wasm) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); wasm.nudge_orbit(-0.18, 0); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); wasm.nudge_orbit(0.18, 0); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); wasm.nudge_orbit(0, 0.14); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); wasm.nudge_orbit(0, -0.14); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); wasm.zoom_delta(-0.22); }
      else if (e.key === '-') { e.preventDefault(); wasm.zoom_delta(0.22); }
      else if (e.key === 'e' || e.key === 'E') { setMode(wasm.get_explode() > 0.5 ? 'assembled' : 'exploded'); }
      else if (e.key === 'x' || e.key === 'X') { setMode('xray'); }
      else if (e.key === 'r' || e.key === 'R') { resetExplorer(); }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && root.classList.contains('is-fullscreen')) {
        toggleFullscreen(false);
      }
    });

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });

    slider?.addEventListener('input', () => {
      if (!wasm) return;
      const v = Number(slider.value) / 100;
      wasm.set_explode(v);
      updateModeUI(v, Boolean(wasm.get_xray()));
    });

    root.querySelector('[data-action="zoom-in"]')?.addEventListener('click', () => wasm?.zoom_delta(-0.3));
    root.querySelector('[data-action="zoom-out"]')?.addEventListener('click', () => wasm?.zoom_delta(0.3));
    root.querySelector('[data-action="flip"]')?.addEventListener('click', () => wasm?.flip_view());
    root.querySelector('[data-action="reset"]')?.addEventListener('click', resetExplorer);
    root.querySelector('[data-action="fullscreen"]')?.addEventListener('click', () => toggleFullscreen());

    new ResizeObserver(() => requestAnimationFrame(resizeCanvas)).observe(stage);
  }

  function resetExplorer() {
    if (!wasm) return;
    wasm.reset_view();
    activePart = -1;
    updateModeUI(0.0, false);
    renderPartDetail(-1);
  }

  async function initExplorer() {
    if (ready || loading) return;
    loading = true;
    renderPartDetail(-1);

    try {
      gl = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' });
      if (!gl) throw new Error('WebGL2 indisponible sur ce navigateur.');

      const res = await fetch('assets/phone3d.wasm?v=14');
      if (!res.ok) throw new Error('Module Rust 3D introuvable (' + res.status + ').');
      const bytes = await res.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(bytes, {});
      wasm = instance.exports;
      wasm.init();
      wasm.set_reduced_motion(matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0);

      program = createProgram(gl, VERT_SRC, FRAG_SRC);
      uniforms = {
        viewProj: gl.getUniformLocation(program, 'uViewProj'),
        partOffset: gl.getUniformLocation(program, 'uPartOffset'),
        eyePos: gl.getUniformLocation(program, 'uEyePos'),
        time: gl.getUniformLocation(program, 'uTime'),
        alpha: gl.getUniformLocation(program, 'uAlpha'),
        highlight: gl.getUniformLocation(program, 'uHighlight')
      };

      const mem = wasm.memory.buffer;
      const verts = new Float32Array(mem, wasm.vertices_ptr(), wasm.vertices_len());
      const idxs = new Uint32Array(mem, wasm.indices_ptr(), wasm.indices_len());

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

      const stride = 14 * 4;
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 6 * 4);
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 3, gl.FLOAT, false, stride, 8 * 4);
      gl.enableVertexAttribArray(4);
      gl.vertexAttribPointer(4, 3, gl.FLOAT, false, stride, 11 * 4);

      const ebo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idxs, gl.STATIC_DRAW);

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);

      resizeCanvas();
      bindControls();
      ready = true;
      loading = false;
      if (statusEl) statusEl.hidden = true;
      startLoop();
    } catch (err) {
      loading = false;
      if (statusEl) {
        statusEl.textContent = 'Aperçu 3D indisponible sur cet appareil — utilisez la liste des composants à droite.';
        statusEl.hidden = false;
      }
      console.error('OT404 3D init:', err);
    }
  }

  // Expose tiny hook so page buttons ("Explorer le téléphone") can jump & focus cleanly
  window.ot404Explorer = {
    open(mode) {
      root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      initExplorer().then(() => {
        if (mode) setMode(mode);
      });
    },
    select(partId) {
      initExplorer().then(() => selectPartUI(partId, true));
    }
  };

  if ('IntersectionObserver' in window) {
    const vis = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          initExplorer();
          startLoop();
        } else if (!root.classList.contains('is-fullscreen')) {
          stopLoop();
        }
      },
      { rootMargin: '220px 0px' }
    );
    vis.observe(root);
  } else {
    initExplorer();
  }
})();
