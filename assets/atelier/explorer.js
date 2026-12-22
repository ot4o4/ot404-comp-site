const section = document.querySelector('#explorer')
const get = selector => section.querySelector(selector)
const all = selector => Array.from(section.querySelectorAll(selector))
const canvas = get('#device-canvas'), still = get('#device-still'), status = get('#phone-status')
const chips = get('#part-chips'), details = get('#part-detail'), tip = get('#phone-tooltip')
const slider = get('#explode-slider'), play = get('[data-action="play"]')
const restore = get('#restore-parts-btn'), hd = get('#phone-hd'), frame = get('#phone-frame')
const picker = all('[data-device]'), modes = all('[data-mode]')
const devices = {
  phone: { name:'iPhone 12', type:'mobile' },
  laptop: { name:'Ordinateur portable', type:'pc' },
  console: { name:'Console portable', type:'console' },
  headphones: { name:'Casque audio', type:'headphones' }
}
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const state = {device:'phone', percent:100, index:-1, isolated:-1, hidden:new Set(), xray:false}
let parts = [], viewer, local, remote, generation = 0, animation = 0, destination = 100
let hoverTimer, lastPercent, launched = false, failed = false
const pad = n => String(n).padStart(2,'0')
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
function showTip(text, duration = 0) {
  clearTimeout(hoverTimer)
  tip.textContent = text || ''
  tip.hidden = !text
  if (duration) hoverTimer = setTimeout(()=>showTip(''),duration)
}
function pressed(el,on) {
  el.setAttribute('aria-pressed',String(on))
  el.classList.toggle('active',on)
}
function mode() {
  return state.xray ? 'xray' : state.percent > 0 ? 'exploded' : 'assembled'
}
function staticView() {
  const exploded = state.percent >= 50
  const src = `assets/atelier/${state.device}-${+exploded}.webp`
  if (still.getAttribute('src') !== src) still.src = src
  still.alt = devices[state.device].name + (exploded ? ' en vue éclatée' : ' en vue assemblée')
}
function progress() {
  const n = Math.round(state.percent)
  if (lastPercent !== n) {
    slider.value = n
    get('#explode-val').value = n+'%'
    lastPercent = n
  }
  if (viewer) viewer.update(state)
  else if (!remote) staticView()
}
function nextPosition() {
  return state.percent >= 99.9 || (destination === 0 && state.percent > 0) ? 0 : 100
}
function controls() {
  const moving = Boolean(animation)
  const disabled = !viewer
  const label = moving ? 'Pause' : nextPosition() === 0 ? 'Remonter' : 'Démonter'
  play.querySelector('span').textContent = label
  play.querySelector('.icon-play').hidden = moving
  play.querySelector('.icon-pause').hidden = !moving
  play.setAttribute('aria-label',label)
  play.title = label
  pressed(play,moving)
  modes.forEach(button => {
    pressed(button,button.dataset.mode === mode())
    button.disabled = disabled && button.dataset.mode === 'xray'
  })
  restore.hidden = state.isolated < 0 && !state.hidden.size
  for (const el of [slider,play,...all('.stage-tools button:not([data-action="fullscreen"])')]) el.disabled = disabled
  progress()
}
function stop() {
  if (!animation) return
  cancelAnimationFrame(animation)
  animation = 0
  controls()
}
function showAll() {
  state.isolated = -1
  state.hidden.clear()
}
function transition(to, duration) {
  stop()
  const start = state.percent, time = performance.now()
  destination = to
  if (!viewer || !duration || start === to) {
    state.percent = to
    controls()
    return
  }
  function tick(now) {
    const t = Math.min(1,Math.max(0,(now-time)/duration))
    state.percent = start + (to-start)*t*t*(3-2*t)
    if (t === 1) {
      animation = 0
      controls()
    } else {
      progress()
      animation = requestAnimationFrame(tick)
    }
  }
  animation = requestAnimationFrame(tick)
  controls()
}
function changeMode(next) {
  stop()
  showAll()
  state.xray = next === 'xray'
  const target = state.xray ? 34 : next === 'assembled' ? 0 : 100
  transition(target, motion.matches && !remote ? 540 : 0)
  refreshPanel()
}
function playAnimation() {
  if (animation) return stop()
  showAll()
  state.xray = false
  const to = nextPosition()
  transition(to,Math.max(450,Math.abs(state.percent-to)*(remote ? 82 : 32)))
  refreshPanel()
}
function refreshPanel() {
  const isolated = state.isolated >= 0, removed = state.hidden.has(state.index)
  const isolate = get('[data-part-action="isolate"]')
  const remove = get('[data-part-action="toggle-hide"]')
  if (isolate) {
    isolate.textContent = isolated ? 'Tout afficher' : 'Isoler la pièce'
    remove.textContent = removed ? 'Remettre la pièce' : 'Retirer la pièce'
    pressed(isolate,isolated)
    pressed(remove,removed)
    isolate.disabled = remove.disabled = !viewer
    remove.disabled ||= !removed && state.hidden.size === parts.length-1
  }
  for (const [i,button] of all('.part-chip').entries()) {
    button.classList.toggle('is-hidden',state.hidden.has(i))
    button.querySelector('small').hidden = !state.hidden.has(i)
  }
}
function renderList() {
  chips.replaceChildren()
  get('#part-count').textContent = parts.length || '…'
  parts.forEach((p,index)=>{
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'part-chip'
    btn.innerHTML = `<span>${pad(index+1)}</span>${p.short || p.name}<small hidden>Retirée</small>${arrow}`
    btn.onclick = () => selectPart(index,true)
    chips.append(btn)
  })
}
function renderDetail(focus) {
  const i = state.index, p = parts[i]
  get('.chips-wrap').hidden = Boolean(p)
  details.hidden = !p
  details.replaceChildren()
  if (p) {
    const faults = Array.isArray(p.faults) ? p.faults : [p.faults]
    details.innerHTML = `<article class="part-card">
      <div class="part-head">
        <button type="button" data-clear-part>${arrow} Toutes les pièces</button>
        <div class="part-sequence">
          <button type="button" aria-label="Pièce précédente" data-step="-1">${arrow}</button>
          <span class="part-num">${pad(i+1)} / ${parts.length}</span>
          <button type="button" aria-label="Pièce suivante" data-step="1">${arrow}</button>
        </div>
      </div>
      <h3 tabindex="-1">${p.name}</h3>
      <div class="part-3d-actions">
        <button type="button" class="part-3d-btn" data-part-action="isolate"></button>
        <button type="button" class="part-3d-btn" data-part-action="toggle-hide"></button>
      </div>
      <div class="part-block"><h4>Son rôle</h4><p>${p.definition || p.description}</p></div>
      <div class="part-block"><h4>Pannes fréquentes</h4>
        <ul class="fault-list">${faults.map(text=>`<li>${text}</li>`).join('')}</ul>
      </div>
      ${p.repair ? `<div class="part-block part-atelier"><h4>À l’atelier</h4><p>${p.repair}</p></div>` : ''}
      <button type="button" class="pill" data-report-part>Décrire ma panne ${arrow}</button>
    </article>`
    get('[data-clear-part]').onclick = () => {
      selectPart(-1)
      chips.children[i]?.focus({preventScroll:true})
    }
    for (const step of all('[data-step]')) step.onclick = () => {
      const n = Number(step.dataset.step)
      selectPart((i+n+parts.length)%parts.length)
      get(`[data-step="${n}"]`).focus({preventScroll:true})
    }
    get('[data-part-action="isolate"]').onclick = () => {
      stop()
      state.hidden.clear()
      state.isolated = state.isolated < 0 ? i : -1
      controls()
      refreshPanel()
    }
    get('[data-part-action="toggle-hide"]').onclick = () => {
      stop()
      state.isolated = -1
      if (state.hidden.has(i)) state.hidden.delete(i)
      else state.hidden.add(i)
      controls()
      refreshPanel()
    }
    get('[data-report-part]').onclick = () => {
      fullscreen(false)
      const type = devices[state.device].type
      const issue = (state.device === 'phone' ? 'iPhone 12 · ' : '') + p.name
      document.getElementById('repairForm').dispatchEvent(new CustomEvent('quote-part',{detail:{type,issue}}))
    }
    if (focus) get('.part-card h3').focus({preventScroll:true})
  }
  get('.inspector').scrollTop = 0
  refreshPanel()
}
function selectPart(index,fromList=false) {
  if (index >= 0 && !parts[index]) return
  stop()
  showTip('')
  if (state.isolated !== -1) state.isolated = index
  state.index = index
  if (index >= 0 && !fromList) showTip(parts[index].short || parts[index].name,1700)
  renderDetail(fromList)
  if (fromList && state.percent < 15 && !state.xray) transition(100,motion.matches ? 450 : 0)
  else controls()
  if (index >= 0 && matchMedia('(max-width: 980px)').matches) {
    const box = get('.inspector').getBoundingClientRect()
    if (box.top < 0 || box.top > innerHeight-210) {
      const shift = box.top - Math.max(160,innerHeight - 235)
      const parent = section.classList.contains('is-fullscreen') ? section : window
      parent.scrollBy({top:shift,behavior:motion.matches ? 'smooth' : 'instant'})
    }
  }
}
function unavailable(message) {
  stop()
  viewer = null
  canvas.hidden = frame.hidden = true
  still.hidden = false
  status.hidden = true
  get('#device-help').classList.add('fallback')
  get('#device-help').textContent = message
  controls()
  refreshPanel()
}

