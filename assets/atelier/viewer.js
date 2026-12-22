// Rendu à la demande. Une seule scène et un seul contexte WebGL pour tous les appareils.
import * as T from './three/three.module.min.js'
import { RoomEnvironment } from './three/RoomEnvironment.js'

export { T }

export function createViewer(canvas, onSelect, onHover, onLoss) {
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true})
  if (!context) throw new Error('WebGL 2 indisponible')
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1,1,1,-1,.001,500)
  const ray = new T.Raycaster()
  const room = new RoomEnvironment(), generator = new T.PMREMGenerator(renderer)
  scene.environment = generator.fromScene(room,.04,.1,100,{size:64}).texture
  scene.environmentIntensity = .62
  room.dispose()
  generator.dispose()
  scene.add(new T.HemisphereLight(0xffffff,0xe8ecff,1.3))
  for (const [x,y,z,power] of [[3,6,4,1.6],[-5,3,-5,1.4]]) {
    const light = new T.DirectionalLight(0xffffff,power)
    light.position.set(x,y,z)
    scene.add(light)
  }
  const orbit = new T.Spherical()
  const pointers = new Map()
  const bounds = new T.Box3(), point = new T.Vector3()
  let parts = [], view, models = [], zoom = 1, lastTap, pinch = 0, frame = 0
  let selected = -1, solo = -1, wire = false, hover = -1
  let pendingPick = null

  function requestDraw() {
    if (!frame && parts.length) frame = requestAnimationFrame(draw)
  }

  // Les limites de chaque sous-ensemble sont calculées une fois, en coordonnées
  // assemblées. Projeter leurs huit coins suffit pour suivre le démontage.
  function draw() {
    frame = 0
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h || !parts.length) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1900000/(w*h)))
    const pw = Math.round(w*dpr), ph = Math.round(h*dpr)
    if (canvas.width !== pw || canvas.height !== ph) renderer.setSize(pw,ph,false)
    camera.position.setFromSpherical(orbit)
    camera.lookAt(0,0,0)
    camera.updateMatrixWorld()
    bounds.makeEmpty()
    for (const part of parts) {
      if (solo >= 0 && part.index !== solo) continue
      for (const v of part.corners) {
        point.copy(v).add(part.object.position).applyMatrix4(camera.matrixWorldInverse)
        bounds.expandByPoint(point)
      }
    }
    const center = bounds.getCenter(point)
    camera.translateX(center.x)
    camera.translateY(center.y)
    const size = bounds.getSize(point)
    const half = Math.max(size.x*h/w,size.y) * .553 / zoom
    camera.top = half
    camera.bottom = -half
    camera.right = half*w/h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    if (pendingPick) {
      const hit = pick(pendingPick)
      pendingPick = null
      if (hover !== hit) {
        hover = hit
        canvas.style.cursor = hit >= 0 ? 'pointer' : ''
        onHover(hit)
      }
    }
    renderer.render(scene,camera)
  }

  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    const resources = new Set()
    for (const {object} of parts) scene.remove(object)
    for (const mesh of models) {
      resources.add(mesh.geometry)
      for (const m of [mesh.userData.original, mesh.userData.tint]) {
        if (!m) continue
        for (const mat of [m].flat()) {
          resources.add(mat)
          for (const prop of Object.values(mat)) if (prop?.isTexture) resources.add(prop)
        }
      }
    }
    resources.forEach(resource => resource.dispose())
    models = []
    parts = []
    pointers.clear()
    hover = selected = solo = -1
    wire = false
    pendingPick = null
    canvas.style.cursor = ''
    renderer.clear()
  }
  function mount(model) {
    if (parts.length) clear()
    view = new T.Vector3(...model.view)
    parts = model.parts.map(({object,offset}, index) => {
      scene.add(object)
      const box = new T.Box3().setFromObject(object,true)
      const corners = []
      for (const x of [box.min.x,box.max.x]) for (const y of [box.min.y,box.max.y])
        for (const z of [box.min.z,box.max.z]) corners.push(new T.Vector3(x,y,z).sub(object.position))
      object.traverse(mesh => {
        if (!mesh.isMesh) return
        mesh.userData = { ...mesh.userData,index,original:mesh.material }
        models.push(mesh)
      })
      return {object,index,corners,base:object.position.clone(),delta:new T.Vector3(...offset)}
    })
    reset()
  }
  function reset() {
    zoom = 1
    orbit.setFromVector3(view || new T.Vector3(1,1,1))
    orbit.radius = 60
    requestDraw()
  }
  function update({percent,hidden,isolated,index,xray}) {
    if (solo !== isolated) zoom = 1
    const changed = selected !== index || wire !== xray || solo !== isolated
    selected = index
    wire = xray
    solo = isolated
    for (const p of parts) {
      p.object.visible = solo >= 0 ? solo === p.index : !hidden.has(p.index)
      p.object.position.copy(p.base).addScaledVector(p.delta,percent/100)
    }
    if (changed) for (const mesh of models) {
      const data = mesh.userData
      const active = selected === data.index && solo < 0
      if (!active && !wire) { mesh.material = data.original; continue }
      if (!data.tint) {
        const clone = mat => mat.clone()
        data.tint = Array.isArray(data.original) ? data.original.map(clone) : clone(data.original)
      }
      mesh.material = data.tint
      for (const mat of [data.tint].flat()) {
        if (mat.emissive) mat.emissive.setHex(active ? 0xb93b05 : 0x000000)
        else if (mat.color) mat.color.setHex(active ? 0xffb476 : 0xffffff)
        mat.transparent = wire && !active
        mat.opacity = mat.transparent ? .27 : 1
        mat.depthWrite = !mat.transparent
        mat.needsUpdate = true
      }
    }
    requestDraw()
  }
  function pick({clientX,clientY}, cycle = false) {
    scene.updateMatrixWorld()
    const rect = canvas.getBoundingClientRect()
    const x = (clientX-rect.left)*2/rect.width-1, y = 1-(clientY-rect.top)*2/rect.height
    ray.setFromCamera({x,y},camera)
    const hits = ray.intersectObjects(models,false)
    const indices = [...new Set(hits.map(hit => hit.object.userData.index).filter(i => parts[i].object.visible))]
    if (!indices.length) return -1
    // En transparence, plusieurs composants peuvent se trouver sous le doigt.
    if (wire && cycle) return indices[(indices.indexOf(selected)+1) % indices.length]
    return indices[0]
  }
  function rotate(x,y) {
    orbit.theta += x
    orbit.phi = T.MathUtils.clamp(orbit.phi+y,.03,Math.PI-.03)
    requestDraw()
  }
  function magnify(factor) {
    zoom = T.MathUtils.clamp(zoom*factor,.6,4)
    requestDraw()
  }
  function distance() {
    const [a,b] = pointers.values()
    return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
  }
  function stopHover() {
    hover = -1
    pendingPick = null
    canvas.style.cursor = ''
    onHover(-1)
  }
  canvas.addEventListener('pointerdown',e => {
    if (e.button !== 0) return
    stopHover()
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,e)
    canvas.focus({preventScroll:true})
    lastTap = pointers.size === 1 ? e : null
    if (pointers.size === 2) pinch = distance()
  })
  canvas.addEventListener('pointermove',e => {
    const prev = pointers.get(e.pointerId)
    if (!prev) {
      if (!pointers.size && e.pointerType === 'mouse') { pendingPick = e; requestDraw() }
      return
    }
    pointers.set(e.pointerId,e)
    if (pointers.size === 2) {
      const d = distance()
      magnify(d/pinch)
      pinch = d
    } else if (pointers.size === 1) {
      if (lastTap && Math.hypot(e.clientX-lastTap.clientX,e.clientY-lastTap.clientY) < 5) return
      lastTap = null
      rotate((prev.clientX-e.clientX)*.009,(prev.clientY-e.clientY)*.009)
    }
  })
  canvas.addEventListener('pointerup',e => {
    if (lastTap && pointers.has(e.pointerId)) onSelect(pick(e,true))
    pointers.delete(e.pointerId)
    lastTap = null
  })
  canvas.addEventListener('lostpointercapture',e => pointers.delete(e.pointerId))
  canvas.addEventListener('pointerleave',stopHover)
  canvas.addEventListener('wheel',e => {
    if (document.activeElement !== canvas && !e.ctrlKey) return
    e.preventDefault()
    magnify(Math.exp(T.MathUtils.clamp(-e.deltaY*.0018,-.35,.35)))
  },{passive:false})
  canvas.addEventListener('keydown',e => {
    const moves = { ArrowRight:[-.15,0],ArrowLeft:[.15,0],ArrowUp:[0,.15],ArrowDown:[0,-.15] }
    if (moves[e.key]) rotate(...moves[e.key])
    else if (e.key==='+' || e.key==='=') magnify(1.2)
    else if (e.key==='-') magnify(1/1.2)
    else return
    e.preventDefault()
  })
  canvas.addEventListener('webglcontextlost',onLoss)
  new ResizeObserver(requestDraw).observe(canvas)
  return {mount,update,reset,clear,zoom:magnify,flip:()=>rotate(Math.PI,0),requestDraw}
}
