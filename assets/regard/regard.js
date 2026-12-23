// Le portrait de l’accueil suit la souris, ou le doigt sur téléphone.
// Chaque direction est une vignette de la tête (générée avec Nano Banana 3 à partir de la photo
// d’origine) ; le buste reste celui de la photo. Les vignettes sont redessinées sur un canvas
// posé exactement à la place du portrait, avec un court fondu d’une direction à l’autre.
(() => {
  'use strict';
  const portrait = document.querySelector('.hero .portrait');
  const calm = !matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const saving = navigator.connection && navigator.connection.saveData;
  if (!portrait || calm || saving || !window.HTMLCanvasElement) return;

  const VERSION = 26;
  const DIR = 'assets/regard/';
  // Zone redessinée, en pixels de portrait.webp (1200 × 1600).
  const ZONE = { x: 295, y: 112, w: 664, h: 664 };
  // Centre du visage (entre les verres), en fraction du portrait.
  const FACE = { x: 0.515, y: 0.242 };
  // Directions : yaw > 0 vers la droite de l’écran, pitch > 0 vers le haut (en degrés).
  // « d2 » est la photo d’origine, servie par le portrait lui-même.
  const POSES = [
    ['a1', -27, 20], ['c1', 5, 20], ['d1', 26, 20], ['e1', 36, 20],
    ['a2', -27, 0], ['b2', -16, 0], ['c2', 5, 0], ['x2', 13, 0], ['d2', 26, 0], ['e2', 36, 0],
    ['a3', -27, -16], ['c3', 5, -16], ['d3', 26, -16], ['e3', 36, -16]
  ].map(([id, yaw, pitch]) => ({ id, yaw, pitch, img: null }));
  const REST = POSES.find(pose => pose.id === 'd2');
  const small = matchMedia('(max-width: 700px)').matches;

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  canvas.className = 'portrait regard';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.animation = 'none';
  canvas.style.visibility = 'hidden';
  const ctx = canvas.getContext('2d');

  const load = pose =>
    new Promise((resolve, reject) => {
      if (pose === REST) return resolve();
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => {
        pose.img = img;
        resolve();
      });
      img.onerror = reject;
      img.src = `${DIR}${pose.id}${small ? '-m' : ''}.webp?v=${VERSION}`;
    });

  const draw = (pose, alpha) => {
    ctx.globalAlpha = alpha;
    if (pose.img) ctx.drawImage(pose.img, ZONE.x, ZONE.y, ZONE.w, ZONE.h);
    else ctx.drawImage(portrait, ZONE.x, ZONE.y, ZONE.w, ZONE.h, ZONE.x, ZONE.y, ZONE.w, ZONE.h);
  };
  // Fondu exact entre deux vignettes : en mode « lighter », (1 - t)·A + t·B.
  const paint = (from, to, t) => {
    ctx.clearRect(ZONE.x, ZONE.y, ZONE.w, ZONE.h);
    if (t >= 1 || from === to) return draw(to, 1), (ctx.globalAlpha = 1);
    ctx.globalCompositeOperation = 'lighter';
    draw(from, 1 - t);
    draw(to, t);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  };

  const aim = { yaw: REST.yaw, pitch: REST.pitch };
  const now = { yaw: REST.yaw, pitch: REST.pitch };
  let shown = REST, previous = REST, fadeStart = 0, last = 0, raf = 0, ready = false, onScreen = true, restTimer = 0;
  const FADE = 110;

  const nearest = () => {
    let best = REST, score = Infinity;
    for (const pose of POSES) {
      const d = (pose.yaw - now.yaw) ** 2 + 1.6 * (pose.pitch - now.pitch) ** 2;
      if (d < score) (score = d), (best = pose);
    }
    return best;
  };

  const tick = time => {
    raf = 0;
    const dt = Math.min(64, time - (last || time));
    last = time;
    const k = 1 - Math.exp(-dt / 110);
    now.yaw += (aim.yaw - now.yaw) * k;
    now.pitch += (aim.pitch - now.pitch) * k;
    const next = nearest();
    if (next !== shown) {
      previous = shown;
      shown = next;
      fadeStart = time;
    }
    const t = Math.min(1, (time - fadeStart) / FADE);
    paint(previous, shown, t);
    const settled = Math.abs(aim.yaw - now.yaw) < 0.3 && Math.abs(aim.pitch - now.pitch) < 0.3 && t >= 1;
    if (!settled) raf = requestAnimationFrame(tick);
    else last = 0;
  };
  const wake = () => {
    if (ready && !raf) raf = requestAnimationFrame(tick);
  };

  // Le regard vise le point indiqué, comme si l’écran était une fenêtre devant le visage.
  const lookAt = (x, y) => {
    if (!ready || !onScreen) return;
    clearTimeout(restTimer);
    const box = canvas.getBoundingClientRect();
    const fx = box.left + box.width * FACE.x;
    const fy = box.top + box.height * FACE.y;
    const depth = Math.max(innerWidth, innerHeight) * 0.45;
    const deg = 180 / Math.PI;
    aim.yaw = Math.max(-40, Math.min(38, Math.atan2(x - fx, depth) * deg));
    aim.pitch = Math.max(-22, Math.min(22, Math.atan2(fy - y, depth) * deg));
    wake();
  };
  const rest = delay => {
    clearTimeout(restTimer);
    restTimer = setTimeout(() => {
      aim.yaw = REST.yaw;
      aim.pitch = REST.pitch;
      wake();
    }, delay);
  };

  const start = async () => {
    try {
      await Promise.all(POSES.map(load));
      if (portrait.decode) await portrait.decode();
      // On attend la fin de l’entrée animée du portrait avant de le remplacer.
      if (portrait.getAnimations) await Promise.all(portrait.getAnimations().map(a => a.finished.catch(() => {})));
    } catch {
      return;
    }
    ctx.drawImage(portrait, 0, 0);
    portrait.after(canvas);
    canvas.style.visibility = '';
    portrait.style.visibility = 'hidden';
    ready = true;
  };

  addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch') lookAt(event.clientX, event.clientY);
  }, { passive: true });
  document.addEventListener('mouseout', event => {
    if (!event.relatedTarget) rest(700);
  });
  const touch = event => {
    const point = event.touches[0];
    if (point) lookAt(point.clientX, point.clientY);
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

  const begin = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 600));
  if (document.readyState === 'complete') begin();
  else addEventListener('load', begin, { once: true });
})();
