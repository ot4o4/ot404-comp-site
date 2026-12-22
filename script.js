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
const spots = [...document.querySelectorAll('.spot')];
function showSpot(active) {
  spots.forEach(button => {
    const open = button === active;
    button.setAttribute('aria-expanded', String(open));
    button.nextElementSibling.hidden = !open;
  });
}
spots.forEach(button => button.addEventListener('click', () => {
  showSpot(button.nextElementSibling.hidden ? button : null);
}));
document.addEventListener('click', event => {
  if (!event.target.closest('#toggle')) setMenu(false);
  if (!event.target.closest('.spot, .note')) showSpot(null);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
  if (!event.target.closest('.device')) showSpot(null);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (menu.classList.contains('visible')) {
    setMenu(false);
    toggle.focus();
  }
  const open = $('.spot[aria-expanded=true]');
  if (open) {
    event.preventDefault();
    showSpot(null);
    open.focus();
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
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    deviceType.value = link.dataset.pick;
    if (!description.value.trim() || description.value === preset) {
      preset = link.dataset.issue ? link.dataset.issue + ' : ' : '';
      description.value = preset;
      description.setCustomValidity('');
    }
    showSpot(null);
  });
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
  attachments.forEach(({file,url}, index) => {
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
  share.hidden = !files.length || !navigator.share || !navigator.canShare?.({files});
  description.required = !files.length;
  description.setCustomValidity('');
  hint.textContent = error || (files.length
    ? 'Le lien WhatsApp transmet uniquement le texte. Joignez vos fichiers dans la conversation.' +
      (share.hidden ? '' : ' Vous pouvez aussi les partager séparément au 77 294 79 58.')
    : 'Les fichiers restent sur votre appareil. Vous les joindrez dans WhatsApp.');
}
function addFiles(files) {
  let error = '';
  let total = attachments.reduce((sum,item) => sum + item.file.size,0);
  for (const file of files) {
    if (!/^(image|video)\//.test(file.type)) { error = 'Choisissez une photo ou une vidéo.'; continue; }
    if (attachments.some(item => item.file.name === file.name && item.file.size === file.size)) continue;
    if (file.size > 16*1024*1024) { error = '16 Mo maximum par fichier.'; continue; }
    if (attachments.length >= 8 || total + file.size > 80*1024*1024) {
      error = 'Maximum 8 fichiers et 80 Mo au total.'; break;
    }
    attachments.push({file, url:file.type.startsWith('image/') ? URL.createObjectURL(file) : null});
    total += file.size;
  }
  renderFiles(error);
}
renderFiles();
picker.onchange = () => { addFiles(picker.files); picker.value = ''; };
form.ondragover = e => e.preventDefault();
form.ondrop = e => { e.preventDefault(); addFiles(e.dataTransfer.files); };
share.onclick = async () => {
  try { await navigator.share({files:attachments.map(item => item.file)}); }
  catch (error) { if (error.name !== 'AbortError') hint.textContent = 'Joignez vos fichiers directement dans WhatsApp.'; }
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
    target.scrollIntoView({block:'start'});
  }
  if (target?.id === 'atelier-video' && !$('#demo').open) $('#demo').showModal();
}
window.addEventListener('hashchange', revealService);
revealService();
document.querySelectorAll('.categories a').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector(link.hash).open = true;
  });
});
document.querySelectorAll('[data-dialog]').forEach(button => {
  const dialog = document.getElementById(button.dataset.dialog);
  button.addEventListener('click', () => {
    dialog.showModal();
    const video = dialog.querySelector('video');
    if (video) video.play().catch(() => {});
  });
  dialog.addEventListener('click', event => {
    if (event.target.closest('.close,a')) dialog.close();
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    dialog.querySelector('video')?.pause();
    showSpot(null);
  });
});

// Trigger only once, with no hidden state before the observer runs.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const entrances = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      entrances.unobserve(target);
      if (!target.matches(':focus-within, :target') && target.getBoundingClientRect().top > 0) {
        target.classList.add('in-view');
      }
    }
  }, {rootMargin:'0px 0px 42px'});
  document.querySelectorAll('.brands, .editorial, .gallery, .reviews, .repairs').forEach(group => {
    [...group.children].forEach((child, index) => {
      child.style.setProperty('--delay', index * 55 + 'ms');
      entrances.observe(child);
    });
  });
  document.querySelectorAll('.section h2').forEach(title => entrances.observe(title));
}
