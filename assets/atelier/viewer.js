// Pilote un modèle Sketchfab : démontage, pièces isolées et caméra.
const SDK = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js'
let sdk
function loadSdk() {
  if (window.Sketchfab) return Promise.resolve()
  return sdk ||= new Promise((resolve,reject) => {
    const script = document.createElement('script')
    script.src = SDK
    script.onload = resolve
    script.onerror = () => { sdk = null; script.remove(); reject(new Error('Sketchfab indisponible')) }
    document.head.append(script)
  })
}
const ease = t => t*t*(3-2*t)
const clamp = t => Math.min(1,Math.max(0,t))

export async function loadViewer(frame, device, onSelect, signal) {
  await loadSdk()
  if (signal.aborted) throw new Error('Annulé')
  const {parts} = device
  const owner = new Map(), groups = parts.map(()=>[]), moves = [], extras = []
  let api, initial, flipped = false, visibility, opened, wired = false, last
  const resolve = device.resolve || (name => parts.findIndex(p => p.match.test(name)))

  function index(root) {
    const assign = (node,id) => {
      owner.set(node.instanceID,id)
      for (const child of node.children || []) assign(child,id)
    }
    const walk = (node,depth) => {
      if (node.type === 'MatrixTransform' && node.name && (!device.depth || depth === device.depth)) {
        const id = resolve(node.name)
        if (id >= 0) {
          groups[id].push(node.instanceID)
          assign(node,id)
          addMove(node,parts[id])
          return
        }
        if (device.others && node.children?.length && !hasPart(node)) return extras.push(node.instanceID)
      }
      for (const child of node.children || []) walk(child,depth+1)
    }
    const hasPart = node => (node.children || []).some(c => (c.type === 'MatrixTransform' && resolve(c.name) >= 0) || hasPart(c))
    walk(root,0)
  }
  function addMove(node,p) {
    if (device.film || !node.localMatrix) return
    const rest = [12,13,14].map(i => node.localMatrix[i])
    if (device.assemble) {
      const from = device.assemble(rest,node.name)
      if (from.some((v,i) => Math.abs(v-rest[i]) > 1e-6)) moves.push({id:node.instanceID,from,to:rest,at:0,span:1})
      return
    }
    const shift = p.each?.[node.name] || p.open
    if (shift) moves.push({id:node.instanceID,from:rest,to:rest.map((v,i)=>v+shift[i]),at:p.at || 0,span:.42})
  }
  function pose(percent) {
    if (device.film) {
      const [start,end] = device.film
      api.seekTo(start+percent/100*(end-start))
      return
    }
    for (const m of moves) {
      const t = ease(clamp((percent/100-m.at)/m.span))
      if (m.t === t) continue
      m.t = t
      api.translate(m.id,m.from.map((v,i)=>v+(m.to[i]-v)*t),{duration:0})
    }
  }
  function look(duration=.6) {
    let [eye,target] = (opened ? device.open : device.closed) || initial
    const ratio = frame.clientWidth/(frame.clientHeight || 1)
    const k = (device.fit || 1)*(1+(device.narrow-1)*clamp((1.35-ratio)/.4))
    const d = eye.map((v,i)=>(v-target[i])*k)
    if (flipped) { d[0] *= -1; d[1] *= -1 }
    api.setCameraLookAt(target.map((v,i)=>v+d[i]),target,duration)
  }
  const camera = fn => api.getCameraLookAt((err,cam) => { if (!err && cam && !signal.aborted) fn(cam.position,cam.target) })

  const control = {
    film:Boolean(device.film),
    get indexedNodes() { return owner.size },
    get emptyParts() { return parts.filter((_,i)=>!groups[i].length).map(p=>p.name) },
    flip() {
      flipped = !flipped
      camera((p,t) => api.setCameraLookAt([2*t[0]-p[0],2*t[1]-p[1],p[2]],t,.65))
    },
    reset() { flipped = false; look() },
    zoom(factor) {
      camera((p,t) => api.setCameraLookAt(t.map((v,i)=>v+(p[i]-v)/factor),t,.35))
    },
    update({percent,hidden,isolated,xray}) {
      if (signal.aborted) return
      if (last !== percent) {
        last = percent
        pose(percent)
      }
      if (wired !== xray) {
        wired = xray
        api.setWireframe(xray,{color:'FF7625AA'})
      }
      const wasOpen = opened
      opened = percent >= 25
      const next = isolated+'/'+[...hidden]
      if (visibility !== next) {
        const first = visibility === undefined
        visibility = next
        groups.forEach((ids,id) => {
          const visible = isolated < 0 ? !hidden.has(id) : isolated === id
          for (const node of ids) visible ? api.show(node) : api.hide(node)
        })
        if (isolated >= 0) api.focusOnVisibleGeometries()
        else look(first ? 0 : .5)
      } else if (wasOpen !== opened && isolated < 0) look()
    }
  }

  return new Promise((resolve,reject) => {
    const timeout = setTimeout(fail,45000)
    function fail() {
      clearTimeout(timeout)
      reject(new Error('Sketchfab indisponible'))
    }
    signal.addEventListener('abort',() => {
      api?.stop()
      fail()
    },{once:true})
    new window.Sketchfab('1.12.1',frame).init(device.uid,{
      autostart:1,ui_infos:0,ui_stop:0,ui_hint:0,ui_help:0,ui_settings:0,ui_inspector:0,ui_vr:0,ui_ar:0,
      ui_fullscreen:0,ui_annotations:0,ui_animations:0,ui_general_controls:0,ui_theme:'dark',camera:0,
      success(client) {
        if (signal.aborted) return
        api = client
        api.addEventListener('viewerready',() => {
          if (signal.aborted) return
          if (device.film) api.pause()
          api.setBackground({color:device.background || [.067,.067,.082]})
          api.setPostProcessing({vignetteEnable:false})
          if (device.exposure) api.setEnvironment({exposure:device.exposure,shadowEnabled:false})
          if (device.titanium) titanium(api)
          api.getCameraLookAt((_,cam) => {
            initial = [cam.position,cam.target]
            api.getSceneGraph((err,graph) => {
              if (signal.aborted) return
              if (err || !graph) return fail()
              index(graph)
              for (const node of extras) api.hide(node)
              clearTimeout(timeout)
              resolve(control)
            })
          })
          api.addEventListener('click',info => {
            const id = owner.get(info?.instanceID)
            if (id != null && !signal.aborted) onSelect(id)
          },{pick:'fast'})
        })
        api.start()
      },
      error:fail
    })
  })
}

function titanium(api) {
  const finish = {
    mat_color_body:[[.058,.062,.072],.72,.36],
    mat_color_housing:[[.095,.1,.115],.84,.28],
    mat_color_plastic:[[.045,.048,.056]]
  }
  api.getMaterialList((err,materials) => {
    if (err || !materials) return
    for (const m of materials) {
      const [color,metal,rough] = finish[m.name] || []
      if (!color || !m.channels?.AlbedoPBR) continue
      m.channels.AlbedoPBR.color = color
      if (metal && m.channels.MetalnessPBR) m.channels.MetalnessPBR.factor = metal
      if (rough && m.channels.RoughnessPBR) m.channels.RoughnessPBR.factor = rough
      api.setMaterial(m)
    }
  })
}
