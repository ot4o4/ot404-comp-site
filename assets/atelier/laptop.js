// Original model. In the open position, the hinge is on the negative Z edge.
export function createDevice(THREE) {
  const T = THREE, parts = [], pi = Math.PI;
  function assembly(id, name, description, faults, offset) {
    const object = new T.Group();
    object.name = name;
    parts.push({ id, name, description, faults, offset, object });
    return object;
  }
  const metal = (color, metalness = .55, roughness = .37) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const shell = metal(0xa3afbb, .68, .32), edge = metal(0xd2d9dd, .75, .28);
  const gun = metal(0x444e5b), dark = metal(0x212932, .2), black = metal(0x06090d, .05);
  const key = metal(0x191d24, .1, .52), glass = metal(0x050608, .28, .18);
  const pcb = metal(0x154040, .26), chip = metal(0x14191e, .25, .5);
  const copper = metal(0xe38647, .74, .28), gold = metal(0xebba60, .65);
  const plastic = metal(0x242930, .04, .62), wool = metal(0x10151a, .02, .8);
  const gray = metal(0x747f86, .35), blue = metal(0x0e4580, .24);
  function painted(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'), width, height);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return new T.MeshBasicMaterial({ map });
  }
  const cube = new T.BoxGeometry(1, 1, 1);
  const wheel = new T.CylinderGeometry(1, 1, 1, 32);
  const disc = new T.CylinderGeometry(1, 1, 1, 10);
  function add(group, geometry, material, x, y, z, rx=0, ry=0, rz=0) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    group.add(mesh);
    return mesh;
  }
  function box(g, m, x, y, z, w, h, d, angle=0) {
    add(g, cube, m, x, y, z, 0, angle).scale.set(w,h,d);
  }
  function cylinder(g, m, x, y, z, r, h, rz=0) {
    add(g, r < .055 ? disc : wheel, m, x, y, z, 0, 0, rz).scale.set(r,h,r);
  }
  function outline(w, h, r) {
    const a = w/2, b = h/2;
    const s = new T.Shape();
    s.moveTo(-a+r,-b);
    s.lineTo(a-r,-b); s.quadraticCurveTo(a,-b,a,-b+r);
    s.lineTo(a,b-r); s.quadraticCurveTo(a,b,a-r,b);
    s.lineTo(-a+r,b); s.quadraticCurveTo(-a,b,-a,b-r);
    s.lineTo(-a,-b+r); s.quadraticCurveTo(-a,-b,-a+r,-b);
    return s;
  }
  const blanks = new Map();
  function plate(g,m,x,y,z,w,h,d,r,bevel=0) {
    const tag = [w,h,d,r,bevel].join('/');
    if (!blanks.has(tag)) {
      const shape = outline(w-2*bevel,d-2*bevel,r);
      const geo = new T.ExtrudeGeometry(shape,{
        depth:h-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,
        bevelThickness:bevel,bevelSegments:1,curveSegments:r>.05?5:2
      });
      geo.translate(0,0,bevel-h/2).rotateX(-pi/2);
      blanks.set(tag,geo);
    }
    return add(g,blanks.get(tag),m,x,y,z);
  }
  function decal(g, m, x, y, z, w, d, r=0, u=0, v=0, du=1, dv=1) {
    const geo = new T.ShapeGeometry(outline(w,d,r), r>.03 ? 5 : 2);
    const {uv,position} = geo.attributes;
    for (let i=0;i<uv.count;i++)
      uv.setXY(i,u + du * (.5+position.getX(i)/w),1-v - dv * (.5-position.getY(i)/d));
    add(g,geo,m,x,y,z,-pi/2);
  }
  function screw(g,x,y,z) {
    cylinder(g,gun,x,y,z,.028,.008);
    cylinder(g,edge,x,y+.005,z,.021,.004);
    box(g,dark,x,y+.008,z,.027,.001,.006,.48);
    box(g,dark,x,y+.008,z,.027,.001,.006,.48+pi/2);
  }

  const screen = assembly('display','Écran et charnières',
    'La dalle affiche l’image transmise par la carte mère. Sa nappe vidéo passe près des charnières qui maintiennent l’écran ouvert.',
    'Image qui disparaît selon l’angle, lignes colorées, dalle fissurée ou charnière qui résiste.', [-.66,1.49,-.83]);
  const lid = new T.Group();
  lid.position.set(0,.178,-1.118);
  lid.rotation.x=pi/2-.27;
  screen.add(lid);
  // The lid is built flat and then tilted around its own hinge axis.
  plate(lid,shell,0,0,-1.147,3.6,.071,2.294,.091,.015);
  plate(lid,glass,0,.033,-1.149,3.566,.014,2.259,.082,.004);
  const wallpaper = painted(1024,640,(ctx,w,h)=>{
    const fill = (colors,x0,y0,x1,y1) => {
      const gradient = ctx.createLinearGradient(x0,y0,x1,y1);
      colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));
      ctx.fillStyle = gradient;
    };
    fill(['#133592','#208dff','#79effc','#feedd5','#fd9369'],.71*w,0,.83*w,h);
    ctx.fillRect(0,0,w,h);
    const fold=(path, colors, ...xy)=>{
      const p = new Path2D(path);
      fill(colors,...xy);
      ctx.fill(p);
    };
    fold('M-8 340 C340 290 280 99 739 -10 H-8Z',
      ['#0a144a','#114ec9','#37c7ff'],180,0,240,258);
    fold('M-8 330 C416 356 404 22 943 -12 L1040 -12 V650 H-8Z',
      ['#adf8fd','#1cbbff','#1365ee','#1424a0','#090e45'],450,124,653,469);
    fold('M-8 410 C330 438 550 240 751 138 S973 68 1040 101 V650 H-8Z',
      ['#1f52e2','#130c44','#302582','#776bf3','#c8caff'],570,195,798,510);
    fold('M-8 589 C457 533 672 94 1040 134 V650 H-8Z',
      ['#ffeecc','#ff9766','#f04a61','#9b2470','#3b1053'],587,222,737,477);
    fold('M-8 635 C340 635 530 415 1040 287 V650 H-8Z',
      ['#fff2b9','#ff875b','#eb395b','#8b1a6a'],650,384,727,643);
    fold('M368 650 C737 560 792 397 1040 384 V650Z',
      ['#fe7163','#bb225b','#450e4a'],768,450,904,624);
  });
  decal(lid,wallpaper,0,.041,-1.169,3.456,2.126,.045);
  cylinder(lid,gun,0,.041,-2.256,.013,.003);
  cylinder(lid,blue,0,.044,-2.256,.007,.003);
  plate(lid,gun,0,-.036,-1.15,.38,.003,.38,.085);
  for (const s of [-1,1]) {
    cylinder(screen,gun,s*1.316,.181,-1.106,.062,.52,pi/2);
    cylinder(screen,edge,s*1.316,.181,-1.106,.064,.42,pi/2);
  }

  const deck = assembly('keyboard','Clavier et pavé tactile',
    'Les touches et le pavé tactile transmettent les frappes, les gestes et les clics à la carte mère par des nappes souples.',
    'Touches inactives, lettres qui se répètent ou pointeur qui ne répond plus.', [-.85,1.21,-.36]);
  plate(deck,shell,0,.147,0,3.6,.045,2.4,.111,.01);
  plate(deck,gun,0,.171,.673,1.45,.004,.934,.051);
  plate(deck,shell,0,.173,.673,1.429,.004,.913,.044);
  plate(deck,gun,0,.17,-.5,2.967,.009,1.302,.052,.003);
  plate(deck,black,0,.174,-.5,2.946,.004,1.279,.038);
  const rows = [
    ['esc','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12','◉'],
    ['²','1','2','3','4','5','6','7','8','9','0',')','=','⌫'],
    ['⇥','A','Z','E','R','T','Y','U','I','O','P','^','$','↵'],
    ['⇪','Q','S','D','F','G','H','J','K','L','M','%','*'],
    ['⇧','<','W','X','C','V','B','N',',',';',':','!','⇧'],
    ['fn','ctrl','alt','cmd',' ','cmd','alt','◀','▲','▶']
  ];
  const widths = [
    [1.5,...Array(12).fill(1),1.5],
    [...Array(13).fill(1),2],
    [1.5,...Array(12).fill(1),1.5],
    [1.8,...Array(11).fill(1),2.2],
    [1.4,...Array(11).fill(1),2.6],
    [1,1,1,1.25,5.5,1.25,1,1,1,1]
  ];
  const keys = painted(1536,768,(ctx,w,h)=>{
    ctx.fillStyle='#191c23';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#eceff2';ctx.textAlign='center';ctx.textBaseline='middle';
    rows.forEach((row,i)=>{
      let left=0;
      row.forEach((name,j)=>{
        const n=widths[i][j];
        ctx.font=(i===0||name.length>1?'24':'32')+'px sans-serif';
        ctx.fillText(name,w*(left+n/2)/15,h*(i+.5)/6);
        left+=n;
      });
    });
  });
  rows.forEach((row,i)=>{
    let left=0;
    row.forEach((name,j)=>{
      const n=widths[i][j],x=(left+n/2-7.5)*.193, z=-1.031+.203*i;
      const w=n*.193-.012, d=i===0?.165:.19;
      plate(deck,key,x,.186,z,w,.023,d,.022,.005);
      decal(deck,keys,x,.198,z,w-.01,d-.01,.018,left/15,i/6,n/15,1/6);
      left+=n;
    });
  });
  const perforations = painted(80,512,(ctx,w,h)=>{
    ctx.fillStyle='#222831';
    for(let y=4;y<h;y+=7)
      for(let x=4;x<w;x+=7){
        ctx.beginPath();ctx.arc(x,y,1.9,0,2*pi);ctx.fill();
      }
  });
  perforations.transparent=true;
  for(const s of [-1,1]){
    decal(deck,perforations,s*1.638,.17,-.5,.197,1.219,.014);
    box(deck,copper,s*.435,.122,-.065,.263,.005,.37);
    box(deck,black,s*.435,.117,-.228,.283,.007,.04);
  }

  const board = assembly('motherboard','Carte mère',
    'La carte mère relie le processeur, la mémoire vive et les autres composants. Ses circuits distribuent aussi les différentes tensions d’alimentation.',
    'Démarrage impossible, arrêts soudains, redémarrages en boucle ou écran noir.', [.595,-.57,-.01]);
  plate(board,pcb,-.132,.05,-.597,1.684,.023,1.056,.063,.003);
  for(const s of [-1,1]) {
    plate(board,pcb,s*1.33,.05,-.178,.83,.023,.216,.035);
    for(let i=0;i<6;i++)
      box(board,gold,s*(.779+i*.019),.065,-.178,.009,.005,.195);
  }
  plate(board,pcb,-1.66,.05,-.614,.18,.023,.932,.035);
  plate(board,pcb,.80,.05,-.21,.395,.023,.28,.035);
  // Processor, RAM, coils and connectors.
  plate(board,gun,-.123,.074,-.653,.522,.021,.425,.026);
  plate(board,edge,-.123,.089,-.653,.387,.014,.32,.021);
  plate(board,chip,-.123,.098,-.653,.24,.008,.208,.017);
  for (let i=0;i<4;i++){
    box(board,chip,-.682+i*.266,.078,-.317,.235,.028,.146);
    box(board,chip,.309+(i%2)*.182,.078,-.505-Math.floor(i/2)*.23,.15,.026,.194);
    box(board,gun,-.81+i*.114,.079,-.948,.095,.033,.116);
    box(board,gray,-.81+i*.114,.096,-.948,.081,.004,.096);
  }
  for (let i=0;i<9;i++) {
    box(board,chip,-.806,.074,-.473-i*.04,.131,.021,.028);
    box(board,gold,-.677,.067,-.473-i*.04,.056,.007,.026);
    box(board,gray,-.55,.075,-.473-i*.04,.119,.024,.025);
    box(board,copper,-.34+i*.096,.065,-.948,.082,.007,.082);
    box(board,chip,-.34+i*.096,.077,-.948,.076,.02,.076);
  }
  for (let i=0;i<24;i++) {
    const x=-.768+i*.051;
    box(board,gold,x,.066,-.194,.025,.009,.03);
    box(board,gray,x,.067,-1.058,.037,.013,.045);
  }
  for (const s of [-1,1]){
    for (const x of [.897,1.708]) screw(board,x*s,.064,-.155);
    for (let i=0;i<7;i++){
      box(board,chip,(1.011+i*.092)*s,.076,-.19,.068,.023,.106);
      box(board,gray,(1.011+i*.092)*s,.072,-.11,.058,.015,.016);
    }
  }
  for(const x of [-.901,.62]) screw(board,x,.064,-1.033);
  for (const x of [-.546,.258]) {
    box(board,black,x,.076,-.123,.315,.025,.067);
    for(let i=0;i<12;i++) box(board,gold,x-.131+i*.024,.09,-.113,.012,.004,.032);
  }
  for(const z of [-.936,-.696,-.456]) box(board,edge,-1.68,.085,z,.155,.049,.142);

  const cooling = assembly('cooling','Refroidissement',
    'Le caloduc en cuivre transfère la chaleur du processeur aux ailettes. Les deux ventilateurs expulsent ensuite l’air chaud.',
    'Souffle permanent, grincement, baisse de performances ou extinction en pleine utilisation.',[-2.343,.243,1.999]);
  for(const s of [-1,1]) {
    const cx = 1.26*s, cz = -.718;
    plate(cooling,gun,cx,.055,cz,.569,.03,.637,.15,.005);
    cylinder(cooling,black,cx,.071,cz,.27,.018);
    for(let i=0;i<24;i++) {
      const a=i*pi/12;
      box(cooling,gun,cx+.17*Math.cos(a),.092,cz-.17*Math.sin(a),.175,.027,.023,a+.47);
    }
    cylinder(cooling,black,cx,.099,cz,.114,.035);
    cylinder(cooling,gun,cx,.118,cz,.061,.004);
    box(cooling,black,cx,.086,-1.061,.553,.063,.121);
    for(let i=0;i<24;i++)
      box(cooling,copper,cx-.265+.023*i,.121,-1.061,.009,.006,.116);
    const pipe = new T.CatmullRomCurve3([
      new T.Vector3(-.123,.113,-.65),
      new T.Vector3(.46*s,.113,-.65),
      new T.Vector3(.714*s,.113,-.74),
      new T.Vector3(.922*s,.113,-1.032),
      new T.Vector3(1.23*s,.113,-1.05)
    ]);
    const tube = new T.TubeGeometry(pipe,24,.046,8,false);
    tube.scale(1,.21,1);
    add(cooling,tube,copper,0,.089,0);
    screw(cooling,cx+.23*s,.071,-.465);
    screw(cooling,cx-.23*s,.071,-.465);
  }
  plate(cooling,copper,-.123,.106,-.651,.419,.011,.347,.04);
  plate(cooling,gun,-.123,.118,-.651,.221,.008,.293,.014);
  for(const s of [-1,1])
    for(const z of [-.757,-.548]) screw(cooling,-.123+.16*s,.113,z);

  const storage = assembly('ssd','Stockage SSD',
    'Ce module de mémoire flash conserve le système, les applications et les fichiers, même lorsque le portable est éteint.',
    'Disque introuvable, démarrage bloqué ou erreurs à l’ouverture de fichiers.',[2.218,-.33,.55]);
  plate(storage,blue,1.228,.097,-.175,.747,.012,.192,.016);
  for(let i=0;i<14;i++)
    box(storage,gold,.851,.097,-.256+i*.012,.066,.012,.008);
  for(let i=0;i<3;i++)
    box(storage,chip,.986+i*.175,.109,-.175,.151,.015,.152);
  for(let i=0;i<6;i++)
    box(storage,gray,1.477,.11,-.244+i*.027,.055,.015,.016);
  cylinder(storage,gold,1.571,.105,-.175,.029,.003);
  screw(storage,1.571,.107,-.175);

  const battery = assembly('battery','Batterie',
    'Les cellules lithium-polymère alimentent le portable sans chargeur. Un circuit contrôle la charge et mesure la quantité d’énergie restante.',
    'Autonomie réduite, extinction dès que le câble est débranché ou pavé tactile soulevé par une batterie gonflée.',[-.677,-.54,1.363]);
  plate(battery,black,0,.041,.541,2.712,.026,1.133,.061,.008);
  for(let i=0;i<5;i++){
    const x=(i-2)*.526;
    plate(battery,plastic,x,.078,.58,.513,.064,.989,.04,.013);
    plate(battery,dark,x,.109,.58,.459,.004,.929,.03);
  }
  box(battery,pcb,0,.067,.025,2.455,.019,.072);
  box(battery,gun,.258,.078,-.035,.311,.027,.143);
  for(let i=0;i<28;i++) box(battery,i%4 ? gray:chip,-1.169+i*.047,.084,.023,.029,.016,.041);
  const safety = painted(384,480,(ctx,w,h)=>{
    ctx.fillStyle='#212932';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#c5cace';ctx.textAlign='center';
    ctx.font='bold 66px sans-serif';ctx.fillText('Li-ion',w/2,99);
    ctx.font='34px sans-serif';ctx.fillText('POLYMER',w/2,148);
    ctx.font='48px sans-serif';ctx.fillText('♻   CE',w/2,266);
    ctx.fillRect(31,309,322,3);
    for(let i=0;i<45;i++)ctx.fillRect(33+i*7,333,2+(i*17)%5,66);
  });
  decal(battery,safety,0,.112,.58,.363,.452,.01);
  for(const s of [-1,1]){
    screw(battery,1.311*s,.051,.055);
    screw(battery,1.311*s,.051,1.042);
  }

  const speakers = assembly('speakers','Haut-parleurs',
    'Les transducteurs de gauche et de droite font vibrer une membrane. Chaque enceinte compacte amplifie les basses fréquences.',
    'Son qui grésille, volume très faible ou silence sur un seul côté.', [-.677,-.54,1.363]);
  for(const s of [-1,1]){
    const x=1.55*s;
    plate(speakers,wool,x,.067,.553,.332,.073,1.091,.113,.012);
    for (const z of [.292,.75]) {
      cylinder(speakers,gun,x,.101,z,.133,.019);
      cylinder(speakers,black,x,.111,z,.113,.012);
      cylinder(speakers,gray,x,.117,z,.064,.006);
    }
    screw(speakers,x,.103,.081);
    screw(speakers,x,.103,1.006);
  }

  const ports = assembly('ports','Carte des connecteurs',
    'La carte latérale regroupe des ports USB et une prise audio. Un câble plat les relie à la carte mère.',
    'Accessoires non reconnus, faux contact ou prise casque muette.',[1.458,.38,.02]);
  plate(ports,pcb,1.672,.052,-.681,.179,.022,.891,.022);
  for(const z of [-.973,-.673]){
    box(ports,edge,1.685,.085,z,.167,.061,.183);
    box(ports,black,1.769,.085,z,.012,.041,.139);
    box(ports,blue,1.774,.082,z,.012,.015,.122);
  }
  for(let i=0;i<8;i++) box(ports,chip,1.663,.069,-.513+.028*i,.085,.012,.014);
  cylinder(ports,gun,1.692,.084,-.269,.041,.182,pi/2);
  cylinder(ports,black,1.779,.084,-.269,.031,.019,pi/2);
  box(ports,copper,1.337,.033,-.352,.613,.006,.082);
  box(ports,black,1.033,.042,-.352,.064,.019,.103);

  const base = assembly('chassis','Châssis inférieur',
    'La coque protège les circuits, maintient les fixations et guide l’air vers les ventilateurs grâce à ses ouvertures.',
    'Coque fissurée, châssis déformé, vis desserrées ou grilles d’aération obstruées.', [.331,-2.928,-.121]);
  plate(base,shell,0,.014,0,3.6,.029,2.4,.109,.011);
  const rim = outline(3.6,2.4,.111);
  rim.holes.push(outline(3.533,2.333,.088));
  const wall = new T.ExtrudeGeometry(rim,{depth:.1,bevelEnabled:false,curveSegments:5});
  add(base,wall,shell,0,.025,0,-pi/2);
  plate(base,gun,0,.03,0,3.478,.003,2.259,.072);
  for(const s of [-1,1]){
    for(const z of [1.023,-1.023]) {
      cylinder(base,black,s*1.62,-.012,z,.078,.027);
      screw(base,s*1.595,.057,z);
    }
    for(let i=0;i<25;i++) {
      box(base,black,(1.566-i*.025)*s,.079,-1.2,.013,.061,.005);
      box(base,black,(1.505-i*.021)*s,-.002,-.718,.009,.007,.388);
    }
    for (const z of [-1.048,0,1.048]) {
      cylinder(base,gold,s*1.733,.04,z,.032,.024);
      cylinder(base,black,s*1.733,.053,z,.012,.004);
    }
  }
  function socket(s,z,d){
    const port=plate(base,black,s*1.801,.085,z,.042,.005,d,.02);
    port.rotation.z=-s*pi/2;
    box(base,gun,s*1.805,.083,z,.003,.011,d-.036);
  }
  for(const z of [-.936,-.696,-.456]) socket(-1,z,.124);
  for(const z of [-.973,-.673]) socket(1,z,.143);
  cylinder(base,black,1.801,.082,-.269,.027,.005,pi/2);
  plate(base,gun,0,.088,1.199,.528,.073,.006,.002);
  box(base,shell,0,.065,1.201,.524,.025,.003);

  // Batch the small mechanical details by material within each independently
  // detachable assembly. No extra dependency and no per-key draw calls.
  for(const {object} of parts){
    const batches=new Map();
    object.updateMatrixWorld(true);
    object.traverse(mesh=>{
      if(!mesh.isMesh) return;
      const m = mesh.material;
      if(!batches.has(m)) batches.set(m,[]);
      batches.get(m).push(mesh);
    });
    object.clear();
    for (const [material,meshes] of batches){
      const merged=new T.BufferGeometry();
      let vertices=0, indices=0;
      for (const {geometry} of meshes){
        vertices+=geometry.attributes.position.count;
        indices+=geometry.index?.count ?? geometry.attributes.position.count;
      }
      const positions=new Float32Array(vertices*3), normals=new Float32Array(vertices*3);
      const uvs=material.map ? new Float32Array(vertices*2):null;
      const faces=vertices>65535 ? new Uint32Array(indices) : new Uint16Array(indices);
      let cursor=0, face=0;
      for(const {geometry,matrixWorld} of meshes){
        const copy=geometry.clone().applyMatrix4(matrixWorld);
        positions.set(copy.attributes.position.array,3*cursor);
        normals.set(copy.attributes.normal.array,3*cursor);
        if(uvs) uvs.set(copy.attributes.uv.array,cursor*2);
        const idx=copy.index;
        const count=copy.attributes.position.count;
        if(idx){
          for(let i=0;i<idx.count;i++) faces[face++]=cursor+idx.getX(i);
        } else {
          for(let i=0;i<count;i++) faces[face++]=cursor+i;
        }
        cursor+=count;
        copy.dispose();
      }
      merged.setAttribute('position',new T.BufferAttribute(positions,3));
      merged.setAttribute('normal',new T.BufferAttribute(normals,3));
      if(uvs) merged.setAttribute('uv',new T.BufferAttribute(uvs,2));
      merged.setIndex(new T.BufferAttribute(faces,1));
      object.add(new T.Mesh(merged,material));
    }
  }
  return {parts, view:[3.5,3.9,6.5],target:[0,.86,-.15]};
}