async function openDevice(key,percent=100) {
  if (!Object.prototype.hasOwnProperty.call(devices,key)) return
  launched = true
  const epoch = ++generation
  stop()
  remote?.abort()
  remote = null
  local?.clear()
  viewer = null
  state.device = key
  state.percent = percent
  state.index = -1
  destination = 100
  state.xray = false
  showAll()
  parts = []
  showTip('')
  renderList()
  renderDetail()
  picker.forEach(button=>pressed(button,button.dataset.device===key))
  get('.engine-badge').textContent = devices[key].name
  hd.hidden = key !== 'phone'
  pressed(hd,false)
  hd.textContent = 'Modèle détaillé sur Sketchfab'
  get('.stage-credit').hidden = true
  still.hidden = status.hidden = false
  canvas.hidden = frame.hidden = true
  status.textContent = 'Chargement de la 3D…'
  controls()
  try {
    const [engine, modelModule, phone] = await Promise.all([
      import('./viewer.js'),import(`./${key}.js`), key === 'phone' ? import('../phone3d.js') : null
    ])
    if (epoch !== generation) return
    const model = modelModule.createDevice(engine.T,()=>local?.requestDraw())
    parts = phone?.PARTS || model.parts
    renderList()
    if (failed || !window.WebGL2RenderingContext) throw new Error('WebGL indisponible')
    local ||= engine.createViewer(canvas,i=>selectPart(i),i=>showTip(parts[i]?.short || parts[i]?.name),()=>{
      failed = true
      if (!remote) unavailable('Rendu 3D interrompu. Rechargez la page ou consultez les vues fixes.')
    })
    local.mount(model)
    viewer = local
    canvas.hidden = false
    get('#device-help').classList.remove('fallback')
    get('#device-help').textContent = 'Glissez pour tourner · Pincez ou utilisez + et − pour zoomer'
    controls()
    refreshPanel()
    requestAnimationFrame(()=>{
      if (epoch !== generation) return
      still.hidden = status.hidden = true
    })
  } catch (err) {
    if (epoch !== generation) return
    if (parts.length && !local) failed = true
    unavailable(parts.length ? 'Vue fixe · Choisissez une pièce pour consulter sa fiche.' : 'Vue fixe · Reconnectez-vous pour charger la 3D.')
    if (!parts.length) get('#part-count').textContent = 'Hors ligne'
  }
}

