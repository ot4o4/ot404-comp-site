// Explorateur 3D : la scène vient de js/stage.js (three.js), les textes de pieces.js.
import {devices} from './pieces.js?v=54'
import {cartes} from './puces.js?v=54'

cartes(devices)

const root = document.getElementById('explorer')
const $ = q => root.querySelector(q)
const host = $('.at-stage'), side = $('.at-side'), list = $('.at-list'), panel = $('.at-panel'), still = $('.at-still')
const slider = $('#at-open'), play = $('[data-act="play"]'), xray = $('[data-act="xray"]'), tag = $('.at-tag'), status = $('.at-status')
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches, wide = matchMedia('(min-width:901px)')
let key = 'phone', current = -1, stage, loading, target = 1, busy = 0, timer

const el = (name,props = {},...kids) => { const e = Object.assign(document.createElement(name),props); e.append(...kids); return e }
const data = () => devices[key]
// Retour de la carte mère vers l’appareil entier.
const retour = el('button',{type:'button',className:'at-return',hidden:true})
side.prepend(retour)
retour.addEventListener('click',() => show(data().parent))
function refermer() { clearTimeout(timer); if (current >= 0) select(-1); stage?.reset(); open(0,2600) }

function texts() {
  const d = data()
  $('.at-line').textContent = d.line
  $('.at-credit').textContent = `Modèle dessiné par OT404 d’après ${d.source}. Les petits composants sont simplifiés.`
  root.querySelectorAll('[data-device]').forEach(b => b.setAttribute('aria-pressed',b.dataset.device === (d.parent || key)))
  retour.hidden = !d.parent; if (d.parent) retour.textContent = `Revenir à l’appareil : ${devices[d.parent].label}`
  list.replaceChildren(...d.parts.map((p,i) => {
    const b = el('button',{type:'button',textContent:p.name})
    b.addEventListener('click',() => select(i,true))
    b.addEventListener('pointerenter',e => e.pointerType === 'mouse' && stage?.hover(i))
    b.addEventListener('pointerleave',() => stage?.hover(-1))
    b.addEventListener('focus',() => b.matches(':focus-visible') && stage?.hover(i))
    b.addEventListener('blur',() => stage?.hover(-1))
    return el('li',{},b)
  }))
}
function room() {
  // La scène laisse la place au texte, à droite, sur grand écran.
  const w = host.clientWidth, free = wide.matches ? (w-side.offsetLeft)/w : 0
  stage?.layout({shift:free*.5*.92,lift:wide.matches ? -.05 : 0,fill:wide.matches ? .71 : .9})
}
function select(i,focus) {
  const before = current
  current = i
  const p = data().parts[i]
  root.classList.toggle('is-focus',!!p)
  list.hidden = !!p; panel.hidden = !p
  tag.hidden = true
  if (p) {
    if (target < .99) open(1,1200)
    const items = a => el('ul',{},...a.map(t => el('li',{textContent:t})))
    const title = el('h3',{textContent:p.name,tabIndex:-1})
    const step = (d,label) => { const b = el('button',{type:'button',className:'at-text',textContent:label}); b.addEventListener('click',() => select((current+d+data().parts.length)%data().parts.length,true)); return b }
    const back = el('button',{type:'button',className:'at-text',textContent:'Toutes les pièces'}), close = el('button',{type:'button',className:'at-text',textContent:'Refermer'}), ask = el('button',{type:'button',className:'at-ask',textContent:'Décrire ma panne'})
    back.addEventListener('click',() => select(-1,true))
    close.addEventListener('click',refermer)
    const board = p.carte ? [el('button',{type:'button',className:'at-board',textContent:p.id === 'carte' && key === 'headphones' ? 'Démonter les cartes' : 'Démonter la carte mère'})] : []
    board[0]?.addEventListener('click',() => show(p.carte))
    ask.addEventListener('click',() => document.getElementById('repairForm').dispatchEvent(new CustomEvent('quote-part',{detail:{type:data().type,issue:data().issue+' · '+p.name}})))
    panel.replaceChildren(
      title,el('p',{className:'at-def',textContent:p.definition}),...board,
      el('h4',{textContent:'Symptômes fréquents'}),items(p.symptoms),
      el('h4',{textContent:'Pannes fréquentes'}),items(p.faults),
      el('h4',{textContent:'À l’atelier'}),el('p',{textContent:p.repair}),
      el('h4',{textContent:'Bon réflexe'}),el('p',{textContent:p.tip}),
      el('div',{className:'at-moves'},ask,step(-1,'Précédente'),step(1,'Suivante'),back,close))
    side.scrollTop = 0
    if (focus) title.focus({preventScroll:true})
  } else if (focus) list.children[Math.max(before,0)]?.firstChild.focus({preventScroll:true})
  stage?.select(i)
  room()
  // Sur téléphone, la pièce et son texte tiennent ensemble à l’écran.
  if (p && !wide.matches) host.scrollIntoView({block:'start',behavior:reduced ? 'auto' : 'smooth'})
}
function open(to,ms) {
  target = to
  play.textContent = to > .5 ? 'Refermer' : 'Démonter'
  play.classList.toggle('is-open',to > .5)
  stage?.explode(to,ms)
  if (!stage) slider.value = to*100
}
function frame(at,value) {
  if (document.activeElement !== slider || !slider.matches(':active')) slider.value = Math.round(value*100)
  slider.style.setProperty('--v',value)
  tag.hidden = !at || current >= 0
  if (!tag.hidden) { const p = data().parts.find(p => p.id === stage.parts[at.index]); if (p && tag.dataset.id !== key+p.id) { tag.dataset.id = key+p.id; tag.replaceChildren(p.name,el('small',{textContent:'Pannes fréquentes'}),...p.faults.map(t => el('span',{textContent:t}))) } const left = at.x > host.clientWidth*.5 && at.x+tag.offsetWidth+40 > host.clientWidth-(wide.matches ? side.offsetWidth : 0); tag.classList.toggle('is-left',left); tag.style.transform = `translate(${Math.round(at.x)}px,${Math.round(at.y)}px)` }
}
async function show(next,intro) {
  const mine = ++busy
  key = next; current = -1
  clearTimeout(timer)
  texts(); select(-1); xray.setAttribute('aria-pressed','false')
  still.src = `assets/atelier/still/${key}.webp?v=54`; still.alt = `${data().name} démonté, ses pièces en suspension`
  if (!stage) return
  host.classList.remove('is-live')
  if (!intro) await new Promise(r => setTimeout(r,reduced ? 0 : 260))
  if (mine !== busy) return
  try { if (!await stage.load(key,reduced ? 1 : 0)) return } catch { fail(); return }
  // L’ordre des fiches et celui du modèle diffèrent : on passe par l’identifiant.
  room(); stage.reset(); host.classList.add('is-live'); root.classList.remove('is-loading'); status.hidden = true
  if (reduced) open(1); else { target = 1; play.textContent = 'Refermer'; play.classList.add('is-open'); timer = setTimeout(() => open(1,3600),intro ? 1500 : 900) }
}
function fail() { stage = undefined; host.classList.remove('is-live'); root.classList.remove('is-loading'); root.classList.add('is-flat'); status.hidden = false; status.textContent = 'Votre navigateur n’affiche pas la 3D. Choisissez une pièce dans la liste.' }
function start() {
  return loading ||= (async () => {
    status.hidden = false; root.classList.add('is-loading')
    try {
      const {createStage} = await import('./js/stage.js?v=54')
      const photo = new Image(); photo.src = 'assets/portrait.webp'
      const raw = await createStage(host,{photo,reduced,onPick:i => { const id = raw.parts[i]; const n = data().parts.findIndex(p => p.id === id); if (n >= 0) select(n); else if (current >= 0) select(-1) },onHover(){},onFrame:frame,onFree:on => { $('[data-act="reset"]').hidden = !on; if (on) $('.at-hint').classList.add('is-done') }})
      const index = i => i < 0 ? -1 : raw.parts.indexOf(data().parts[i].id)
      stage = {load:raw.load,explode:raw.explode,layout:raw.layout,reset:raw.reset,turn:raw.turn,zoomBy:raw.zoomBy,xray:raw.xray,show:raw.show,snapshot:raw.snapshot,get parts() { return raw.parts },select:i => raw.select(index(i)),hover:i => raw.hover(index(i))}
      await show(key,true)
    } catch (e) { console.warn('3D indisponible',e); fail() }
  })()
}

