// Le portrait de l’accueil suit la souris, ou le doigt sur téléphone.
// Une seule image du visage est posée sur un relief (relief.webp) : quand la tête tourne, les points proches
// (nez, lunettes) bougent plus que les points éloignés (tempes, oreilles). Rien n’est mélangé entre deux
// photos : les lunettes et les traits restent donc identiques pendant tout le mouvement.
(() => {
  'use strict';
  const portrait = document.querySelector('.hero .portrait');
  const calm = !matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const saving = navigator.connection && navigator.connection.saveData;
  if (!portrait || calm || saving || !window.createImageBitmap) return;

  // ZONE : partie qui bouge, en pixels d’un portrait de 1200 × 1600. DEPTH : course maximale codée dans le relief,
  // en pixels pour 20 degrés (rouge : gauche-droite, vert : haut-bas).
  const SIZE = { w: 1200, h: 1600 };
  const ZONE = { x: 327, y: 112, w: 480, h: 664 };
  const DEPTH = 80;
  const GRID = { x: 96, y: 132 };
  // Angles atteints au plus loin (degrés) : au-delà, on verrait l’étirement des bords du visage.
  const REACH = { yaw: 17, pitch: 11 };
  // Centre du visage (entre les verres), en fraction du portrait.
  const FACE = { x: 0.48, y: 0.235 };

  // ——— Dessin ———
  const canvas = document.createElement('canvas');
  canvas.className = 'portrait regard';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.animation = 'none';
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: true, stencil: false });
  if (!gl) return;
  const VERTEX = `#version 300 es
    layout(location = 0) in vec2 at; out vec2 uv;
    uniform sampler2D relief; uniform vec2 turn;
    const vec4 ZONE = vec4(${ZONE.x}., ${ZONE.y}., ${ZONE.w}., ${ZONE.h}.);
    const vec2 SIZE = vec2(${SIZE.w}., ${SIZE.h}.);
    void main() {
      // Un sommet hors de [0, 1] appartient au cadre fixe autour de la zone.
      vec2 p = ZONE.xy + clamp(at, 0., 1.) * ZONE.zw;
      p = mix(p, vec2(0.), vec2(lessThan(at, vec2(0.))));
      p = mix(p, SIZE, vec2(greaterThan(at, vec2(1.))));
      vec2 depth = texture(relief, clamp(at, 0., 1.)).rg * ${DEPTH}.;
      uv = p / SIZE;
      p += turn * depth;
      gl_Position = vec4(p.x / SIZE.x * 2. - 1., 1. - p.y / SIZE.y * 2., -depth.x / ${DEPTH}. * .9, 1.);
    }`;
  const FRAGMENT = `#version 300 es
    precision highp float; in vec2 uv; out vec4 color; uniform sampler2D photo;
    void main() { color = texture(photo, uv); if (color.a < .004) discard; }`;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.uniform1i(gl.getUniformLocation(program, 'photo'), 0);
  gl.uniform1i(gl.getUniformLocation(program, 'relief'), 1);
  const turn = gl.getUniformLocation(program, 'turn');

  // Maillage : GRID.x × GRID.y cases sur la zone, plus une bande fixe tout autour.
  const steps = n => [-1, ...Array.from({ length: n + 1 }, (_, i) => i / n), 2];
  const xs = steps(GRID.x), ys = steps(GRID.y);
  const points = new Float32Array(xs.length * ys.length * 2);
  ys.forEach((y, j) => xs.forEach((x, i) => points.set([x, y], (j * xs.length + i) * 2)));
  const cells = [];
  for (let j = 0; j < ys.length - 1; j++) {
    for (let i = 0; i < xs.length - 1; i++) {
      const a = j * xs.length + i, b = a + xs.length;
      cells.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(cells), gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  const texture = async (url, unit, mipmaps) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(url);
    const bitmap = await createImageBitmap(await response.blob(), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' });
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
    const { width, height } = bitmap;
    bitmap.close();
    return { width, height };
  };

  // ——— Mouvement ———
  // L’angle affiché suit l’angle visé avec un ressort amorti : départ et arrivée en douceur, sans dépassement.
  // La raideur est en rad/s : plus grand = plus vif.
  const TRACK = 9;
  const at = { yaw: 0, pitch: 0 }, speed = { yaw: 0, pitch: 0 }, aim = { yaw: 0, pitch: 0 };
  let omega = TRACK;
  let last = 0, raf = 0, ready = false, onScreen = true, restTimer = 0, greeting = 0;

  const paint = () => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(turn, at.yaw / 20, -at.pitch / 20);
    gl.drawElements(gl.TRIANGLES, cells.length, gl.UNSIGNED_SHORT, 0);
  };
  const tick = time => {
    raf = 0;
    const dt = last ? Math.min(0.05, (time - last) / 1000) : 1 / 120;
    last = time;
    // Solution exacte du ressort critique : même trajet à 60, 90 ou 120 images par seconde.
    const decay = Math.exp(-omega * dt);
    let still = true;
    for (const k of ['yaw', 'pitch']) {
      const gap = at[k] - aim[k], drive = speed[k] + omega * gap;
      at[k] = aim[k] + (gap + drive * dt) * decay;
      speed[k] = (speed[k] - omega * drive * dt) * decay;
      if (Math.abs(aim[k] - at[k]) > 0.01 || Math.abs(speed[k]) > 0.05) still = false;
    }
    paint();
    if (still) last = 0;
    else raf = requestAnimationFrame(tick);
  };
  const turnTo = (yaw, pitch, stiffness) => {
    aim.yaw = yaw;
    aim.pitch = pitch;
    omega = stiffness;
    if (ready && !raf) raf = requestAnimationFrame(tick);
  };

  // Le regard vise le point indiqué ; l’angle s’arrondit en approchant de sa limite, sans butée visible.
  const follow = (x, y) => {
    if (!ready || !onScreen) return;
    clearTimeout(restTimer);
    clearTimeout(greeting);
    const box = canvas.getBoundingClientRect();
    const reach = Math.max(innerWidth, innerHeight) * 0.42;
    turnTo(
      REACH.yaw * Math.tanh((x - box.left - box.width * FACE.x) / reach),
      REACH.pitch * Math.tanh((box.top + box.height * FACE.y - y) / reach * 1.2),
      TRACK
    );
  };
  const rest = delay => {
    clearTimeout(restTimer);
    restTimer = setTimeout(() => turnTo(0, 0, 5), delay);
  };

  canvas.addEventListener('webglcontextlost', () => {
    // Carte graphique indisponible en cours de route : on revient à la photo.
    ready = false;
    cancelAnimationFrame(raf);
    portrait.style.visibility = '';
    canvas.remove();
  });

  const start = async () => {
    try {
      const [photo] = await Promise.all([
        texture(portrait.currentSrc || portrait.src, 0, true),
        texture('assets/regard/relief.webp?v=29', 1, false)
      ]);
      canvas.width = photo.width;
      canvas.height = photo.height;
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
    // Ouverture : un regard vers le titre, puis retour vers le visiteur. Le premier geste prend la main.
    if (onScreen && !document.hidden && performance.now() < 10000) {
      turnTo(-13, -2, 5);
      greeting = setTimeout(() => turnTo(0, 0, 5), 1200);
    }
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
