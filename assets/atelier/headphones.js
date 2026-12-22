// Headphone assembly. Each part has its own origin in assembly coordinates.
export function createDevice(T) {
  const parts = [], { sin, cos, PI, abs, pow } = Math, TAU = 2 * PI;
  const vec = (...v) => new T.Vector3(...v);
  const group = (parent, x=0, y=0, z=0) => {
    const g = new T.Group();
    if (parent) parent.add(g);
    g.position.set(x,y,z);
    return g;
  };
  function part(id, name, description, faults, offset) {
    const object = group();
    parts.push({id, name, description, faults, object, offset});
    return object;
  }
  const band = part('headband','Arceau rembourré',
    'La lame souple de l’arceau maintient les coussinets contre les oreilles. La mousse répartit le poids du casque sur le crâne.',
    'Mousse tassée, revêtement décollé ou arceau fissuré.', [0,1.46,0]);
  const hinges = part('hinges','Glissières et pivots',
    'Les glissières règlent la hauteur. Les pivots permettent à chaque écouteur de suivre la forme du visage.',
    'Jeu, craquements ou écouteur qui ne tient plus en position.', [0,.77,0]);
  const pads = part('pads','Coussinets',
    'La mousse enveloppe les oreilles et limite les fuites d’air. Une bonne étanchéité préserve les basses et isole des bruits extérieurs.',
    'Revêtement usé, perte d’isolation ou basses moins présentes.', [0,-.55,0]);
  const drivers = [-1,1].map((s,i) => part('driver-'+(i?'r':'l'),'Haut-parleur '+(i?'droit':'gauche'),
    'Une bobine se déplace dans le champ d’un aimant et entraîne une membrane. Ses vibrations produisent le son.',
    'Son absent d’un côté, grésillements ou distorsion à certaines fréquences.', [s*.67,-.08,s*.015]));
  const battery = part('battery','Batterie rechargeable',
    'Cette cellule lithium-polymère alimente le circuit audio et la liaison sans fil. Le câble traverse l’arceau pour rejoindre l’autre écouteur.',
    'Autonomie réduite, recharge incomplète ou extinctions imprévues.', [-1.53,-.49,-.04]);
  const board = part('board','Carte Bluetooth et audio',
    'La carte reçoit le signal Bluetooth, décode le son et amplifie le signal envoyé aux deux haut-parleurs.',
    'Appairage impossible, coupures de liaison ou absence de son sur les deux canaux.', [1.65,-.49,.02]);
  const shells = [-1,1].map((s,i)=>part('shell-'+(i?'r':'l'),'Coque '+(i?'droite':'gauche'),
    i ? 'La coque protège la carte électronique. Ses petits orifices laissent le son parvenir aux microphones.' :
      'La coque protège la batterie et forme le volume acoustique à l’arrière du haut-parleur.',
    i ? 'Coque fendue, orifices obstrués ou fixations cassées.' : 'Clips cassés ou vibrations parasites pendant l’écoute.', [s*2.77,-.19,s*.015]));
  const port = part('charging','Module USB-C',
    'Ce connecteur transmet l’énergie du chargeur au circuit qui contrôle la recharge de la batterie.',
    'Charge intermittente, prise desserrée ou connecteur endommagé.', [1.79,-1.20,.24]);
  const mat = (color,metalness=.1,roughness=.47,extra={}) => new T.MeshStandardMaterial({ color,metalness,roughness,...extra });
  const shell = mat(0xd4c6ac,.66,.34), bevel=mat(0xffe6bf,.86,.2), steel=mat(0xc9c7c2,.78,.24);
  const black = mat(0x181a1d,.28,.42), rubber = mat(0x313236,.16,.55), graphite=mat(0x535358,.72,.28);
  const hole = mat(0x08090c,.03,.84), thread = mat(0x635e56,.12,.6), copper=mat(0xde7837,.62,.32);
  const pcb = mat(0x11493d,.34,.48), trace=mat(0x568c6c,.4,.38), gold=mat(0xe7af4a,.65,.32);
  const red = mat(0xb32e21), orange=mat(0xef9330,.18,.53), mint=mat(0x65ead4,.13,.28,{emissive:0x28ad84});
  const pixels = new Uint8Array(128*128*4);
  let seed=404;
  for (let i=0; i<pixels.length; i+=4) {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    pixels[i] = pixels[i+1] = pixels[i+2] = seed>>>24;
    pixels[i+3]=255;
  }
  const grain = new T.DataTexture(pixels,128,128);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.generateMipmaps=true;
  grain.minFilter=T.LinearMipmapLinearFilter;
  grain.magFilter=T.LinearFilter;
  grain.repeat.set(8,3);
  grain.needsUpdate=true;
  const leather=mat(0x28272a,.03,.66,{bumpMap:grain,bumpScale:.014});
  const fabric=mat(0x17171a,0,.89,{bumpMap:grain,bumpScale:.023});

  function mesh(g, geo, m, x=0,y=0,z=0) {
    const o = new T.Mesh(geo,m);
    o.position.set(x,y,z);
    g.add(o);
    return o;
  }
  const cube=new T.BoxGeometry(), rounds=new Map();
  function box(g,m,x,y,z,w,h,d){
    const o=mesh(g,cube,m,x,y,z);
    o.scale.set(w,h,d);
    return o;
  }
  function cylinder(g,m,x,y,z,r,depth,n=32,axis='x'){
    if(!rounds.has(n)) rounds.set(n,new T.CylinderGeometry(1,1,1,n));
    const o=mesh(g,rounds.get(n),m,x,y,z);
    o.scale.set(r,depth,r);
    if(axis==='x') o.rotation.z=PI/2;
    if(axis==='z') o.rotation.x=PI/2;
    return o;
  }
  function wire(g,m,pts,r,n=24,sides=8,closed=false) {
    const path = new T.CatmullRomCurve3(pts.map(v=>vec(...v)),closed);
    return mesh(g,new T.TubeGeometry(path,n,r,sides,closed),m);
  }
  // Parametric surfaces let the seals, speaker housings and band share smooth, rounded contours.
  function skin(g,m,cols,rows,p,flip=false) {
    const a=[],uv=[],idx=[];
    for (let j=0;j<=rows;j++) for(let i=0;i<=cols;i++) {
      a.push(...p(i/cols,j/rows,j));
      uv.push(i/cols,j/rows);
      if(i===cols || j===rows) continue;
      const k=j*(cols+1)+i, b=k+cols+1;
      if(flip) idx.push(k,b,k+1,k+1,b,b+1);
      else idx.push(k,k+1,b,k+1,b+1,b);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(a,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setIndex(idx);
    geometry.computeVertexNormals();
    const nor=geometry.attributes.normal;
    for(let j=0;j<=rows;j++){
      const i=j*(cols+1),v=vec().fromBufferAttribute(nor,i).add(vec().fromBufferAttribute(nor,i+cols)).normalize();
      nor.setXYZ(i,v.x,v.y,v.z);
      nor.setXYZ(i+cols,v.x,v.y,v.z);
    }
    return mesh(g,geometry,m);
  }
  function oval(g,m,profile,ry=1,rz=.82,n=64){
    return skin(g,m,n,profile.length-1,(u,v,i)=>{
      const [x,r]=profile[i];
      return [x,r*ry*cos(TAU*u),r*rz*sin(TAU*u)];
    });
  }
  function ring(g,m,x,r,t,ry=1,rz=.82){
    const pts = Array.from({length:48},(_,i)=>[x,r*ry*cos(TAU*i/48),r*rz*sin(TAU*i/48)]);
    wire(g,m,pts,t,64,6,true);
  }
  const square = (a,b)=>Math.sign(a)*pow(abs(a),b);
  function arch(g,m,a,b,r,depth,width,centerY,exponent=.56,n=60){
    const edge=(u,t,k=1)=>{
      const rho=r+depth*square(cos(TAU*u),exponent)*k;
      return [rho*sin(t), centerY+rho*cos(t), width*square(sin(TAU*u),exponent)*(1-.18*abs(sin(t)))*k];
    };
    skin(g,m,20,n,(u,v)=>edge(u,a+(b-a)*v),b<a);
    skin(g,m,20,1,(u,v)=>edge(u,a,v),b<a);
    skin(g,m,20,1,(u,v)=>edge(u,b,1-v),b<a);
  }
  // Crown, edge piping and telescopic hardware
  arch(band,leather,-1.19,1.19,1.573,.09,.345,.30);
  arch(band,leather,-1.1,1.1,1.457,.105,.308,.30,.69);
  for(const s of [-1,1]){
    const seamPoints=Array.from({length:45},(_,i)=>{
      const a=(i/44-.5)*2.32;
      return [1.534*sin(a),.30+1.534*cos(a),s*.34*(1-.18*abs(sin(a)))];
    });
    wire(band,thread,seamPoints,.008,72,6);
    for(let i=0;i<53;i++){
      const a=(i-26)*.042;
      const o=box(band,thread,1.652*sin(a),.30+1.652*cos(a),s*.261*(1-.18*abs(sin(a))),.038,.008,.01);
      o.rotation.z=-a;
    }
    arch(band,shell,s*1.116,s*1.205,1.557,.105,.351,.30,.42,6);
    arch(band,bevel,s*1.12,s*1.135,1.557,.108,.354,.30,.42,2);
    arch(band,black,s*1.205,s*1.228,1.556,.089,.31,.30,.46,2);
    arch(hinges,steel,s*1.164,s*1.433,1.557,.049,.202,.30,.4,10);
    arch(hinges,graphite,s*1.227,s*1.415,1.605,.007,.111,.30,.56,6);
    for(let i=0;i<4;i++){
      const a=s*(1.24+.04*i);
      const o=box(hinges,black,1.612*sin(a),.30+1.612*cos(a),0,.008,.016,.069);
      o.rotation.z=-a;
    }
    arch(hinges,shell,s*1.388,s*1.484,1.557,.09,.258,.30,.47,6);
    cylinder(hinges,graphite,s*1.55,.443,0,.122,.319,36,'z');
    cylinder(hinges,bevel,s*1.55,.443,.153,.082,.04,32,'z');
    cylinder(hinges,black,s*1.55,.443,.171,.048,.01,32,'z');
  }

  for(const [i,s] of [-1,1].entries()){
    const cup=parent=>mount(parent,s);
    const cushion=cup(pads), ear=cup(drivers[i]), cap=cup(shells[i]), fork=cup(hinges);
    // Padded ear seal with a rippled inner edge, and an acoustic cloth screen.
    skin(cushion,leather,144,24,(u,v)=>{
      const t=TAU*u, a=TAU*v;
      const crinkle=(.009*sin(48*t+1.5*sin(11*t)+a)+.005*cos(34*t+4*a))*(1-.75*cos(a));
      const r=.793+(.226+crinkle)*square(cos(a),.71);
      return [-.363+(.216+crinkle)*square(sin(a),.77),r*1.04*cos(t),r*.865*sin(t)];
    });
    ring(cushion,black,-.317,1.018,.009,1.04,.865);
    ring(cushion,rubber,-.492,.592,.009,1.04,.865);
    oval(cushion,fabric,[[-.184,0],[-.202,.48],[-.202,.79],[-.165,.88],[-.151,.88],[-.151,0]]);
    oval(cushion,black,[[-.174,.65],[-.174,.963],[-.166,1],[-.133,1],[-.126,.965],[-.126,.65],[-.174,.65]]);
    for(let k=0;k<6;k++){
      const t = k*TAU/6;
      cylinder(cushion,graphite,-.123,.88*cos(t),.72*sin(t),.039,.016,12);
    }
    // Frame, acoustic vents, diaphragm and copper voice coil
    oval(ear,graphite,[[-.128,0],[-.128,.95],[-.115,.986],[-.094,1.006],[.078,1.006],[.12,.984],[.12,0]]);
    ring(ear,bevel,-.078,1.005,.009);
    ring(ear,black,.077,1.005,.015);
    cylinder(ear,black,.131,0,0,.612,.024,56);
    cylinder(ear,steel,.144,0,0,.535,.01,56);
    cylinder(ear,hole,.151,0,0,.496,.012,56);
    for(let k=0;k<24;k++){
      const a=TAU*k/24;
      const l=box(ear,rubber,.157,.396*cos(a),.396*sin(a),.022,.215,.035);
      l.rotation.x=a;
    }
    for(let j=0;j<4;j++) ring(ear,copper,.158+j*.005,.310-j*.018,.009,1,1);
    cylinder(ear,graphite,.166,0,0,.249,.023,48);
    cylinder(ear,steel,.177,0,0,.195,.01,48);
    cylinder(ear,black,.182,0,0,.073,.01);
    for(let k=0;k<8;k++){
      const a=TAU*k/8+.38;
      const y=.84*cos(a),z=.685*sin(a);
      cylinder(ear,black,.126,y,z,.048,.021,18);
      cylinder(ear,steel,.136,y,z,.031,.013,14);
      box(ear,hole,.144,y,z,.004,.01,.046);
      box(ear,hole,.144,y,z,.004,.046,.01);
    }
    for(const q of [-1,1]) {
      for(let k=-6;k<=6;k++){
        const a=k*.095;
        const l=box(ear,hole,.12,q*.768*cos(a),.65*sin(a),.014,.149,.028);
        l.rotation.x=q*a;
      }
    }
    cylinder(ear,rubber,-.129,0,0,.58,.015,56);
    for(let j=1;j<=7;j++){
      for(let k=0;k<j*6;k++){
        const a=TAU*k/(j*6);
        cylinder(ear,hole,-.138,.072*j*cos(a),.072*j*sin(a),.028,.008,7);
      }
    }
    wire(ear,copper,[[.172,0,.25],[.166,.16,.4],[.156,.45,.4],[.139,.59,.34]],.015);
    // Pivot arms cup both sides without crossing the face of the earcup.
    skin(fork,shell,20,52,(u,v)=>{
      const a=(v-.5)*PI;
      const r=.066*square(cos(TAU*u),.58);
      return [.099*cos(a)+.062*square(sin(TAU*u),.54),(1.073+r)*cos(a),(.946+r)*sin(a)];
    },true);
    for (const q of [-1,1]){
      cylinder(fork,shell,0,0,q*.915,.122,.224,36,'z');
      cylinder(fork,graphite,0,0,q*1.021,.088,.026,36,'z');
      cylinder(fork,steel,0,0,q*1.039,.054,.016,24,'z');
      box(fork,black,0,0,q*1.048,.012,.072,.004).rotation.z=.65;
    }
    // Deep-drawn outer shells with a diamond-cut rim and signature sound-wave mark.
    oval(cap,black,[[.109,.937],[.109,.992],[.145,1],[.171,.992],[.171,.938],[.109,.937]]);
    oval(cap,shell,[[.417,0],[.408,.59],[.366,.807],[.332,.879],[.23,.934],[.139,.938],[.139,1],
      [.195,1],[.262,.99],[.321,.965],[.377,.91],[.413,.852],[.442,.762],[.452,.71],
      [.452,.666],[.442,.663],[.442,.63],[.465,.621],[.481,.50],[.501,.29],[.507,0]]);
    ring(cap,bevel,.451,.681,.008);
    ring(cap,graphite,.448,.648,.009);
    for(const q of [-1,1]) {
      for(let k=-4;k<=4;k++){
        const a=.052*k;
        const vent=cylinder(cap,hole,.389,q*.865*cos(a),.709*sin(a),.014,.029,10);
        vent.rotation.y=-.035*k;
        vent.rotation.z=-q*.71;
      }
    }
    for(let k=-2;k<=2;k++){
      const h=[.112,.229,.342,.198,.102][k+2];
      const x=.507-.002*abs(k);
      const o=box(cap,black,x,0,k*.065,.009,h,.031);
      for(const q of [-1,1])cylinder(cap,black,x,q*h*.5,k*.065,.0155,.009,12);
    }
    if(s===1){
      for(let k=0;k<3;k++){
        const a=.859+k*.048;
        cylinder(cap,k===0?mint:hole,.296,-.978*cos(a),.802*sin(a),.013,.021,12,'z').rotation.x=PI-a;
      }
      const control=group(cap,.235,.451,.709);
      control.rotation.x=-.42;
      cylinder(control,graphite,0,0,0,.106,.096,32,'z');
      cylinder(control,bevel,0,0,.044,.091,.021,32,'z');
      for(let k=0;k<24;k++){
        const a=TAU*k/24;
        box(control,steel,.106*cos(a),.106*sin(a),.009,.01,.014,.063).rotation.z=a;
      }
    }
  }
  function mount(g,s) {
    const o = group(g,s*1.28,-.555,0);
    o.rotation.order='YXZ';
    o.rotation.z=-s*.16;
    o.rotation.y=-s*.145;
    o.scale.x=s;
    return o;
  }
  const circuit=mount(board,1),cell=mount(battery,-1),socket=mount(port,1);
  oval(circuit,pcb,[[.211,0],[.211,1],[.253,1],[.253,0]],.806,.639,56);
  const chip=(y,z,h,w)=>{
    box(circuit,black,.288,y,z,.056,h,w);
    box(circuit,rubber,.32,y,z,.011,h*.77,w*.77);
    cylinder(circuit,steel,.328,y+h*.29,z-w*.29,.009,.005,8);
    for (const s of [-1,1]){
      for(let k=1;k<8;k++){
        const t=k/8-.5;
        box(circuit,steel,.27,y+h*t,z+s*w*.51,.021,.012,.066);
        box(circuit,steel,.27,y+s*h*.51,z+w*t,.021,.066,.012);
      }
    }
  };
  chip(.128,.024,.335,.323);
  chip(-.322,-.196,.205,.144);
  chip(-.209,.244,.107,.131);
  for (const s of [-1,1]){
    for (let i=0;i<10;i++) {
      box(circuit,trace,.255,s*(.148+i*.023),s*.212,.008,.011,.352-i*.006);
      box(circuit,trace,.255,s*.172,s*(.396-i*.026),.008,.296,.01);
      box(circuit,i%3===0?black:gold,.266,s*.376,s*(.328-i*.039),.026,.072,.023);
      box(circuit,trace,.209,s*(.1+i*.039),s*.122,.005,.012,.522);
    }
    for (let i=0;i<6;i++){
      const z=s*(.241-.048*i);
      box(circuit,steel,.277,s*.48,z,.036,.092,.026);
      box(circuit,thread,.281,s*.48,z,.039,.046,.03);
      cylinder(circuit,gold,.255,s*(.116-.048*i),s*.514,.014,.013,9);
    }
    for (const q of [-1,1]){
      cylinder(circuit,gold,.251,s*.562,q*.352,.049,.018,20);
      cylinder(circuit,hole,.26,s*.562,q*.352,.028,.01,16);
    }
    cylinder(circuit,graphite,.291,.579,s*.158,.074,.08,24);
    cylinder(circuit,steel,.333,.579,s*.158,.064,.011,24);
    box(circuit,graphite,.342,.579,s*.158,.007,.013,.086);
  }
  box(circuit,black,.275,-.616,0,.036,.123,.286);
  for(let k=0;k<9;k++)box(circuit,gold,.302,-.631,(k-4)*.027,.03,.078,.018);
  box(circuit,graphite,.206,.012,-.016,.021,.256,.186);
  for(let k=0;k<8;k++)box(circuit,gold,.202,-.568,(k-4)*.046,.023,.109,.027);
  const jack=group(socket,.137,-.753,.31);
  jack.rotation.x=-.524;
  box(jack,pcb,0,.057,0,.051,.152,.371);
  box(jack,gold,.032,.164,0,.015,.133,.16);
  for(let k=0;k<6;k++)box(jack,copper,.043,.16,(k-2.5)*.025,.014,.129,.01);
  const capsule=(g,m,y,w,d,r)=>{
    box(g,m,0,y,0,2*r,d,w-2*r);
    for (const s of [-1,1])cylinder(g,m,0,y,s*(w/2-r),r,d,20,'y');
  };
  capsule(jack,black,-.078,.326,.113,.075);
  capsule(jack,steel,-.121,.283,.071,.054);
  capsule(jack,hole,-.157,.256,.009,.042);
  capsule(jack,graphite,-.163,.179,.008,.013);
  for(let k=0;k<8;k++)box(jack,gold,0,-.167,(k-3.5)*.019,.009,.005,.01);

  box(cell,rubber,.202,0,0,.042,1.22,.847);
  box(cell,steel,.293,-.057,0,.142,1.038,.821);
  box(cell,orange,.29,.49,0,.155,.157,.808);
  box(cell,orange,.29,-.55,0,.148,.06,.814);
  for(const s of [-1,1]){
    cylinder(cell,steel,.296,-.049,s*.403,.065,1.005,20,'y');
    box(cell,orange,.283,.491,s*.4,.16,.146,.052);
  }
  box(cell,black,.368,-.038,0,.012,.67,.638);
  for (let i=0;i<19;i++){
    const z=(i-9)*.026;
    box(cell,steel,.376,-.244,z,.005,.102,i%3===0?.007:.014);
  }
  for(const s of [-1,1])box(cell,steel,.377,.199,s*.208,.007,.019,.084);
  box(cell,steel,.377,.199,.208,.007,.084,.019);
  for(let j=0;j<4;j++)box(cell,thread,.377,.082-j*.054,.021*j,.007,.022,.534-j*.042);
  wire(cell,red,[[.28,.52,-.261],[.255,.654,-.243],[.267,.697,-.055],[.28,.615,.098]],.019);
  wire(cell,black,[[.28,.51,-.178],[.254,.596,-.107],[.241,.629,.075],[.28,.61,.19]],.021);
  box(cell,shell,.268,.596,.148,.092,.101,.16);

  // Adhesive pull strips and an orientation mark on the back of the battery pouch
  for (const s of [-1,1]){
    box(cell,black,.179,.023,s*.247,.009,1.04,.18);
    box(cell,orange,.171,-.477,s*.247,.011,.074,.148);
    box(cell,thread,.172,.247,s*.247,.006,.187,.023);
    for (const q of [-1,1]) box(cell,thread,.172,.313,s*.247+q*.029,.006,.084,.023).rotation.x=-q*.74;
  }
  // Batch within each part to retain part picking, while avoiding a draw call per fastener.
  const normalMatrix=new T.Matrix3(),vertex=vec();
  for (const {object} of parts) {
    object.updateMatrixWorld(true);
    const batches=new Map();
    object.traverse(o=>{
      if (!o.isMesh) return;
      if (!batches.has(o.material)) batches.set(o.material,[]);
      batches.get(o.material).push(o);
    });
    object.clear();
    for(const [m,batch] of batches) {
      const count=batch.reduce((n,o)=>n+o.geometry.attributes.position.count,0);
      const length=batch.reduce((n,o)=>n+o.geometry.index.count,0);
      const pos=new Float32Array(count*3), normals=new Float32Array(count*3);
      const texCoords=new Float32Array(count*2), indices=new Uint16Array(length);
      let base=0, next=0;
      for(const {geometry,matrixWorld} of batch){
        const {position,normal,uv}=geometry.attributes;
        normalMatrix.getNormalMatrix(matrixWorld);
        for(let k=0;k<position.count;k++){
          const address=(base+k)*3;
          vertex.fromBufferAttribute(position,k).applyMatrix4(matrixWorld).toArray(pos,address);
          vertex.fromBufferAttribute(normal,k).applyNormalMatrix(normalMatrix).toArray(normals,address);
        }
        texCoords.set(uv.array,base*2);
        const mirrored=matrixWorld.determinant()<0;
        const ids=geometry.index.array;
        for(let k=0;k<ids.length;k+=3){
          indices[next++]=base+ids[k];
          indices[next++]=base+ids[k+(mirrored?2:1)];
          indices[next++]=base+ids[k+(mirrored?1:2)];
        }
        base+=position.count;
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(pos,3));
      geo.setAttribute('normal',new T.BufferAttribute(normals,3));
      geo.setAttribute('uv',new T.BufferAttribute(texCoords,2));
      geo.setIndex(new T.BufferAttribute(indices,1));
      mesh(object,geo,m);
    }
  }
  return {parts,view:[.85,.37,1],target:[0,.174,0]};
}