hd.onclick = async () => {
  if (remote) return openDevice('phone',state.percent)
  const epoch = ++generation
  stop()
  remote = new AbortController()
  const {signal} = remote
  viewer = null
  pressed(hd,true)
  hd.textContent = 'Retour à la vue locale'
  canvas.hidden = still.hidden = true
  frame.hidden = status.hidden = get('.stage-credit').hidden = false
  get('#device-help').textContent = ''
  status.textContent = 'Chargement du modèle Sketchfab…'
  controls()
  refreshPanel()
  try {
    const {PARTS,loadSketchfab} = await import('../phone3d.js')
    if (signal.aborted) return
    parts = PARTS
    renderList()
    const result = await loadSketchfab(frame,i=>selectPart(i),signal)
    if (epoch !== generation) return
    viewer = result
    status.hidden = still.hidden = true
    controls()
    refreshPanel()
  } catch {
    if (epoch !== generation) return
    await openDevice('phone',state.percent)
    if (generation === epoch+1) showTip('Sketchfab indisponible · Vue locale',3500)
  }
}
function fullscreen(active) {
  if (active === section.classList.contains('is-fullscreen')) return
  section.classList.toggle('is-fullscreen', active)
  document.body.classList.toggle('explorer-lock',active)
  const btn = get('[data-action="fullscreen"]')
  pressed(btn,active)
  btn.title = active ? 'Quitter le plein écran' : 'Plein écran'
  btn.setAttribute('aria-label',btn.title)
  for (const child of section.parentElement.children) if (child !== section) child.inert = active
  for (const el of document.querySelectorAll('footer,.skip')) el.inert = active
  btn.focus({preventScroll:true})
}
for (const btn of picker) btn.onclick = () => openDevice(btn.dataset.device)
for (const btn of modes) btn.onclick = () => changeMode(btn.dataset.mode)
play.onclick = playAnimation
restore.onclick = () => {
  showAll()
  controls()
  refreshPanel()
}
slider.oninput = () => {
  stop()
  state.isolated = -1
  state.percent = +slider.value
  destination = 100
  state.xray = false
  controls()
  refreshPanel()
}
const actions = {
  'zoom-in':()=>viewer?.zoom(1.22),'zoom-out':()=>viewer?.zoom(1/1.22), flip:()=>viewer?.flip(),
  reset:()=>{ stop(); showAll(); state.xray = false; viewer?.reset(); selectPart(-1) },
  fullscreen:()=>fullscreen(!section.classList.contains('is-fullscreen'))
}
for (const btn of all('.stage-tools button')) btn.onclick = actions[btn.dataset.action]
document.addEventListener('keydown',e=>{
  if (e.key === 'Escape') fullscreen(false)
  if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.altKey && !e.metaKey && section.contains(e.target)) actions.reset()
})
document.addEventListener('visibilitychange',()=>{ if (document.hidden) stop() })
window.ot404Explorer = {
  open(mode='exploded',key=state.device) {
    section.scrollIntoView({block:'start'})
    if (!launched || key !== state.device) openDevice(key,mode === 'assembled' ? 0 : 100)
    else changeMode(mode)
  },
  selectPart, setMode:changeMode,
  getState:()=>({device:state.device,ready:!!viewer,mode:mode(),explodePct:state.percent,
    selectedPart:state.index, isolatedPart:state.isolated,hiddenCount:state.hidden.size,
    indexedNodes:viewer?.indexedNodes ?? parts.length})
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry])=>{
    if (entry.isIntersecting) {
      observer.disconnect()
      if (!launched) openDevice('phone')
    }
  },{rootMargin:'40px 0px'})
  observer.observe(get('.sf-viewport'))
} else openDevice('phone')
