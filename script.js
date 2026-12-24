'use strict';
const $ = selector => document.querySelector(selector);
const menu = $('#menu');
const toggle = $('#toggle');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('visible', open);
}
toggle.addEventListener('click', () => {
  setMenu(!menu.classList.contains('visible'));
  if (menu.classList.contains('visible')) menu.querySelector('a').focus();
});

document.addEventListener('click', event => {
  if (!event.target.closest('#toggle')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (menu.classList.contains('visible')) {
    setMenu(false);
    toggle.focus();
  }
});

function updateHours(now = new Date()) {
  // Dakar uses UTC year-round.
  const day = now.getUTCDay();
  const hour = now.getUTCHours();
  const start = day === 5 ? 15 : 10;
  const isOpen = hour >= start && hour < 23;
  let label = 'Ouvert jusqu’à 23 h';
  if (hour < start) label = 'Ouverture à ' + start + ' h';
  if (hour >= 23) label = 'Ouverture demain à ' + (day === 4 ? 15 : 10) + ' h';
  document.querySelectorAll('.status').forEach(node => {
    node.classList.toggle('open', isOpen);
    node.textContent = label;
  });
  const today = day === 5 ? 1 : day === 6 || day === 0 ? 2 : 0;
  document.querySelectorAll('#contact dl > div').forEach((row, index) => {
    if (index === today) row.setAttribute('aria-current', 'date');
    else row.removeAttribute('aria-current');
  });
}
updateHours();
setInterval(updateHours, 60000);

$('#map').addEventListener('toggle', function () {
  const frame = this.querySelector('iframe');
  if (this.open && !frame.hasAttribute('src')) frame.src = frame.dataset.src;
});

const form = $('#repairForm');
const deviceType = $('#type');
const description = $('#problemText');
let preset = '';

function prepareQuote(type, issue = '') {
  deviceType.value = type;
  if (!description.value.trim() || description.value === preset) {
    preset = issue ? issue + ' — ' : '';
    description.value = preset;
    description.setCustomValidity('');
  }
}
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => prepareQuote(link.dataset.pick, link.dataset.issue));
});
form.addEventListener('quote-part', event => {
  const { type, issue } = event.detail;
  prepareQuote(type, issue);
  document.getElementById('devis').scrollIntoView({block:'start'});
  description.focus({preventScroll:true});
  description.setSelectionRange(description.value.length, description.value.length);
});
deviceType.addEventListener('change', () => {
  if (description.value === preset) description.value = '';
  preset = '';
});

const picker = $('#files');
const hint = $('#hint');
const share = $('#share');
const attachments = [];
$('#upload').hidden = false;

function renderFiles(error = '') {
  const list = $('#filesView');
  list.replaceChildren();
  attachments.forEach(({ file, url }, index) => {
    const row = document.createElement('li');
    if (url) {
      const thumb = new Image();
      thumb.alt = '';
      thumb.src = url;
      row.append(thumb);
    }
    const name = document.createElement('span');
    name.textContent = file.name;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Retirer';
    remove.setAttribute('aria-label', 'Retirer ' + file.name);
    remove.onclick = () => {
      if (url) URL.revokeObjectURL(url);
      attachments.splice(index, 1);
      renderFiles();
      picker.focus();
    };
    row.append(name, remove);
    list.append(row);
  });
  const files = attachments.map(a => a.file);
  share.hidden = !files.length || !navigator.share || !navigator.canShare?.({ files });
  description.required = !files.length;
  description.setCustomValidity('');
  hint.textContent =
    error ||
    (files.length
      ? 'Le lien WhatsApp transmet uniquement le texte. Joignez vos fichiers dans la conversation.' +
        (share.hidden ? '' : ' Vous pouvez aussi les partager séparément au 77 294 79 58.')
      : 'Les fichiers restent sur votre appareil. Vous les joindrez dans WhatsApp.');
}

function addFiles(files) {
  let error = '';
  let total = attachments.reduce((sum, item) => sum + item.file.size, 0);
  for (const file of files) {
    if (!/^(image|video)\//.test(file.type)) {
      error = 'Choisissez une photo ou une vidéo.';
      continue;
    }
    if (attachments.some(item => item.file.name === file.name && item.file.size === file.size)) continue;
    if (file.size > 16 * 1024 * 1024) {
      error = '16 Mo maximum par fichier.';
      continue;
    }
    if (attachments.length >= 8 || total + file.size > 80 * 1024 * 1024) {
      error = 'Maximum 8 fichiers et 80 Mo au total.';
      break;
    }
    attachments.push({ file, url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null });
    total += file.size;
  }
  renderFiles(error);
}