root.querySelectorAll('[data-device]').forEach(b => b.addEventListener('click',() => b.dataset.device !== key && show(b.dataset.device)))
slider.addEventListener('input',() => { clearTimeout(timer); open(slider.value/100,0) })
root.querySelector('.at-controls').addEventListener('click',e => {
  const act = e.target.closest('[data-act]')?.dataset.act
  if (act === 'play') { if (target > .5) refermer(); else { clearTimeout(timer); open(1,2600) } }
  if (act === 'xray') { const on = xray.getAttribute('aria-pressed') !== 'true'; xray.setAttribute('aria-pressed',on); if (current >= 0) select(-1); stage?.xray(on) }
  if (act === 'turn') stage?.turn(Math.PI)
  if (act === 'reset') { stage?.reset() }
  if (act === 'in') stage?.zoomBy(1.3)
  if (act === 'out') stage?.zoomBy(1/1.3)
})
root.addEventListener('keydown',e => { if (e.key === 'Escape' && current >= 0) select(-1,true) })
host.addEventListener('keydown',e => { const t = {ArrowLeft:[-.35,0],ArrowRight:[.35,0],ArrowUp:[0,.3],ArrowDown:[0,-.3]}[e.key]; if (t) { stage?.turn(...t); e.preventDefault() } })
wide.addEventListener('change',room); addEventListener('resize',room)

$('.at-hint').textContent = matchMedia('(pointer:coarse)').matches ? 'Un doigt pour tourner, deux pour déplacer et zoomer. Touchez une pièce pour voir ses pannes.' : 'Glissez pour tourner, clic droit pour déplacer, cliquez puis molette pour zoomer. Cliquez sur une pièce pour voir ses pannes.'
texts()
new IntersectionObserver((entries,o) => { if (entries.some(e => e.isIntersecting)) { o.disconnect(); start() } },{rootMargin:'110% 0px'}).observe(root)
new IntersectionObserver(entries => stage?.show(entries.at(-1).isIntersecting)).observe(host)
document.addEventListener('visibilitychange',() => stage?.show(!document.hidden && host.getBoundingClientRect().bottom > 0))
export const explorer = {show,select,start,get stage() { return stage }}
if (location.hostname === 'localhost') window.explorer = explorer
