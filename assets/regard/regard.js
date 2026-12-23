// Le portrait de l’accueil se tourne vers le visiteur à l’ouverture de la page, puis suit la souris,
// ou le doigt sur téléphone.
// Les têtes viennent de Nano Banana 3, à partir de la photo d’origine. Entre deux têtes voisines, le trajet de
// chaque point du visage est connu (flux-a et flux-b) : la carte graphique déforme les images le long de ce trajet,
// et le visage tourne donc de façon continue, sans passer d’une image fixe à l’autre.
(() => {
  'use strict';
  const portrait = document.querySelector('.hero .portrait');
  const calm = !matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const saving = navigator.connection && navigator.connection.saveData;
  if (!portrait || calm || saving || !window.createImageBitmap) return;

  const VERSION = 28;
  const DIR = 'assets/regard/';
  // ZONE : partie redessinée, en pixels de portrait.webp (1200 × 1600).
  const SIZE = { w: 1200, h: 1600 };
  const ZONE = { x: 327, y: 112, w: 480, h: 664 };
  // POSES : [nom, yaw, pitch, groupe] ; yaw > 0 vers la droite de l’écran, pitch > 0 vers le haut (degrés).
  // Groupe A : rangée du milieu, chargée d’abord (sert à l’ouverture) ; B : le reste, chargé après l’ouverture.
  // TRIS : triangles de trois poses voisines. PAIRS : [pose a, pose b, amplitude a→b, amplitude b→a] ; la paire k
  // occupe les cases 2k (a→b) et 2k+1 (b→a) d’une grille de GRID.cols colonnes : ses GRID.first premières lignes
  // (rangée du milieu) sont dans flux-a.webp, les suivantes dans flux-b.webp.
  const POSES = [
    ["e2", 32.5, 0.6, "A"],
    ["a2", -31.3, 1.3, "A"],
    ["d2", 27.2, 0.7, "A"],
    ["d2-e2-1", 29.9, 0.5, "A"],
    ["a2-b2-1", -24.4, 0.8, "A"],
    ["b2", -17.8, 0.4, "A"],
    ["b2-c2-1", -12.0, 0.3, "A"],
    ["b2-c2-2", -6.4, 0.1, "A"],
    ["b2-c2-3", -0.9, 0.0, "A"],
    ["c2", 5.0, -0.0, "A"],
    ["x2-d2-1", 18.1, 0.1, "A"],
    ["c2-x2-1", 6.9, -0.0, "A"],
    ["x2", 8.8, -0.1, "A"],
    ["e1", 30.1, 25.2, "B"],
    ["d1", 26.5, 21.1, "B"],
    ["c1", 5.8, 19.2, "B"],
    ["e1-e2-1", 31.1, 13.3, "B"],
    ["a1", -30.6, 17.3, "B"],
    ["d1-d2-1", 26.8, 10.6, "B"],
    ["c1-c2-1", 5.4, 9.5, "B"],
    ["c1-d1-2-x2-1", 12.0, 9.7, "B"],
    ["a1-c1-3-b2-1", -15.0, 9.1, "B"],
    ["a1-a2-1", -30.9, 9.2, "B"],
    ["c2-c3-1", 5.4, -7.4, "B"],
    ["x2-c3-d3-2-1", 13.5, -9.1, "B"],
    ["d2-d3-1", 26.3, -9.5, "B"],
    ["e3", 28.2, -15.2, "B"],
    ["c3", 5.5, -14.7, "B"],
    ["b2-a3-1", -20.2, -12.8, "B"],
    ["c3-d3-1", 11.8, -16.6, "B"],
    ["a3-c3-3", -1.4, -17.4, "B"],
    ["c3-d3-2", 18.0, -18.4, "B"],
    ["a3-c3-2", -8.3, -20.2, "B"],
    ["d3", 25.0, -20.2, "B"],
    ["a3-c3-1", -15.4, -23.1, "B"],
    ["a3", -22.4, -25.6, "B"],
    ["c1-d1-4", 22.1, 20.2, "B"],
    ["c1-d1-3", 18.4, 19.8, "B"],
    ["c1-d1-2", 15.1, 19.6, "B"],
    ["c1-d1-1", 10.4, 19.5, "B"],
    ["a1-c1-5", -0.9, 18.8, "B"],
    ["a1-c1-4", -6.7, 18.5, "B"],
    ["a1-c1-3", -12.5, 18.2, "B"],
    ["a1-c1-2", -18.3, 17.9, "B"],
    ["a1-c1-1", -24.1, 17.5, "B"]
  ];
  const TRIS = [[21,43,22],[21,19,41],[39,19,20],[22,44,17],[43,44,22],[42,21,41],[21,42,43],[19,40,41],[34,28,35],[25,26,0],[12,10,20],[10,2,20],[2,10,25],[3,25,0],[3,2,25],[2,18,20],[18,37,20],[3,18,2],[16,18,0],[18,3,0],[5,6,21],[6,5,28],[7,19,21],[6,7,21],[19,7,8],[7,23,8],[23,7,30],[30,7,28],[7,6,28],[38,39,20],[37,38,20],[38,37,13],[14,16,13],[15,19,39],[15,40,19],[23,9,8],[9,19,8],[19,9,20],[23,24,12],[24,10,12],[10,24,25],[24,26,25],[32,30,28],[34,32,28],[4,5,21],[4,22,1],[4,21,22],[28,4,1],[5,4,28],[14,36,16],[36,18,16],[18,36,37],[37,36,13],[36,14,13],[11,23,12],[11,9,23],[11,12,20],[9,11,20],[26,31,33],[24,31,26],[32,31,30],[27,23,30],[27,24,23],[29,31,24],[27,29,24],[31,29,30],[29,27,30]];
  const PAIRS = [[0,3,48.0,48.0],[1,4,48.0,48.0],[2,3,48.0,48.0],[2,10,48.0,48.0],[4,5,48.0,48.0],[5,6,48.0,48.0],[6,7,48.0,48.0],[7,8,48.0,48.0],[8,9,48.0,48.0],[9,11,48.0,48.0],[10,12,48.0,48.0],[11,12,48.0,48.0],[0,16,61.0,63.0],[0,18,48.0,48.0],[0,25,48.0,48.0],[0,26,62.0,62.0],[1,22,48.0,48.0],[1,28,51.0,48.0],[2,18,48.0,48.0],[2,20,49.0,52.0],[2,25,48.0,48.0],[3,18,48.0,48.0],[3,25,48.0,48.0],[4,21,48.0,48.0],[4,22,48.0,48.0],[4,28,48.0,48.0],[5,21,48.0,48.0],[5,28,48.0,48.0],[6,21,48.0,48.0],[6,28,48.0,48.0],[7,19,48.0,48.0],[7,21,48.0,48.0],[7,23,48.0,48.0],[7,28,48.0,48.0],[7,30,61.0,61.0],[8,19,48.0,48.0],[8,23,48.0,48.0],[9,19,48.0,48.0],[9,20,48.0,48.0],[9,23,48.0,48.0],[10,20,48.0,48.0],[10,24,48.0,48.0],[10,25,48.0,48.0],[11,20,48.0,48.0],[11,23,48.0,48.0],[12,20,48.0,48.0],[12,23,48.0,48.0],[12,24,48.0,48.0],[13,14,48.0,48.0],[13,16,55.0,56.0],[13,36,48.0,48.0],[13,37,48.0,48.0],[13,38,49.0,50.0],[14,16,48.0,48.0],[14,36,48.0,48.0],[15,19,48.0,48.0],[15,39,48.0,48.0],[15,40,48.0,48.0],[16,18,48.0,48.0],[16,36,48.0,48.0],[17,22,48.0,48.0],[17,44,48.0,48.0],[18,20,48.0,48.0],[18,36,48.0,48.0],[18,37,48.0,48.0],[19,20,48.0,48.0],[19,21,58.0,58.0],[19,39,48.0,48.0],[19,40,48.0,48.0],[19,41,48.0,48.0],[20,37,48.0,48.0],[20,38,48.0,48.0],[20,39,48.0,48.0],[21,22,48.0,48.0],[21,41,48.0,48.0],[21,42,48.0,48.0],[21,43,48.0,48.0],[22,43,48.0,48.0],[22,44,48.0,48.0],[23,24,48.0,48.0],[23,27,48.0,48.0],[23,30,48.0,48.0],[24,25,48.0,48.0],[24,26,48.0,48.0],[24,27,48.0,48.0],[24,29,48.0,48.0],[24,31,48.0,48.0],[25,26,48.0,48.0],[26,31,48.0,48.0],[26,33,48.0,48.0],[27,29,48.0,48.0],[27,30,48.0,48.0],[28,30,56.0,59.0],[28,32,48.0,48.0],[28,34,48.0,48.0],[28,35,48.0,48.0],[29,30,48.0,48.0],[29,31,48.0,48.0],[30,31,54.0,56.0],[30,32,48.0,48.0],[31,32,74.0,75.0],[31,33,48.0,48.0],[32,34,48.0,48.0],[34,35,48.0,48.0],[36,37,48.0,48.0],[37,38,48.0,48.0],[38,39,48.0,48.0],[40,41,48.0,48.0],[41,42,48.0,48.0],[42,43,48.0,48.0],[43,44,48.0,48.0]];
  const GRID = { cols: 16, w: 48, h: 66, rows: 14, first: 2 };
  // Centre du visage (entre les verres), en fraction du portrait.
  const FACE = { x: 0.515, y: 0.242 };
  const small = matchMedia('(max-width: 700px)').matches;

  const poses = POSES.map(([id, yaw, pitch, group]) => ({ id, yaw, pitch, group, tex: null }));
  const REST = poses.find(pose => pose.id === 'd2');
  const row = poses.filter(pose => pose.group === 'A').sort((a, b) => a.yaw - b.yaw);
  const range = key => [Math.min(...poses.map(p => p[key])) - 4, Math.max(...poses.map(p => p[key])) + 4];
  const YAW = range('yaw');
  const PITCH = range('pitch');
  const clamp = (value, [min, max]) => Math.max(min, Math.min(max, value));

  // ——— Dessin ———
  const canvas = document.createElement('canvas');
  canvas.width = SIZE.w;
  canvas.height = SIZE.h;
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
  // Chaque image est lue à l’endroit d’où vient le point, d’après sa distance aux deux autres poses.
  const WARP = `#version 300 es
    precision highp float; in vec2 uv; out vec4 color;
    uniform sampler2D head0, head1, head2, flux;
    uniform vec3 w, mixing; uniform vec4 tile[6]; // tile : colonne, ligne, amplitude x, amplitude y
    const vec2 CELL = vec2(${GRID.w}., ${GRID.h}.);
    vec2 move(vec4 t) {
      vec2 at = (t.xy + clamp(uv, .5 / CELL, 1. - .5 / CELL)) * CELL / vec2(textureSize(flux, 0));
      return (texture(flux, at).rg * 255. - 128.) / 127. * t.zw;
    }
    void main() {
      color = mixing.x * texture(head0, uv + w.y * move(tile[0]) + w.z * move(tile[1]))
            + mixing.y * texture(head1, uv + w.x * move(tile[2]) + w.z * move(tile[3]))
            + mixing.z * texture(head2, uv + w.x * move(tile[4]) + w.y * move(tile[5]));
    }`;
  const program = fragment => {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };
  const copy = program(COPY);
  const warp = program(WARP);
  if (!copy || !warp) return;
  const place = (p, name) => gl.getUniformLocation(p, name);
  gl.useProgram(copy);
  gl.uniform4f(place(copy, 'box'), 0, 0, 1, 1);
  gl.useProgram(warp);
  gl.uniform4f(place(warp, 'box'), ZONE.x / SIZE.w, ZONE.y / SIZE.h, ZONE.w / SIZE.w, ZONE.h / SIZE.h);
  ['head0', 'head1', 'head2', 'flux'].forEach((name, unit) => gl.uniform1i(place(warp, name), unit));
  const U = { w: place(warp, 'w'), mixing: place(warp, 'mixing'), tile: place(warp, 'tile') };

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
  let photo = null;
  const flux = texture(GRID.cols * GRID.w, GRID.rows * GRID.h);

  // ——— De la direction du regard aux trois poses à mélanger ———
  const STRETCH = 1.25; // un degré de pitch compte un peu plus qu’un degré de yaw
  const slots = new Map();
  PAIRS.forEach(([a, b, ab, ba], k) => {
    slots.set(a * 64 + b, [2 * k, ab]);
    slots.set(b * 64 + a, [2 * k + 1, ba]);
  });
  const tris = TRIS.map(ids => {
    const [a, b, c] = ids.map(i => poses[i]);
    const tiles = new Float32Array(24);
    [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]].forEach(([from, to], n) => {
      const [slot, reach] = slots.get(ids[from] * 64 + ids[to]);
      tiles.set([slot % GRID.cols, Math.floor(slot / GRID.cols), reach / ZONE.w, reach / ZONE.h], n * 4);
    });
    const det = (b.pitch - c.pitch) * (a.yaw - c.yaw) + (c.yaw - b.yaw) * (a.pitch - c.pitch);
    return { p: [a, b, c], tiles, det };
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
    gl.viewport(0, 0, SIZE.w, SIZE.h);
    gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(copy);
    gl.bindTexture(gl.TEXTURE_2D, photo);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(warp);
    spot.tri.p.forEach((pose, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, pose.tex || REST.tex);
    });
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, flux);
    gl.uniform3f(U.w, w[0] / sum, w[1] / sum, w[2] / sum);
    gl.uniform3f(U.mixing, m[0] / total, m[1] / total, m[2] / total);
    gl.uniform4fv(U.tile, spot.tri.tiles);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  // ——— Mouvement ———
  // La direction affichée suit la direction visée avec un ressort amorti : départ et arrivée en douceur,
  // sans dépassement. La raideur est en rad/s : plus grand = plus vif.
  const TRACK = 10;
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
    aim.yaw = clamp(Math.atan2(x - fx, depth) * deg, YAW);
    aim.pitch = clamp(Math.atan2(fy - y, depth) * deg, PITCH);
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
      const images = Promise.all([fetchBitmap(PHOTO), fetchBitmap(`${DIR}flux-a.webp?v=${VERSION}`)]);
      await loadGroup('A');
      const [body, paths] = await images;
      photo = await upload(body);
      await upload(paths, flux);
      // On attend la fin de l’entrée animée du portrait avant de le remplacer.
      if (portrait.getAnimations) await Promise.all(portrait.getAnimations().map(a => a.finished.catch(() => {})));
    } catch {
      return; // rien n’a chargé : la photo reste telle quelle
    }
    if (gl.isContextLost()) return;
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
      const paths = fetchBitmap(`${DIR}flux-b.webp?v=${VERSION}`);
      await loadGroup('B');
      await upload(await paths, flux, GRID.first * GRID.h);
    } catch {
      return; // la tête continue de tourner de gauche à droite
    }
    complete = true;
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