renderFiles();
picker.onchange = () => {
  addFiles(picker.files);
  picker.value = '';
};
form.ondragover = e => e.preventDefault();
form.ondrop = e => {
  e.preventDefault();
  addFiles(e.dataTransfer.files);
};
share.onclick = async () => {
  try {
    await navigator.share({ files: attachments.map(item => item.file) });
  } catch (error) {
    if (error.name !== 'AbortError') hint.textContent = 'Joignez vos fichiers directement dans WhatsApp.';
  }
};
description.oninput = () => description.setCustomValidity('');

function message() {
  const body = description.value.trim();
  const model = $('#model').value.trim();
  const lines = ['Bonjour OT404 COMP.,', $('#priority').value + ' · ' + deviceType.selectedOptions[0].textContent];
  if (model) lines.push('Modèle : ' + model);
  if (body) lines.push(body);
  if (attachments.length) lines.push('J’ai ' + attachments.length + ' fichier(s) à joindre.');
  return lines.join('\n');
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if ((!description.value.trim() || description.value.trim() === preset.trim()) && !attachments.length) {
    description.setCustomValidity('Décrivez le problème ou ajoutez une photo.');
    description.reportValidity();
    return;
  }
  const url = new URL(form.action);
  url.searchParams.set('text', message());
  window.location.assign(url.href);
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

function revealService() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('.repairs details')) {
    target.open = true;
    target.scrollIntoView({ block: 'start' });
  }
}
window.addEventListener('hashchange', revealService);
revealService();

document.querySelectorAll('[data-dialog]').forEach(button => {
  const dialog = document.getElementById(button.dataset.dialog);
  if (!dialog) return;
  button.addEventListener('click', () => {
    dialog.showModal();
  });
  dialog.addEventListener('click', event => {
    if (event.target.closest('.close,a')) dialog.close();
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    ) {
      dialog.close();
    }
  });
});

// La vidéo de l’atelier joue sans le son tant qu’elle est à l’écran, sauf si le visiteur la met en pause.
const film = $('#atelier-video');
if (
  film &&
  'IntersectionObserver' in window &&
  !navigator.connection?.saveData &&
  matchMedia('(prefers-reduced-motion: no-preference)').matches
) {
  let onScreen = false;
  let stopped = false;
  film.muted = true;
  film.addEventListener('pause', () => {
    if (onScreen) stopped = true;
  });
  film.addEventListener('play', () => {
    stopped = false;
  });
  new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
      if (!onScreen) film.pause();
      else if (!stopped) film.play().catch(() => {});
    },
    { threshold: 0.3 }
  ).observe(film);
}

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  // Un bloc attend masqué sous l’écran, puis apparaît quand on l’atteint ou le dépasse.
  const entrances = new IntersectionObserver(
    entries => {
      let order = 0;
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        const passed = boundingClientRect.bottom < 0;
        if (!isIntersecting && !passed) continue;
        entrances.unobserve(target);
        target.classList.remove('waiting');
        if (passed) continue;
        target.style.setProperty('--delay', Math.min(order++, 6) * 75 + 'ms');
        target.classList.add('in-view');
      }
    },
    { rootMargin: '0px 0px -7%' }
  );
  // Le titre de l’atelier s’allume mot à mot, au rythme du défilement.
  const litTitle = $('#expertise h2');
  if (CSS.supports('animation-timeline: view()')) {
    const words = litTitle.textContent.trim().split(/\s+/);
    litTitle.replaceChildren(
      ...words.flatMap((word, index) => {
        const span = document.createElement('span');
        span.textContent = word;
        span.style.setProperty('--i', index);
        return index ? [' ', span] : [span];
      })
    );
    litTitle.classList.add('lit');
  }
  const blocks = [
    ...document.querySelectorAll(
      '.section h2:not(.lit), .section-head p, .steps, .editorial p, .gallery > *, .at-devices, .at-side,' +
        '.list > details, .project-row, .reviews > *, #repairForm, #contact dl > div, #contact .actions, footer .row > *'
    )
  ];
  // Toutes les mesures d’abord, les changements ensuite : la page n’est calculée qu’une fois.
  const below = blocks.map(block => block.getBoundingClientRect().top >= innerHeight);
  blocks.forEach((block, index) => {
    if (!below[index]) return;
    block.classList.add('waiting');
    entrances.observe(block);
  });
  // Le clavier ne doit jamais atteindre un bloc encore masqué.
  document.addEventListener('focusin', event => {
    event.target.closest('.waiting')?.classList.remove('waiting');
  });

  const hero = $('.hero');
  // Quelques étincelles de soudure montent derrière le portrait.
  const sparks = document.createElement('div');
  sparks.className = 'sparks';
  sparks.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < (innerWidth > 700 ? 16 : 8); index++) {
    const spark = document.createElement('i');
    const near = Math.random();
    spark.style.cssText =
      `left:${(34 + Math.random() * 64).toFixed(1)}%;--size:${(3 + near * 4).toFixed(1)}px;` +
      `--drift:${(Math.random() * 120 - 60).toFixed(0)}px;--time:${(9 - near * 4).toFixed(1)}s;--start:${(-Math.random() * 9).toFixed(1)}s`;
    sparks.append(spark);
  }
  $('.frame').prepend(sparks);
  new IntersectionObserver(([entry]) => hero.classList.toggle('resting', !entry.isIntersecting)).observe(hero);

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    // Le portrait et sa lueur glissent avec un ressort amorti, sans relancer une transition à chaque geste.
    const stage = hero.querySelector('.frame');
    const goal = { x: 0, y: 0 }, spot = { x: 0, y: 0 }, pace = { x: 0, y: 0 };
    let frame = 0, before = 0;
    const slide = time => {
      const dt = before ? Math.min(0.05, (time - before) / 1000) : 1 / 120;
      before = time;
      const decay = Math.exp(-6 * dt);
      let moving = false;
      for (const k of ['x', 'y']) {
        const gap = spot[k] - goal[k], drive = pace[k] + 6 * gap;
        spot[k] = goal[k] + (gap + drive * dt) * decay;
        pace[k] = (pace[k] - 6 * drive * dt) * decay;
        if (Math.abs(spot[k] - goal[k]) > 0.0005 || Math.abs(pace[k]) > 0.002) moving = true;
        stage.style.setProperty(`--lean-${k}`, spot[k].toFixed(4));
      }
      frame = moving ? requestAnimationFrame(slide) : 0;
      if (!moving) before = 0;
    };
    const lean = (x, y) => {
      goal.x = x;
      goal.y = y;
      if (!frame) frame = requestAnimationFrame(slide);
    };
    hero.addEventListener('pointermove', event => {
      const box = hero.getBoundingClientRect();
      lean((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5);
    });
    hero.addEventListener('pointerleave', () => lean(0, 0));
  }
}

