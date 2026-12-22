// Modèle pédagogique. Les quatre textures sont celles de l’atelier OT404.
export function createDevice(T, redraw) {
  const parts = [
    ['Écran OLED', [-.9,0,6.3]], ['Caméra avant',[-.8,.88,3.2]],
    ['Écouteur',[.42,1.32,1.2]], ['Châssis',[0,0,0]], ['Carte mère',[-2.05,0,1.7]],
    ['Lecteur SIM',[-1.32,-.95,2.56]], ['Batterie',[-.07,0,3.32]],
    ['Caméras arrière',[.3,1.43,-1.2]], ['Vibreur',[-.52,-1.48,.1]],
    ['Haut-parleur',[1.07,-.65,.9]], ['Port de charge',[-.31,-1.61,1.32]],
    ['Dos et bobine',[.85,0,-4.15]]
  ].map(([name,offset],id)=>({id,name,offset,object:new T.Group()}))
  const metal=(color,metalness=.66,roughness=.3)=>new T.MeshStandardMaterial({color,roughness,metalness})
  const silver=metal(0x99a1a7), black=metal(0x131519,.26), brass=metal(0xc88029,.5),
    steel=metal(0x42464b), glass=metal(0x10234b,.48,.11), charcoal=metal(0x292c34,.58),
    graphite=metal(0x60656a,.76), blue=metal(0x164073,.28,.1), ivory=metal(0xf6e8c5,.26)
  function skin(name) {
    const map=new T.TextureLoader().load(new URL('../tex-'+name+'.webp', import.meta.url).href, redraw)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    return new T.MeshBasicMaterial({map})
  }
  function add(id,geo,mat,x,y,z) {
    const obj=new T.Mesh(geo,mat)
    obj.position.set(x,y,z)
    parts[id].object.add(obj)
    return obj
  }
  function outline(w,h,r) {
    const x=w/2,y=h/2
    return new T.Shape().moveTo(-x+r,-y).lineTo(x-r,-y).quadraticCurveTo(x,-y,x,-y+r)
      .lineTo(x,y-r).quadraticCurveTo(x,y,x-r,y).lineTo(-x+r,y)
      .quadraticCurveTo(-x,y,-x,y-r).lineTo(-x,-y+r).quadraticCurveTo(-x,-y,-x+r,-y)
  }
  function plate(id,x,y,z,w,h,d,r,mat) {
    const b=Math.min(d*.2,.018,r*.4)
    const geo=new T.ExtrudeGeometry(outline(w-b*2,h-b*2,r-b),{
      depth:d-2*b,curveSegments:6,bevelSize:b,bevelThickness:b,bevelSegments:2
    })
    return add(id,geo,mat,x,y,z-d/2+b)
  }
  function print(id,x,y,z,w,h,r,name) {
    const geo=new T.ShapeGeometry(outline(w,h,r),10)
    const {uv,position}=geo.attributes
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/w,.5+position.getY(i)/h)
    add(id,geo,skin(name),x,y,z)
  }
  function circle(id,x,y,z,r,d,mat) {
    const o=add(id,new T.CylinderGeometry(r,r,d,40),mat,x,y,z)
    o.rotation.x=Math.PI/2
    return o
  }
  function lens(id,x,y,z,r,side=1) {
    ;[silver,black,glass,black,blue].forEach((m,i)=>{
      circle(id,x,y,z+side*i*.016,r*[1,.9,.64,.5,.28][i],.034,m)
    })
    circle(id,x-r*.12,y+r*.2,z+side*.085,r*.088,.007,silver)
  }
  plate(0,0,0,.172,2.96,6.15,.087,.41,steel)
  plate(0,0,0,.22,2.94,6.12,.024,.41,black)
  print(0,0,0,.234,2.77,5.95,.335,'screen')
  plate(0,0,2.88,.24,1.43,.28,.018,.125,black)
  plate(0,0,2.85,.253,.54,.047,.01,.02,steel)
  circle(0,-.48,2.86,.255,.058,.009,glass)
  plate(0,0,0,.12,2.77,5.91,.016,.32,graphite)
  plate(1,0,2.83,.036,1.53,.305,.124,.08,black)
  lens(1,-.53,2.84,.072,.118)
  lens(1,.53,2.84,.072,.118)
  plate(2,0,2.82,-.075,.73,.28,.08,.032,silver)
  plate(2,0,2.82,-.025,.57,.154,.036,.06,black)
  for(let i=-5;i<=5;i++)circle(2,i*.043,2.82,.008,.014,.018,steel)
  const rim=outline(3,6.2,.44)
  rim.holes.push(outline(2.78,5.98,.32))
  add(3,new T.ExtrudeGeometry(rim,{depth:.25,bevelSize:.014,bevelThickness:.014,bevelSegments:3}),graphite,0,0,-.145)
  for(const [x,y,l] of [[-1.51,.86,.53],[-1.51,.17,.53],[-1.51,1.66,.28],[1.51,.48,.94]])
    plate(3,x,y,0,.066,l,.148,.025,silver)
  for(const s of [-1,1])for(const y of [-2.44,2.44])
    plate(3,s*1.458,y,0,.128,.053,.26,.01,black)
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const hole=circle(3,s*(.51+i*.106),-3.118,-.018,.034,.009,black)
    hole.rotation.x=0
  }
  plate(4,-.97,.59,-.01,.79,3.94,.18,.12,black)
  print(4,-.97,.59,.082,.773,3.84,.105,'pcb')
  plate(4,-.11,2.13,-.005,1.1,.84,.184,.065,steel)
  for(const y of [2.3,1.44,.1,-1.1]) {
    plate(4,-1.02,y,.092,.49,.345,.047,.05,graphite)
    for(let i=0;i<6;i++)plate(4,-1.22+i*.08,y-.21,.103,.046,.056,.032,.01,brass)
  }
  for(let i=0;i<5;i++)plate(4,-.28,1.84+i*.14,.104,.64,.085,.032,.016,black)
  plate(5,-.96,-1.785,-.019,.767,.62,.21,.055,silver)
  plate(5,-.97,-1.786,.092,.56,.43,.023,.045,black)
  for(let i=0;i<6;i++)plate(5,-1.142+i%3*.17,-1.88+Math.floor(i/3)*.192,.112,.14,.16,.02,.024,brass)
  plate(6,.415,-.294,0,1.835,3.682,.21,.112,black)
  print(6,.415,-.294,.107,1.796,3.638,.085,'battery')
  plate(6,-.427,-1.42,.109,.374,.17,.017,.03,steel)
  plate(7,.91,2.12,-.127,.9,1.67,.327,.18,black)
  for(const y of [1.74,2.486]) {
    lens(7,.91,y,-.301,.358,-1)
    circle(7,.91,y,.04,.307,.057,steel)
    circle(7,.91,y,.075,.218,.026,black)
  }
  plate(8,-.835,-2.51,-.026,.97,.595,.18,.095,steel)
  plate(8,-.835,-2.51,.084,.852,.447,.055,.047,black)
  for(let i=-3;i<=3;i++)plate(8,-.835+i*.084,-2.51,.117,.041,.21,.01,.015,brass)
  plate(9,.856,-2.545,-.008,.928,.766,.218,.146,black)
  circle(9,.85,-2.51,.102,.289,.034,steel)
  circle(9,.85,-2.51,.127,.227,.028,black)
  circle(9,.85,-2.51,.139,.149,.02,graphite)
  plate(10,0,-2.79,-.011,.638,.709,.16,.07,steel)
  plate(10,0,-3.083,-.01,.584,.157,.181,.071,silver)
  plate(10,0,-3.155,-.01,.477,.038,.118,.016,black)
  plate(10,0,-2.576,.089,.58,.384,.037,.042,brass)
  plate(11,0,0,-.193,2.965,6.165,.084,.422,charcoal)
  print(11,0,0,-.148,2.75,5.95,.32,'magsafe')
  for(let i=0;i<8;i++)add(11,new T.TorusGeometry(.71+i*.029,.012,5,60),brass,0,0,-.124)
  plate(11,.662,2.15,-.246,1.56,1.69,.088,.314,graphite)
  circle(11,.23,2.44,-.304,.133,.043,ivory)
  circle(11,.23,1.85,-.304,.052,.035,black)
  return {parts,view:[1.08,.4,1.16],target:[0,0,0]}
}
