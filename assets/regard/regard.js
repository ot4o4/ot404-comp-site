// Le portrait de l’accueil se tourne vers le visiteur à l’ouverture de la page, puis suit la souris,
// ou le doigt sur téléphone.
// Les têtes viennent de Nano Banana 3, à partir de la photo d’origine. Entre deux têtes voisines, le trajet de
// chaque point du visage est connu (trajets-a et trajets-b) : la carte graphique déforme les images le long de ce trajet.
// Les verres sont une couche à part, déplacée d’un bloc : une seule monture, toujours nette, par-dessus le visage.
(() => {
  'use strict';
  const portrait = document.querySelector('.hero .portrait');
  const calm = !matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const saving = navigator.connection && navigator.connection.saveData;
  if (!portrait || calm || saving || !window.createImageBitmap) return;

  const VERSION = 37;
  const DIR = 'assets/regard/';
  // ZONE : partie redessinée, en pixels de portrait.webp (1200 × 1600).
  const SIZE = { w: 1200, h: 1600 };
  const ZONE = { x: 327, y: 112, w: 480, h: 664 };
  // HEADS : [nom, yaw, pitch, verre gauche, verre droit] ; yaw > 0 vers la droite de l’écran, pitch > 0 vers le haut
  // (degrés). Un verre = la matrice 2 × 3 (par colonnes) qui place la forme RIMS dans l’image, en pixels de ZONE.
  // TRIS : triangles de trois têtes voisines. PAIRS : la paire k occupe les cases 2k (a→b) et 2k+1 (b→a) d’une grille
  // de GRID.cols colonnes : première ligne (rangée du milieu) dans trajets-a.webp, le reste dans trajets-b.webp.
  // RIMS : rayon du contour de chaque verre, tous les 3,75°.
  const HEADS = [
    ["a1",-30.6,17.3,[46.52,-3.87,-4.4,45.68,98.5,211.5],[51.35,-0.64,-0.89,45.17,233.06,208.76]],
    ["c1",5.8,19.2,[54.86,-0.71,-1.31,45.29,177.28,196.43],[52.88,2.09,0.95,44.58,326.13,204.51]],
    ["d1",26.5,21.1,[54.33,3.61,-0.5,43.9,233.16,186.76],[46.83,5.92,3.03,42.61,373.03,205.3]],
    ["e1",30.1,25.2,[52.2,3.17,0.83,40.52,239.78,175.11],[43.85,7.38,3.89,38.72,373.44,192.73]],
    ["a2",-31.3,1.3,[48.13,0.52,-1.7,47.36,88.16,261.72],[52.83,0.7,-0.7,43.96,226.43,257.05]],
    ["b2",-17.8,0.4,[51.42,-4.54,2.37,47.87,119.26,264.35],[54.43,0.24,-0.67,43.53,264.98,260.63]],
    ["c2",5.0,-0.0,[56.01,-2.85,0.85,46.18,173.53,260.18],[54.18,0.36,0.48,45.73,325.42,264.47]],
    ["x2",8.8,-0.1,[55.9,-1.56,0.8,46.79,184.46,259.41],[53.0,0.4,0.43,44.65,334.03,265.45]],
    ["d2",27.2,0.7,[55.0,1.02,-1.99,46.74,238.71,259.07],[47.05,1.33,-0.11,44.03,378.97,267.23]],
    ["e2",32.5,0.6,[53.71,2.19,-3.06,47.04,256.0,258.91],[46.43,0.35,0.9,44.08,393.16,267.04]],
    ["a3",-22.4,-25.6,[56.14,2.17,1.87,42.84,101.39,345.01],[55.21,-0.59,1.58,40.1,252.37,343.13]],
    ["c3",5.5,-14.7,[55.42,-1.18,0.97,45.84,178.03,309.75],[53.54,-1.69,0.61,42.79,328.64,310.89]],
    ["d3",25.0,-20.2,[55.29,-1.9,-1.77,43.39,231.65,332.98],[49.46,-2.67,-3.11,41.69,375.26,331.98]],
    ["e3",28.2,-15.2,[54.92,-0.19,-2.84,44.61,241.14,317.63],[49.23,-2.62,-2.44,42.01,383.69,318.04]],
    ["p01",-30.9,9.2,[46.35,-1.22,-2.65,44.95,93.22,235.12],[52.15,0.49,-0.85,43.32,228.88,233.08]],
    ["p02",-12.5,18.2,[44.48,-11.07,-11.11,47.05,137.57,224.75],[48.58,0.71,-1.1,42.75,270.19,208.98]],
    ["p03",-15.0,9.1,[51.46,-7.67,1.58,47.19,126.77,238.39],[50.88,-0.61,0.95,44.95,269.22,232.73]],
    ["p04",-24.4,0.8,[49.01,-0.76,-1.59,46.63,103.56,262.1],[54.21,-0.14,-0.3,43.7,245.63,259.35]],
    ["p05",-8.3,-20.2,[57.72,-0.8,-2.16,44.7,138.54,329.65],[51.95,-3.26,2.08,40.62,288.52,325.95]],
    ["p06",-20.2,-12.8,[53.78,-1.19,2.12,45.36,110.55,304.16],[54.08,-0.61,1.61,42.5,257.05,302.94]],
    ["p07",-6.4,0.1,[53.71,-3.69,1.61,47.02,147.92,262.01],[49.8,-1.48,1.98,47.94,290.88,259.96]],
    ["p08",5.4,9.5,[54.62,-1.18,-0.79,46.13,175.69,229.03],[52.64,1.08,1.81,45.16,324.94,235.25]],
    ["p09",15.1,19.6,[53.01,3.19,-2.58,44.38,203.55,191.57],[50.93,3.46,1.79,42.93,346.48,204.45]],
    ["p10",5.4,-7.4,[55.24,-1.79,2.34,47.47,176.06,285.11],[53.13,-0.53,0.81,44.47,326.32,288.72]],
    ["p11",11.8,-16.6,[55.95,-0.35,0.84,45.57,180.56,310.54],[53.67,-1.35,1.15,43.17,332.38,313.86]],
    ["p12",26.8,10.6,[53.38,3.38,-2.8,45.62,237.38,223.12],[46.96,4.52,-0.17,43.3,375.88,237.51]],
    ["p13",26.3,-9.5,[54.19,5.11,-7.68,48.06,234.73,295.73],[48.84,-1.44,-0.79,44.94,377.81,301.46]],
    ["p14",18.1,0.1,[53.4,1.8,-2.25,46.79,213.94,259.53],[49.06,-0.39,0.73,44.23,355.24,266.31]]
  ];
  const TRIS = [[10,19,4],[18,19,10],[26,27,23],[26,13,9],[24,26,23],[13,24,12],[24,13,26],[21,1,15],[27,7,23],[7,27,21],[8,26,9],[8,27,26],[27,25,21],[8,25,27],[25,8,9],[3,25,9],[2,25,3],[16,21,15],[0,16,15],[18,11,23],[11,24,23],[24,11,18],[16,20,21],[20,16,5],[20,5,19],[20,18,23],[18,20,19],[22,1,21],[25,22,21],[22,25,2],[22,2,3],[14,16,0],[6,7,21],[20,6,21],[7,6,23],[6,20,23],[16,17,5],[14,17,16],[17,14,4],[19,17,4],[5,17,19]];
  const PAIRS = [[4,17],[5,17],[5,20],[6,20],[6,7],[7,27],[8,27],[8,9],[0,14],[0,15],[0,16],[1,15],[1,21],[1,22],[2,3],[2,22],[2,25],[3,9],[3,22],[3,25],[4,10],[4,14],[4,19],[5,16],[5,19],[6,21],[6,23],[7,21],[7,23],[8,25],[8,26],[9,13],[9,25],[9,26],[10,18],[10,19],[11,18],[11,23],[11,24],[12,13],[12,18],[12,24],[13,24],[13,26],[14,16],[14,17],[15,16],[15,21],[16,17],[16,20],[16,21],[17,19],[18,19],[18,20],[18,23],[18,24],[19,20],[20,21],[20,23],[21,22],[21,25],[21,27],[22,25],[23,24],[23,26],[23,27],[24,26],[25,27],[26,27]];
  const RIMS = [
    [0.961,0.957,0.954,0.952,0.951,0.95,0.95,0.95,0.95,0.951,0.953,0.958,0.966,0.976,0.984,0.988,0.99,0.99,0.99,0.99,0.99,0.988,0.987,0.985,0.985,0.985,0.985,0.985,0.986,0.989,0.993,0.997,0.999,1.0,1.0,1.0,1.0,1.0,0.998,0.997,0.995,0.995,0.995,0.995,0.995,0.995,0.995,0.995,0.995,0.996,0.999,1.006,1.015,1.024,1.031,1.034,1.035,1.035,1.035,1.034,1.031,1.021,1.005,0.991,0.983,0.979,0.977,0.976,0.976,0.977,0.978,0.98,0.982,0.984,0.987,0.99,0.994,1.0,1.007,1.012,1.014,1.015,1.015,1.015,1.015,1.014,1.013,1.009,1.005,1.002,0.998,0.994,0.988,0.98,0.972,0.966],
    [0.999,0.996,0.995,0.995,0.995,0.995,0.995,0.996,0.997,1.001,1.005,1.01,1.016,1.021,1.024,1.025,1.025,1.025,1.025,1.027,1.028,1.03,1.03,1.03,1.03,1.03,1.03,1.028,1.027,1.025,1.025,1.025,1.025,1.023,1.019,1.011,1.002,0.995,0.989,0.986,0.985,0.985,0.985,0.985,0.985,0.986,0.987,0.991,0.996,1.002,1.01,1.018,1.026,1.033,1.039,1.043,1.046,1.048,1.049,1.05,1.05,1.05,1.05,1.049,1.045,1.038,1.028,1.018,1.01,1.006,1.005,1.005,1.005,1.005,1.006,1.008,1.013,1.022,1.032,1.04,1.044,1.045,1.045,1.046,1.047,1.05,1.052,1.052,1.049,1.045,1.042,1.04,1.038,1.032,1.021,1.008]
  ];
  const GRID = { cols: 16, w: 60, h: 83, rows: 9 };
  // visages.webp : chaque tête sans ses verres (floue à cet endroit), en vignettes ; sert sous la monture.
  const BARE = { cols: 8, rows: 4 };
  // Centre du visage (entre les verres), en fraction du portrait.
  const FACE = { x: 0.515, y: 0.242 };
  const small = matchMedia('(max-width: 700px)').matches;

  // Matrice 3 × 3 (par colonnes) d’un placement, et son inverse.
  const full = ([a, b, c, d, x, y]) => [a, b, 0, c, d, 0, x, y, 1];
  const inverse = ([a, b, c, d, x, y]) => {
    const det = a * d - b * c;
    return full([d / det, -b / det, -c / det, a / det, (c * y - d * x) / det, (b * x - a * y) / det]);
  };
  // Groupe A : rangée du milieu, chargée d’abord (sert à l’ouverture) ; B : le reste, chargé après l’ouverture.
  const poses = HEADS.map(([id, yaw, pitch, ...lens], index) => ({
    id, yaw, pitch, lens, index, group: Math.abs(pitch) < 3 ? 'A' : 'B', tex: null,
    set: lens.flatMap(full), undo: lens.flatMap(inverse),
  }));
  const REST = poses.find(pose => pose.id === 'd2');
  const row = poses.filter(pose => pose.group === 'A').sort((a, b) => a.yaw - b.yaw);
  const range = key => [Math.min(...poses.map(p => p[key])) - 4, Math.max(...poses.map(p => p[key])) + 4];
  const YAW = range('yaw');
  const PITCH = range('pitch');
  const clamp = (value, [min, max]) => Math.max(min, Math.min(max, value));

  // ——— Dessin ———
  const canvas = document.createElement('canvas');
  // Autant de pixels que l’écran en montre, pas plus : la carte graphique suit mieux le mouvement.
  const fit = () => {
    const shown = (canvas.isConnected ? canvas : portrait).getBoundingClientRect().width * (window.devicePixelRatio || 1);
    const step = Math.round(clamp(shown, [SIZE.w / 2, SIZE.w]) / 30);
    if (canvas.width === step * 30) return false;
    canvas.width = step * 30;
    canvas.height = step * 40;
    return true;
  };
  fit();
  canvas.className = 'portrait regard';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.animation = 'none';
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return;

  const VERTEX = `#version 300 es
    uniform vec4 box; out vec2 uv;
    void main() {
      uv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
      vec2 p = box.xy + uv * box.zw;
      gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.);
    }`;
  const COPY = `#version 300 es
    precision highp float; in vec2 uv; out vec4 color; uniform sampler2D photo;
    void main() { color = texture(photo, uv); }`;
  // Chaque point de la grille cherche d’où il vient dans chacune des trois têtes (point fixe, 4 passages).
  const MESH = `#version 300 es
    precision highp float; precision highp int;
    uniform highp sampler2D paths; uniform vec4 box; uniform vec3 w; uniform ivec2 tile[6];
    out vec2 spot, from0, from1, from2;
    const vec2 ZONE = vec2(${ZONE.w}., ${ZONE.h}.);
    const ivec2 CELL = ivec2(${GRID.w}, ${GRID.h});
    vec2 cell(ivec2 t, ivec2 at) {
      ivec3 v = ivec3(texelFetch(paths, t * CELL + clamp(at, ivec2(0), CELL - 1), 0).rgb * 255. + .5);
      return vec2(v.x * 16 + (v.z >> 4) - 2048, v.y * 16 + (v.z & 15) - 2048) / 16.;
    }
    vec2 move(ivec2 t, vec2 p) {
      vec2 g = (p + .5) / ZONE * vec2(CELL) - .5, f = fract(g);
      ivec2 i = ivec2(floor(g));
      return mix(mix(cell(t, i), cell(t, i + ivec2(1, 0)), f.x),
                 mix(cell(t, i + ivec2(0, 1)), cell(t, i + ivec2(1, 1)), f.x), f.y);
    }
    vec2 origin(vec2 x, float wa, ivec2 a, float wb, ivec2 b) {
      vec2 p = x;
      for (int n = 0; n < 4; n++) {
        vec2 d = vec2(0.);
        if (wa > 0.) d += wa * move(a, p);
        if (wb > 0.) d += wb * move(b, p);
        p = x - d;
      }
      return p;
    }
    void main() {
      vec2 uv = vec2(gl_VertexID >> 1, gl_InstanceID + (gl_VertexID & 1)) / vec2(CELL);
      spot = uv * ZONE - .5;
      from0 = origin(spot, w.y, tile[0], w.z, tile[1]);
      from1 = origin(spot, w.x, tile[2], w.z, tile[3]);
      from2 = origin(spot, w.x, tile[4], w.y, tile[5]);
      vec2 p = box.xy + uv * box.zw;
      gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.);
    }`;
  const LAYERS = `#version 300 es
    precision highp float; in vec2 spot, from0, from1, from2; out vec4 color;
    uniform sampler2D head0, head1, head2, bare, rims;
    uniform vec3 mixing, strip; uniform vec2 card[3];
    uniform mat3 back[2], set[6], undo[6]; // écran → verre, verre → tête, tête → verre
    const vec2 ZONE = vec2(${ZONE.w}., ${ZONE.h}.);
    const vec2 CARDS = vec2(${BARE.cols}., ${BARE.rows}.);
    // Distance au bord du verre, en rayons (négative à l’intérieur).
    vec2 edge(vec2 q) { return textureLod(rims, q / 2.8 + .5, 0.).rg - .5; }
    vec4 skin(sampler2D head, vec2 p, int i) {
      vec2 at = (p + .5) / ZONE;
      vec4 c = textureLod(head, at, 0.);
      float d = min(edge((undo[i * 2] * vec3(p, 1.)).xy).r, edge((undo[i * 2 + 1] * vec3(p, 1.)).xy).g);
      float hide = (1. - smoothstep(.095, .155, d)) * strip[i];
      vec2 size = vec2(textureSize(bare, 0)) / CARDS;
      return mix(c, textureLod(bare, (card[i] + clamp(at, .5 / size, 1. - .5 / size)) / CARDS, 0.), hide);
    }
    void main() {
      color = vec4(0.);
      if (mixing.x > 0.) color += mixing.x * skin(head0, from0, 0);
      if (mixing.y > 0.) color += mixing.y * skin(head1, from1, 1);
      if (mixing.z > 0.) color += mixing.z * skin(head2, from2, 2);
      for (int k = 0; k < 2; k++) {
        vec3 q = vec3((back[k] * vec3(spot, 1.)).xy, 1.);
        vec2 d = edge(q.xy);
        float on = 1. - smoothstep(.03, .08, k == 0 ? d.r : d.g);
        if (on > 0.) color = mix(color,
          mixing.x * textureLod(head0, ((set[k] * q).xy + .5) / ZONE, 0.) +
          mixing.y * textureLod(head1, ((set[2 + k] * q).xy + .5) / ZONE, 0.) +
          mixing.z * textureLod(head2, ((set[4 + k] * q).xy + .5) / ZONE, 0.), on);
      }
    }`;
  const program = (vertex, fragment) => {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };
  const copy = program(VERTEX, COPY);
  const warp = program(MESH, LAYERS);
  if (!copy || !warp) return;
  const place = (p, name) => gl.getUniformLocation(p, name);
  gl.useProgram(copy);
  gl.uniform4f(place(copy, 'box'), 0, 0, 1, 1);
  gl.useProgram(warp);
  gl.uniform4f(place(warp, 'box'), ZONE.x / SIZE.w, ZONE.y / SIZE.h, ZONE.w / SIZE.w, ZONE.h / SIZE.h);
  ['head0', 'head1', 'head2', 'paths', 'bare', 'rims'].forEach((name, unit) => gl.uniform1i(place(warp, name), unit));
  const U = {};
  for (const name of ['w', 'mixing', 'strip', 'tile', 'card', 'back', 'set', 'undo']) U[name] = place(warp, name);

  const texture = (width, height) => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    return tex;
  };
  // Décodage hors du fil principal, puis au plus un envoi à la carte graphique par image affichée.
  const fetchBitmap = async (url, ...crop) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(url);
    return createImageBitmap(await response.blob(), ...crop, { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' });
  };
  let turn = Promise.resolve();
  const upload = (bitmap, tex = texture(bitmap.width, bitmap.height), y = 0) => (turn = turn.then(() => new Promise(resolve => {
    requestAnimationFrame(() => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
      bitmap.close();
      resolve(tex);
    });
  })));
  const PHOTO = portrait.currentSrc || portrait.src;
  const load = async pose => {
    if (pose.tex) return;
    const bitmap = pose === REST
      ? await fetchBitmap(PHOTO, ZONE.x, ZONE.y, ZONE.w, ZONE.h)
      : await fetchBitmap(`${DIR}${pose.id}${small ? '-m' : ''}.webp?v=${VERSION}`);
    pose.tex = await upload(bitmap);
  };
  const loadGroup = group => Promise.all(poses.filter(pose => pose.group === group).map(load));
  let photo = null, paths = null, bare = null;
  // Forme des verres : distance au contour, calculée une fois (rouge = gauche, vert = droit).
  const rims = texture(128, 128);
  {
    const field = new Uint8Array(128 * 128 * 4);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      const u = ((x + 0.5) / 128 - 0.5) * 2.8, v = ((y + 0.5) / 128 - 0.5) * 2.8;
      const turnAt = ((Math.atan2(v, u) / (2 * Math.PI) + 1) % 1) * 96, i = Math.floor(turnAt);
      RIMS.forEach((rim, k) => {
        const r = rim[i % 96] + (rim[(i + 1) % 96] - rim[i % 96]) * (turnAt - i);
        // La charnière, sur le côté extérieur, fait partie de la monture.
        const hx = Math.abs(u * (k ? 1 : -1) - 1.1) - 0.1, hy = Math.abs(v + 0.21) - 0.06;
        const hinge = Math.hypot(Math.max(hx, 0), Math.max(hy, 0)) + Math.min(Math.max(hx, hy), 0);
        field[(y * 128 + x) * 4 + k] = Math.round(clamp(Math.min(Math.hypot(u, v) - r, hinge) + 0.5, [0, 1]) * 255);
      });
    }
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 128, 128, gl.RGBA, gl.UNSIGNED_BYTE, field);
  }

  // ——— De la direction du regard aux trois poses à mélanger ———
  const STRETCH = 1.25; // un degré de pitch compte un peu plus qu’un degré de yaw
  const slots = new Map();
  PAIRS.forEach(([a, b], k) => {
    slots.set(a * 64 + b, 2 * k);
    slots.set(b * 64 + a, 2 * k + 1);
  });
  const tris = TRIS.map(ids => {
    const [a, b, c] = ids.map(i => poses[i]);
    const tiles = new Int32Array(12);
    [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]].forEach(([from, to], n) => {
      const slot = slots.get(ids[from] * 64 + ids[to]);
      tiles.set([slot % GRID.cols, Math.floor(slot / GRID.cols)], n * 2);
    });
    const p = [a, b, c];
    const det = (b.pitch - c.pitch) * (a.yaw - c.yaw) + (c.yaw - b.yaw) * (a.pitch - c.pitch);
    return {
      p, tiles, det,
      set: new Float32Array(p.flatMap(pose => pose.set)),
      undo: new Float32Array(p.flatMap(pose => pose.undo)),
      card: new Float32Array(p.flatMap(pose => [pose.index % BARE.cols, Math.floor(pose.index / BARE.cols)])),
    };
  });
  const weights = ({ p: [a, b, c], det }, x, y) => {
    const u = ((b.pitch - c.pitch) * (x - c.yaw) + (c.yaw - b.yaw) * (y - c.pitch)) / det;
    const v = ((c.pitch - a.pitch) * (x - c.yaw) + (a.yaw - c.yaw) * (y - c.pitch)) / det;
    return [u, v, 1 - u - v];
  };
  // Point du maillage le plus proche de (x, y) : { tri, w }.
  const locate = (x, y) => {
    let best = null, gap = Infinity;
    for (const tri of tris) {
      const w = weights(tri, x, y);
      if (w[0] >= -1e-6 && w[1] >= -1e-6 && w[2] >= -1e-6) return { tri, w };
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3, a = tri.p[i], b = tri.p[j];
        const dx = b.yaw - a.yaw, dy = (b.pitch - a.pitch) * STRETCH;
        const t = clamp(((x - a.yaw) * dx + (y - a.pitch) * STRETCH * dy) / (dx * dx + dy * dy), [0, 1]);
        const d = (a.yaw + t * dx - x) ** 2 + (a.pitch * STRETCH + t * dy - y * STRETCH) ** 2;
        if (d < gap) {
          gap = d;
          best = { tri, w: [0, 0, 0] };
          best.w[i] = 1 - t;
          best.w[j] = t;
        }
      }
    }
    return best;
  };
  const rowPitch = yaw => {
    let i = 1;
    while (i < row.length - 1 && row[i].yaw < yaw) i++;
    const a = row[i - 1], b = row[i];
    return a.pitch + (b.pitch - a.pitch) * clamp((yaw - a.yaw) / (b.yaw - a.yaw), [0, 1]);
  };

  const at = { yaw: REST.yaw, pitch: REST.pitch };
  const speed = { yaw: 0, pitch: 0 };
  const aim = { yaw: REST.yaw, pitch: REST.pitch };
  // Tant que seule la rangée du milieu est chargée, la tête ne tourne que de gauche à droite (freedom = 0).
  let freedom = 0, complete = false;

  const paint = () => {
    const { yaw } = at;
    const level = rowPitch(yaw);
    const spot = freedom > 0
      ? locate(yaw, level + (at.pitch - level) * freedom)
      : locate(clamp(yaw, [row[0].yaw, row[row.length - 1].yaw]), level);
    const w = spot.w.map((v, i) => (v > 1e-4 && spot.tri.p[i].tex ? v : 0));
    const sum = w[0] + w[1] + w[2];
    if (!sum) return;
    // La pose la plus proche domine le mélange : les détails restent nets entre deux poses.
    const m = w.map(v => (v / sum) ** 2);
    const total = m[0] + m[1] + m[2];
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(copy);
    gl.bindTexture(gl.TEXTURE_2D, photo);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(warp);
    spot.tri.p.forEach((pose, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, pose.tex || REST.tex);
    });
    [paths, bare, rims].forEach((tex, n) => {
      gl.activeTexture(gl.TEXTURE3 + n);
      gl.bindTexture(gl.TEXTURE_2D, tex);
    });
    const share = w.map(v => v / sum);
    gl.uniform3fv(U.w, share);
    gl.uniform3fv(U.mixing, m.map(v => v / total));
    // Une tête seule est montrée telle quelle : au repos, c’est exactement la photo.
    gl.uniform3fv(U.strip, share.map(v => {
      const t = clamp((1 - v) / 0.12, [0, 1]);
      return t * t * (3 - 2 * t);
    }));
    gl.uniform2iv(U.tile, spot.tri.tiles);
    gl.uniform2fv(U.card, spot.tri.card);
    gl.uniformMatrix3fv(U.set, false, spot.tri.set);
    gl.uniformMatrix3fv(U.undo, false, spot.tri.undo);
    gl.uniformMatrix3fv(U.back, false, [0, 1].flatMap(k =>
      inverse([0, 1, 2, 3, 4, 5].map(n => share.reduce((all, v, i) => all + v * spot.tri.p[i].lens[k][n], 0)))));
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (GRID.w + 1), GRID.h);
  };

  // ——— Mouvement ———
  // La direction affichée suit la direction visée avec un ressort amorti : départ et arrivée en douceur,
  // sans dépassement. La raideur est en rad/s : plus grand = plus vif.
  const TRACK = 8;
  let omega = TRACK;
  let last = 0, raf = 0, ready = false, onScreen = true, restTimer = 0;

  // Ouverture : un regard vers le titre, puis vers le visiteur, puis retour à la pose de la photo.
  // [instant (ms), yaw, pitch, raideur] ; null = pose de repos.
  const OPENING = [[0, -28, 0, 6.5], [1150, 5, 0, 6.5], [2600, null, null, 7]];
  const OPENING_END = 3300;
  // Un geste pendant les premiers instants de l’ouverture est gardé et pris en compte ensuite.
  const GRACE = 1500;
  let opening = null, pending = null;

  const tick = time => {
    raf = 0;
    const dt = last ? Math.min(0.05, (time - last) / 1000) : 1 / 120;
    last = time;
    if (opening !== null) {
      const t = time - opening;
      if (pending && t >= GRACE) {
        opening = null;
        lookAt(...pending);
        pending = null;
      } else if (t >= OPENING_END) {
        opening = null;
        omega = TRACK;
      } else {
        let step = OPENING[0];
        for (const s of OPENING) if (t >= s[0]) step = s;
        aim.yaw = step[1] ?? REST.yaw;
        aim.pitch = step[2] ?? REST.pitch;
        omega = step[3];
      }
    }
    // Solution exacte du ressort critique : même trajet à 60, 90 ou 120 images par seconde.
    const decay = Math.exp(-omega * dt);
    for (const k of ['yaw', 'pitch']) {
      const gap = at[k] - aim[k];
      const drive = speed[k] + omega * gap;
      at[k] = aim[k] + (gap + drive * dt) * decay;
      speed[k] = (speed[k] - omega * drive * dt) * decay;
    }
    if (complete && freedom < 1) freedom = Math.min(1, freedom + dt / 0.6);
    const still =
      Math.abs(aim.yaw - at.yaw) + Math.abs(aim.pitch - at.pitch) < 0.02 &&
      Math.abs(speed.yaw) + Math.abs(speed.pitch) < 0.1;
    paint();
    if (opening !== null || !still || (complete && freedom < 1)) raf = requestAnimationFrame(tick);
    else last = 0;
  };
  const wake = () => {
    if (ready && !raf) raf = requestAnimationFrame(tick);
  };

  // Le regard vise le point indiqué, comme si l’écran était une fenêtre devant le visage.
  const lookAt = (x, y) => {
    if (!ready || !onScreen) return;
    clearTimeout(restTimer);
    omega = TRACK;
    const box = canvas.getBoundingClientRect();
    const fx = box.left + box.width * FACE.x;
    const fy = box.top + box.height * FACE.y;
    const depth = Math.max(innerWidth, innerHeight) * 0.45;
    const deg = 180 / Math.PI;
    // Limite douce : la tête ralentit vers ses angles extrêmes au lieu de s’y bloquer.
    const ease = (angle, [min, max]) => { const end = angle < 0 ? -min : max; return end * Math.tanh(angle / end); };
    aim.yaw = ease(Math.atan2(x - fx, depth) * deg, YAW);
    aim.pitch = ease(Math.atan2(fy - y, depth) * deg, PITCH);
    wake();
  };
  const follow = (x, y) => {
    if (opening !== null) {
      if (performance.now() - opening < GRACE) return void (pending = [x, y]);
      opening = null;
    }
    lookAt(x, y);
  };
  const rest = delay => {
    if (opening !== null) return void (pending = null);
    clearTimeout(restTimer);
    restTimer = setTimeout(() => {
      aim.yaw = REST.yaw;
      aim.pitch = REST.pitch;
      omega = 8;
      wake();
    }, delay);
  };

  const stop = () => {
    // Carte graphique indisponible en cours de route : on revient à la photo.
    ready = false;
    cancelAnimationFrame(raf);
    portrait.style.visibility = '';
    canvas.remove();
  };
  canvas.addEventListener('webglcontextlost', stop);

  const start = async () => {
    try {
      const images = Promise.all([PHOTO, `${DIR}trajets-a.webp?v=${VERSION}`, `${DIR}visages.webp?v=${VERSION}`].map(url => fetchBitmap(url)));
      await loadGroup('A');
      const [body, moves, faces] = await images;
      photo = await upload(body);
      paths = await upload(moves, texture(GRID.cols * GRID.w, GRID.rows * GRID.h));
      bare = await upload(faces);
      // On attend la fin de l’entrée animée du portrait avant de le remplacer.
      if (portrait.getAnimations) await Promise.all(portrait.getAnimations().map(a => a.finished.catch(() => {})));
    } catch {
      return; // rien n’a chargé : la photo reste telle quelle
    }
    if (gl.isContextLost()) return;
    fit();
    paint();
    portrait.after(canvas);
    portrait.style.visibility = 'hidden';
    ready = true;
    // Pas d’ouverture si l’accueil n’est plus à l’écran ou si les images sont arrivées trop tard.
    if (onScreen && !document.hidden && performance.now() < 10000) {
      opening = performance.now();
      wake();
      // Le reste se charge après l’ouverture : rien ne vient la ralentir.
      await new Promise(resolve => setTimeout(resolve, OPENING_END));
    }
    try {
      const moves = fetchBitmap(`${DIR}trajets-b.webp?v=${VERSION}`);
      await loadGroup('B');
      await upload(await moves, paths, GRID.h);
    } catch {
      return; // la tête continue de tourner de gauche à droite
    }
    complete = true;
    fit();
    wake();
  };

  addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch') follow(event.clientX, event.clientY);
  }, { passive: true });
  document.addEventListener('mouseout', event => {
    if (!event.relatedTarget) rest(700);
  });
  const touch = event => {
    const point = event.touches[0];
    if (point) follow(point.clientX, point.clientY);
  };
  addEventListener('touchstart', touch, { passive: true });
  addEventListener('touchmove', touch, { passive: true });
  addEventListener('touchend', () => rest(1200), { passive: true });
  addEventListener('touchcancel', () => rest(1200), { passive: true });

  addEventListener('resize', () => {
    if (ready && fit()) paint();
  });

  const hero = document.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    }).observe(hero);
  }

  const begin = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 300));
  if (document.readyState === 'complete') begin();
  else addEventListener('load', begin, { once: true });
})();