// Le fond du mode 3D actif glisse d’un bouton à l’autre.
const modes = $('.mode-switch');
if (modes && 'ResizeObserver' in window) {
  const follow = () => {
    const active = modes.querySelector('.active');
    if (!active || !active.offsetWidth) return;
    modes.style.setProperty('--x', active.offsetLeft + 'px');
    modes.style.setProperty('--w', active.offsetWidth + 'px');
    // Réécrire une classe déjà présente relancerait l’observateur sans fin.
    if (!modes.classList.contains('slides')) modes.classList.add('slides');
  };
  new MutationObserver(follow).observe(modes, { subtree: true, attributeFilter: ['class'] });
  new ResizeObserver(follow).observe(modes);
}

// Sur téléphone, WhatsApp reste à portée de pouce entre l’accueil et le formulaire.
const quickChat = $('.quick-chat');
if (quickChat && 'IntersectionObserver' in window) {
  const covered = new Set();
  const watch = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) covered.add(target);
      else covered.delete(target);
    }
    quickChat.classList.toggle('shown', !covered.size);
  });
  document.querySelectorAll('.cover, #explorer, #devis, #contact, footer').forEach(zone => watch.observe(zone));
}

// Les logos des projets s’animent l’un après l’autre tant qu’ils sont à l’écran, et au survol.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const logos = [...document.querySelectorAll('.proj-logo')];
  const seen = new Set();
  let last = -1;
  let timer = 0;
  const play = logo => {
    logo.classList.remove('play');
    void logo.offsetWidth;
    logo.classList.add('play');
  };
  const next = () => {
    if (!seen.size) return void (timer = 0);
    do last = (last + 1) % logos.length; while (!seen.has(logos[last]));
    if (!document.hidden) play(logos[last]);
    timer = setTimeout(next, 2600);
  };
  const watch = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) seen.add(target);
      else seen.delete(target);
    }
    if (seen.size && !timer) timer = setTimeout(next, 500);
  }, { threshold: 0.8 });
  for (const logo of logos) {
    watch.observe(logo);
    logo.closest('.project-row').addEventListener('pointerenter', event => event.pointerType === 'mouse' && play(logo));
  }
}
