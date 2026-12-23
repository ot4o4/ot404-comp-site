// Le portrait de l’accueil se tourne vers le visiteur à l’ouverture de la page, puis suit la souris,
// ou le doigt sur téléphone.
// Les têtes viennent de Nano Banana 3, à partir de la photo d’origine ; des images intermédiaires calculées
// (FILM) comblent les écarts entre deux poses pour un mouvement continu. Le buste reste celui de la photo.
// Les vignettes sont redessinées sur un canvas posé exactement à la place du portrait.
(() => {
  'use strict';
  const portrait = document.querySelector('.hero .portrait');
  const calm = !matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const saving = navigator.connection && navigator.connection.saveData;
  if (!portrait || calm || saving || !window.HTMLCanvasElement) return;

  const VERSION = 27;
  const DIR = 'assets/regard/';
  // ZONE : partie redessinée, en pixels de portrait.webp (1200 × 1600).
  // POSES : [nom, yaw, pitch, groupe] ; yaw > 0 vers la droite de l’écran, pitch > 0 vers le haut (degrés).
  // Groupe A : rangée du milieu, chargée d’abord (sert à l’ouverture) ; B : le reste, chargé après l’ouverture ;
  // C : intermédiaires du haut, sur ordinateur seulement (sur téléphone, le doigt passe rarement au-dessus du visage).
  // <poses> (bloc réécrit par pipeline/export.py)
  const ZONE = { x: 327, y: 112, w: 480, h: 664 };
  const POSES = [
    ["e2", 34.6, 0.1, "A"],
    ["a2", -27.2, 0.0, "A"],
    ["d2", 26.4, -0.0, "A"],
    ["d2-e2-1", 30.5, 0.0, "A"],
    ["a2-b2-1", -22.1, -0.1, "A"],
    ["b2", -17.0, -0.3, "A"],
    ["b2-c2-1", -11.1, -0.3, "A"],
    ["b2-c2-2", -5.3, -0.3, "A"],
    ["b2-c2-3", 0.5, -0.3, "A"],
    ["c2", 6.4, -0.3, "A"],
    ["x2-d2-1", 20.1, -1.0, "A"],
    ["c2-x2-1", 10.1, -1.1, "A"],
    ["x2", 13.8, -1.9, "A"],
    ["e1", 31.0, 31.3, "B"],
    ["d1", 31.2, 21.9, "B"],
    ["c1", 2.2, 19.7, "B"],
    ["e1-e2-1", 32.8, 15.7, "B"],
    ["a1", -34.9, 14.4, "B"],
    ["d1-d2-1", 28.8, 10.9, "B"],
    ["c1-c2-1", 4.3, 9.7, "B"],
    ["c1-d1-2-x2-1", 13.8, 9.4, "B"],
    ["a1-c1-3-b2-1", -16.7, 8.4, "B"],
    ["a1-a2-1", -31.1, 7.2, "B"],
    ["c2-c3-1", 6.1, -6.7, "B"],
    ["x2-c3-d3-2-1", 14.3, -9.7, "B"],
    ["d2-d3-1", 22.7, -9.9, "B"],
    ["e3", 22.0, -12.6, "B"],
    ["c3", 5.9, -13.0, "B"],
    ["b2-a3-1", -17.7, -13.2, "B"],
    ["c3-d3-1", 10.3, -15.3, "B"],
    ["a3-c3-3", -0.2, -16.3, "B"],
    ["c3-d3-2", 14.7, -17.6, "B"],
    ["a3-c3-2", -6.2, -19.6, "B"],
    ["d3", 19.1, -19.8, "B"],
    ["a3-c3-1", -12.3, -22.9, "B"],
    ["a3", -18.4, -26.2, "B"],
    ["c1-d1-4", 25.4, 21.4, "C"],
    ["c1-d1-3", 19.6, 21.0, "C"],
    ["c1-d1-2", 13.8, 20.6, "C"],
    ["c1-d1-1", 8.0, 20.2, "C"],
    ["a1-c1-5", -4.0, 18.9, "C"],
    ["a1-c1-4", -10.2, 18.0, "C"],
    ["a1-c1-3", -16.4, 17.1, "C"],
    ["a1-c1-2", -22.6, 16.2, "C"],
    ["a1-c1-1", -28.7, 15.3, "C"]
  ];
  // </poses>
  // Centre du visage (entre les verres), en fraction du portrait.
  const FACE = { x: 0.515, y: 0.242 };
  const small = matchMedia('(max-width: 700px)').matches;

  const poses = POSES.map(([id, yaw, pitch, group]) => ({ id, yaw, pitch, group, img: null, ready: id === 'd2' }));
  const REST = poses.find(pose => pose.id === 'd2');
  const range = key => [Math.min(...poses.map(p => p[key])) - 4, Math.max(...poses.map(p => p[key])) + 4];
  const YAW = range('yaw');
  const PITCH = range('pitch');
  const clamp = (value, [min, max]) => Math.max(min, Math.min(max, value));

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  canvas.className = 'portrait regard';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.animation = 'none';
  const ctx = canvas.getContext('2d');

  const load = pose =>
    new Promise(resolve => {
      if (pose.ready) return resolve(true);
      const img = new Image();
      img.decoding = 'async';
      img.onload = () =>
        (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => {
          pose.img = img;
          pose.ready = true;
          resolve(true);
        });
      img.onerror = () => resolve(false);
      img.src = `${DIR}${pose.id}${small ? '-m' : ''}.webp?v=${VERSION}`;
    });
  const loadGroup = group => Promise.all(poses.filter(pose => pose.group === group).map(load));

  const draw = (pose, alpha) => {
    ctx.globalAlpha = alpha;
    if (pose.img) ctx.drawImage(pose.img, ZONE.x, ZONE.y, ZONE.w, ZONE.h);
    else ctx.drawImage(portrait, ZONE.x, ZONE.y, ZONE.w, ZONE.h, ZONE.x, ZONE.y, ZONE.w, ZONE.h);
  };
  // L’image affichée est un mélange de quelques vignettes voisines dont les poids font 1 ; en mode
  // « lighter », la somme pondérée est exacte. La vignette visée gagne du poids à chaque image, les
  // autres s’effacent : jamais de saut, même si la cible change au milieu d’un fondu.
  let layers = [{ pose: null, w: 1 }];
  const paint = () => {
    ctx.clearRect(ZONE.x, ZONE.y, ZONE.w, ZONE.h);
    if (layers.length === 1) {
      draw(layers[0].pose, 1);
    } else {
      ctx.globalCompositeOperation = 'lighter';
      for (const layer of layers) draw(layer.pose, layer.w);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
  };
  const blend = (target, dt, fade) => {
    let top = layers.find(layer => layer.pose === target);
    if (!top) layers.push((top = { pose: target, w: 0 }));
    const k = Math.min(1, (dt * 1000) / fade);
    for (const layer of layers) layer.w = layer === top ? layer.w + (1 - layer.w) * k : layer.w * (1 - k);
    layers = layers.filter(layer => layer === top || layer.w > 0.015);
    // Au plus trois vignettes à la fois : au-delà, le mélange ne se voit plus et coûte du temps de dessin.
    if (layers.length > 3) layers = [top, ...layers.filter(layer => layer !== top).sort((a, b) => b.w - a.w).slice(0, 2)];
    const sum = layers.reduce((total, layer) => total + layer.w, 0);
    for (const layer of layers) layer.w /= sum;
    if (top.w > 0.985) layers = [{ pose: target, w: 1 }];
  };

  // La direction affichée suit la direction visée avec un ressort amorti : départ et arrivée en douceur,
  // sans dépassement. La raideur est en rad/s : plus grand = plus vif.
  const TRACK = 11;
  const at = { yaw: REST.yaw, pitch: REST.pitch };
  const speed = { yaw: 0, pitch: 0 };
  const aim = { yaw: REST.yaw, pitch: REST.pitch };
  let omega = TRACK;
  let fade = 120;
  let shown = REST, last = 0, raf = 0, ready = false, onScreen = true, restTimer = 0;
  layers[0].pose = REST;

  // Ouverture : un regard vers le titre, puis vers le visiteur, puis retour à la pose de la photo.
  // [instant (ms), yaw, pitch, raideur] ; null = pose de repos.
  const OPENING = [[0, -26, 0, 6.5], [1150, 5, 0, 6.5], [2600, null, null, 7]];
  const OPENING_END = 3300;
  // Un geste pendant les premiers instants de l’ouverture est gardé et pris en compte ensuite.
  const GRACE = 1500;
  let opening = null, pending = null;

  const score = pose => (pose.yaw - at.yaw) ** 2 + 1.6 * (pose.pitch - at.pitch) ** 2;
  const nearest = () => {
    // Légère préférence pour l’image affichée : pas de va-et-vient à la frontière entre deux images.
    let best = shown, bestScore = score(shown) - 2;
    for (const pose of poses) {
      if (!pose.ready) continue;
      const s = score(pose);
      if (s < bestScore) (best = pose), (bestScore = s);
    }
    return best;
  };

  const tick = time => {
    raf = 0;
    const dt = Math.min(0.05, (time - (last || time)) / 1000);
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
    for (let left = dt; left > 1e-6; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      for (const k of ['yaw', 'pitch']) {
        speed[k] += (omega * omega * (aim[k] - at[k]) - 2 * omega * speed[k]) * h;
        at[k] += speed[k] * h;
      }
    }
    const next = nearest();
    if (next !== shown) {
      // Mouvement rapide : fondu très court entre deux images proches (l’œil voit un mouvement continu) ;
      // mouvement lent : fondu plus long pour adoucir le passage.
      const v = Math.abs(speed.yaw) + Math.abs(speed.pitch);
      fade = v > 40 ? 35 : v > 15 ? 70 : 120;
      shown = next;
    }
    blend(shown, dt, fade);
    paint();
    const still =
      Math.abs(aim.yaw - at.yaw) + Math.abs(aim.pitch - at.pitch) < 0.2 &&
      Math.abs(speed.yaw) + Math.abs(speed.pitch) < 0.5;
    if (opening !== null || !still || layers.length > 1) raf = requestAnimationFrame(tick);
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

  const start = async () => {
    const loaded = await loadGroup('A');
    if (!loaded.some(Boolean)) return; // rien n’a chargé : la photo reste telle quelle
    try {
      if (portrait.decode) await portrait.decode();
      // On attend la fin de l’entrée animée du portrait avant de le remplacer.
      if (portrait.getAnimations) await Promise.all(portrait.getAnimations().map(a => a.finished.catch(() => {})));
    } catch {
      return;
    }
    ctx.drawImage(portrait, 0, 0);
    portrait.after(canvas);
    portrait.style.visibility = 'hidden';
    ready = true;
    // Pas d’ouverture si l’accueil n’est plus à l’écran ou si les images sont arrivées trop tard.
    if (onScreen && !document.hidden && performance.now() < 10000) {
      opening = performance.now();
      wake();
      // Le reste se charge après l’ouverture : aucun décodage d’image ne vient la ralentir.
      await new Promise(resolve => setTimeout(resolve, OPENING_END));
    }
    await loadGroup('B');
    if (!small) await loadGroup('C');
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
