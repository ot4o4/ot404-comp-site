// Portable console, modelled in three independent layers along the Z axis.
export function createDevice(T) {
  const parts = [], tau = 2 * Math.PI;
  let seed = 715;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function part(id, name, description, faults, offset) {
    const object = new T.Group();
    object.name = name;
    parts.push({ id, name, description, faults, object, offset });
    return object;
  }
  function graphic(w, h, draw, lit = true) {
    if (typeof document === 'undefined') return paint(0x292349);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'), w, h);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return lit ? new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
      : new T.MeshBasicMaterial({ map });
  }
  const paint = (color, metalness = .13, roughness = .4) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const blue = paint(0x1747db, .22, .35), deepBlue = paint(0x102269, .35),
    black = paint(0x0b0e17, .08), graphite = paint(0x242938, .45, .34),
    keys = paint(0x1d2030, .1, .38), edge = paint(0x53596a, .67, .29),
    silver = paint(0xb9c1c9, .78, .3), gold = paint(0xf7b746, .58),
    board = paint(0x06554e), trace = paint(0x35937c), copper = paint(0xd57d4b, .7),
    flex = paint(0xc07519), rubber = paint(0x252832, 0, .73),
    grey = paint(0x9297a4), light = paint(0xb9e1ff), battery = paint(0x333642, .22, .48);
  function mesh(g, geometry, mat, x, y, z) {
    const m = new T.Mesh(geometry, mat);
    m.position.set(x,y,z);
    g.add(m);
    return m;
  }
  function box(g, mat, w, h, d, x, y, z) {
    return mesh(g, new T.BoxGeometry(w,h,d), mat, x,y,z);
  }
  // Asymmetric radii give each controller a soft outside edge and a straight rail.
  function round(g, mat, w, h, d, x, y, z, r=.06, bevel=.009, right=r) {
    const a=w/2-bevel,b=h/2-bevel,l=Math.max(.001,r-bevel),k=Math.max(.001,right-bevel);
    const shape = new T.Shape();
    shape.moveTo(-a+l, -b);
    shape.lineTo(a-k, -b); shape.absarc(a-k,-b+k,k,-tau/4,0);
    shape.lineTo(a,b-k); shape.absarc(a-k,b-k,k,0,tau/4);
    shape.lineTo(-a+l,b); shape.absarc(-a+l,b-l,l,tau/4,tau/2);
    shape.lineTo(-a,-b+l); shape.absarc(-a+l,-b+l,l,tau/2,3*tau/4);
    const size=Math.max(r,right);
    const geo = new T.ExtrudeGeometry(shape,{depth:d-2*bevel,bevelEnabled:!!bevel,
      bevelThickness:bevel,bevelSize:bevel,bevelSegments:bevel>.025?3:1,curveSegments:size>.19?6:size>.06?3:2});
    geo.translate(0,0,-d/2+bevel);
    return mesh(g,geo,mat,x,y,z);
  }
  function disc(g,mat,r,d,x,y,z,segments=32) {
    const m=mesh(g,new T.CylinderGeometry(r,r,d,segments),mat,x,y,z);
    m.rotation.x=tau/4;
    return m;
  }
  function rim(g,mat,r,t,x,y,z) {
    return mesh(g,new T.TorusGeometry(r,t,6,40),mat,x,y,z);
  }
  function decal(g,mat,w,h,x,y,z) {
    return mesh(g,new T.PlaneGeometry(w,h),mat,x,y,z);
  }
  function screw(g,x,y,z) {
    disc(g,edge,.037,.012,x,y,z,12);
    box(g,black,.046,.009,.003,x,y,z+.006).rotation.z=.54;
    box(g,black,.046,.009,.003,x,y,z+.006).rotation.z=2.11;
  }
  function stripe(g,mat,x1,y1,x2,y2,z,w=.009,d=.005) {
    const obj=box(g,mat,Math.hypot(y2-y1,x2-x1),w,d,(x1+x2)/2,(y1+y2)/2,z);
    obj.rotation.z=Math.atan2(y2-y1,x2-x1);
  }
  const screen = part('screen','Écran tactile','La dalle affiche le jeu. Une couche tactile indépendante détecte les gestes du doigt.',
    'Image striée, vitre fissurée ou zones qui ne répondent plus au toucher.', [-.55,-1.20,1.96]);
  round(screen,graphite,3.36,1.996,.062,0,0,.142,.116,.016);
  round(screen,paint(0x080910,.27,.17),3.318,1.956,.02,0,0,.18,.095,.008);
  const wallpaper = graphic(1280,720,(ctx,w,h)=>{
    const gradient = (y,Y,colors)=>{
      const f=ctx.createLinearGradient(0,y,0,Y);
      colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));
      return f;
    };
    const circle=(x,y,r,c)=>{
      ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    };
    ctx.fillStyle=gradient(0,450,['#2329a1','#7431ba','#f14c88','#ff945c','#ffcd93']);
    ctx.fillRect(0,0,w,h);
    for(let i=0;i<110;i++)circle(w*random(),250*random(),random()*1.6,'#fffbf3af');
    const glow=ctx.createRadialGradient(765,277,108,765,277,360);
    glow.addColorStop(0,'#ff9c51a6');glow.addColorStop(1,'#ff8d4200');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    circle(765,277,139,gradient(133,410,['#fffde8','#ffe896','#ffac73']));
    for(let i=0;i<25;i++){
      ctx.fillStyle='#ffe0b843';
      ctx.fillRect(random()*w,150+random()*205,random()*290,1+random()*5);
    }
    function ridge(points, color, rough=3, end=h){
      ctx.fillStyle=color; ctx.beginPath();ctx.moveTo(0,end);
      for(let i=0;i<points.length-1;i++){
        const [x,y]=points[i],[X,Y]=points[i+1];
        for(let j=x;j<X;j+=5)ctx.lineTo(j,y+(Y-y)*(j-x)/(X-x)+random()*rough);
      }
      ctx.lineTo(w,points.at(-1)[1]);ctx.lineTo(w,end);ctx.closePath();ctx.fill();
    }
    ridge([[0,197],[176,281],[340,231],[506,322],[571,298],[736,370],[841,337],[885,345],[1060,252],[1280,283]],'#e86476',5);
    ridge([[0,290],[196,217],[452,367],[592,338],[748,411],[901,360],[960,374],[1150,281],[1280,219]],'#b43c78',7);
    ridge([[0,220],[198,311],[340,303],[553,413],[738,441],[956,405],[1082,343],[1128,357],[1280,276]],gradient(255,445,['#52216b','#e04c7d']),7);
    ctx.fillStyle=gradient(447,h,['#ff9870','#fb5a8b','#a337b1','#3424a6']);ctx.fillRect(0,447,w,h-447);
    for(let i=0;i<210;i++){
      ctx.fillStyle=i%2?'#ffd698ad':'#fff9d9a6';
      const y=450+random()*210;
      ctx.fillRect(765+(random()-.6)*(y-339),y,3+random()*64,random()*4);
    }
    ridge([[0,268],[137,332],[246,336],[419,444],[657,489],[888,492],[1053,431],[1114,370],[1280,318]],'#64247e',9,497);
    ridge([[0,357],[231,443],[397,507],[584,550],[841,556],[1032,493],[1280,424]],'#331764',6,558);
    ridge([[0,414],[208,498],[430,620],[742,712],[947,604],[1129,566],[1280,487]],'#14134d',8);
    for(let i=0;i<125;i++){
      let x=random()*w, y=x<700?449+x*.43:1020-x*.41;
      let s=(.45+random())*Math.abs(x-744)/6;
      ctx.fillStyle='#14134d';ctx.fillRect(x-2,y-s,4,s+12);
      for(let j=0;j<6;j++){
        const top=y-s+j*s*.129,half=s*(.067+j*.022);
        ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x-half,top+.39*s);ctx.lineTo(x+half,top+.39*s);ctx.fill();
      }
    }
  },false);
  decal(screen,wallpaper,3.10,1.744,0,0,.191);
  disc(screen,edge,.023,.004,.015,.932,.192);
  disc(screen,deepBlue,.015,.005,.015,.932,.194);
  round(screen,black,2.99,1.73,.018,0,0,.105,.045,.004);
  box(screen,flex,.28,.225,.009,.64,-.729,.094);
  box(screen,gold,.25,.032,.01,.64,-.632,.09);
  for(const side of [-1,1]) {
    const left=side<0;
    const g=part(left?'left':'right', left?'Manette gauche':'Manette droite',
      left?'Le stick analogique mesure la direction et l’inclinaison. La croix envoie des commandes directionnelles précises.'
        :'Les boutons d’action et le second stick transmettent les commandes à la console par le rail de connexion.',
      left?'Déplacement involontaire du personnage, croix insensible ou manette déconnectée.'
        :'Boutons qui restent enfoncés, mouvements de caméra involontaires ou perte de connexion.',
      [1.83*side,-.06*side,-.46*side]);
    const x=2.203*side, r=left?.386:.085, rr=left?.085:.386;
    round(g,deepBlue,1.008,1.973,.303,x,0,.002,r,.065,rr);
    round(g,blue,1.012,1.984,.203,x,0,.096,r,.062,rr);
    round(g,blue,1.012,1.984,.223,x,0,-.131,r,.079,rr);
    round(g,deepBlue,.63,1.45,.153,x+.139*side,-.174,-.254,.309,.067);
    round(g,blue,.616,1.44,.155,x+.14*side,-.171,-.266,.305,.068);
    const rail=side*1.69;
    box(g,graphite,.046,1.768,.26,rail,0,-.016);
    box(g,silver,.047,1.421,.13,rail,0,-.046);
    for(let i=0;i<9;i++)box(g,gold,.05,.024,.092,rail,-.607+i*.044,-.042);
    for(const a of [-1,1])disc(g,graphite,.033,.012,x-.312*side,a*.789,-.245,12);
    // Shoulder triggers, outer shells and the two-axis thumb controls.
    round(g,keys,.71,.259,.237,x+.028*side,.871,-.139,left?.124:.052,.04,left?.052:.124);
    round(g,graphite,.722,.155,.102,x+.029*side,.932,.002,left?.074:.034,.031,left?.034:.074);
    const y=left?.394:-.272, u=left?-.27:.391;
    disc(g,deepBlue,.256,.028,x,y,.199);
    rim(g,light,.231,.009,x,y,.216);
    disc(g,black,.218,.042,x,y,.22);
    disc(g,edge,.109,.128,x,y,.285);
    disc(g,keys,.196,.044,x,y,.341);
    disc(g,rubber,.201,.037,x,y,.372);
    rim(g,black,.17,.027,x,y,.391);
    rim(g,edge,.133,.004,x,y,.392);
    if(left) {
      for(const [w,h] of [[.184,.548],[.548,.184]]){
        round(g,deepBlue,w+.042,h+.042,.025,x,u,.202,.052,.008);
        round(g,keys,w,h,.067,x,u,.241,.03,.015);
      }
      const arrow=new T.Shape();
      arrow.moveTo(-.039,0);arrow.lineTo(0,.043);arrow.lineTo(.039,0);arrow.closePath();
      for(let j=0;j<4;j++){
        const a=j*tau/4;
        mesh(g,new T.ShapeGeometry(arrow),grey,x-.182*Math.sin(a),u+.182*Math.cos(a),.276).rotation.z=a;
      }
    } else {
      const labels=['A','X','Y','B'];
      for(let j=0;j<4;j++){
        const a=j*tau/4,bx=x+Math.cos(a)*.226,by=u+Math.sin(a)*.226;
        disc(g,deepBlue,.126,.017,bx,by,.202);
        disc(g,black,.112,.032,bx,by,.225);
        disc(g,keys,.106,.047,bx,by,.256);
        rim(g,keys,.096,.009,bx,by,.276);
        const label=graphic(64,64,ctx=>{
          ctx.font='bold 52px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
          ctx.fillStyle=['#ff966f','#8edcff','#ffcf65','#76efd4'][j];
          ctx.fillText(labels[j],32,35);
        });
        decal(g,label,.15,.15,bx,by,.282);
      }
    }
    const bx=x-.269*side;
    round(g,graphite,.202,.094,.039,bx,.787,.208,.046,.012);
    box(g,light,.09,.015,.006,bx,.787,.23);
    if(!left)box(g,light,.015,.089,.006,bx,.787,.23);
    disc(g,deepBlue,.105,.015,bx,-.738,.203);
    disc(g,keys,.088,.028,bx,-.738,.223);
    if(left)round(g,grey,.064,.064,.004,bx,-.738,.239,.012,0);
    else rim(g,light,.042,.008,bx,-.738,.238);
    for(let j=0;j<4;j++)disc(g,j===0?light:deepBlue,.015,.009,x+.079*side+(j-1.5)*.067,-.737,.198,10);
  }
  const shell=part('shell','Coque arrière','Elle protège les circuits, maintient les rails des manettes et guide l’air vers les ouvertures de ventilation.',
    'Coins fissurés, fixations cassées et grilles obstruées.',[.55,1.20,-1.96]);
  round(shell,graphite,3.355,1.99,.073,0,0,-.145,.117,.033);
  // The inner frame surrounds a recessed bed, leaving the electronics visible.
  round(shell,black,3.245,1.867,.036,0,0,-.118,.092,.015);
  for (const side of [-1,1]) {
    box(shell,graphite,.057,1.802,.234,1.65*side,0,-.003);
    box(shell,graphite,3.12,.052,.234,0,.965*side,-.003);
    for(const y of [-.822,.822]) {
      disc(shell,graphite,.077,.16,1.538*side,y,-.045);
      screw(shell,1.538*side,y,.04);
    }
    box(shell,edge,.016,1.76,.181,1.679*side,0,-.01);
    round(shell,graphite,.084,1.575,.108,side*1.59,0,-.054,.039,.012);
    for(let i=0;i<13;i++)round(shell,black,.036,.25,.008,side*(.781+i*.049),.597,-.184,.016,0);
    for(let i=0;i<6;i++)round(shell,black,.246,.023,.009,1.453*side,-.773+.046*i,-.184,.01,0);
    for(let j=0;j<3;j++) {
      const x=side*(.128+j*.436);
      round(shell,graphite,.165,1.513,.021,x,0,-.095,.055,.005);
    }
  }
  for(let i=0;i<17;i++)box(shell,black,.032,.012,.122,.473+i*.052,.993,-.013);
  for(let i=0;i<2;i++)round(shell,edge,.231,.055,.085,-.871+i*.253,1.001,-.048,.025,.017);
  round(shell,black,.165,.048,.085,-1.297,1.002,-.048,.024,.018);
  round(shell,black,2.812,.631,.018,0,-.562,-.189,.059,.008);
  round(shell,graphite,2.784,.596,.018,0,-.562,-.196,.053,.008);
  const cell=part('battery','Batterie','Cette cellule rechargeable alimente la console hors de sa station. Son circuit surveille la température et la tension.',
    'Autonomie réduite, arrêt soudain ou coque qui se soulève.',[-1.43,.401,-.36]);
  round(cell,black,1.493,1.337,.152,-.787,.05,-.014,.068,.02);
  round(cell,battery,1.399,1.27,.054,-.802,.041,.052,.063,.022);
  round(cell,black,1.295,1.155,.011,-.802,.041,.078,.053,.004);
  box(cell,flex,.146,.127,.015,-.017,.345,.054);
  box(cell,graphite,.066,.155,.026,.029,.345,.059);
  for(let i=0;i<5;i++)box(cell,gold,.019,.017,.019,.056,.293+.025*i,.068);
  decal(cell,graphic(512,426,ctx=>{
    ctx.fillStyle='#cad2db';ctx.font='bold 37px Arial';ctx.fillText('Li-ion',24,66);
    ctx.font='bold 24px Arial';ctx.fillText('BATTERIE RECHARGEABLE',24,123);
    ctx.font='20px Arial';ctx.fillText('3,85 V    5 000 mAh    19,25 Wh',24,162);
    ctx.fillRect(24,186,454,2);
    for(let i=0;i<6;i++)ctx.fillRect(24,207+16*i,302+random()*149,5);
    for(let x=24;x<271;x+=9)ctx.fillRect(x,338,2+random()*5,51);
    ctx.font='bold 51px Arial';ctx.fillText('−  +',372,65);
    ctx.font='bold 45px Arial';ctx.fillText('⚠',427,385);
  }),1.193,.995,-.802,.044,.086);
  const pcb=part('board','Carte mère','Elle regroupe le processeur, la mémoire et les circuits qui relient l’écran, les manettes et le stockage.',
    'Démarrage bloqué, image figée ou carte mémoire non reconnue.',[-.73,-.076,-.13]);
  round(pcb,board,1.483,1.407,.062,.79,.077,-.06,.087,.014);
  for(let i=0;i<24;i++){
    const x=.113+i*.056, y=.216-Math.abs(x-.77)*.352;
    stripe(pcb,trace,x,-.571,x,y-.371,-.026,.006);
    stripe(pcb,trace,x,y-.371,x+.096,y-.167,-.026,.006);
    stripe(pcb,trace,x+.096,y-.167,x+.096,.661,-.026,.006);
  }
  for(let k=0;k<5;k++){
    const x=.21+.281*k;
    round(pcb,black,.221,.281,.053,x,-.411,.001,.024,.007);
    box(pcb,keys,.199,.259,.013,x,-.411,.031);
    for(let i=0;i<7;i++)box(pcb,silver,.019,.049,.028,x-.09+i*.029,-.225,-.009);
    for(let i=0;i<5;i++)box(pcb,edge,.123,.006,.003,x,-.362-i*.018,.038);
  }
  for(let i=0;i<4;i++){
    const x=.43+i*.228;
    for(let j=0;j<3;j++) {
      box(pcb,black,.167,.105,.036,x,.441+.118*j,-.003);
      box(pcb,edge,.102,.007,.004,x,.441+.118*j,.016);
    }
  }
  round(pcb,black,.548,.525,.041,.451,.111,.001,.026,.006);
  round(pcb,silver,.47,.468,.019,.451,.111,.027,.022,.005);
  box(pcb,edge,.307,.284,.006,.451,.111,.038);
  for(let i=0;i<16;i++){
    const y=.645-i*.051;
    box(pcb,silver,.076,.033,.019,1.413,y,-.018);
    box(pcb,graphite,.038,.036,.023,1.413,y,-.012);
  }
  round(pcb,silver,.239,.441,.093,.203,.631,.021,.031,.008);
  for(let j=0;j<4;j++)box(pcb,edge,.019,.081,.005,.136+.043*j,.744,.068);
  for(const a of [1,-1])for(const b of [1,-1]){
    const x=.79+.649*a,y=.077+.615*b;
    disc(pcb,gold,.066,.016,x,y,-.022);
    screw(pcb,x,y,-.008);
  }
  for(let j=0;j<14;j++)box(pcb,gold,.081,.021,.005,1.481,.448-.035*j,-.026);
  const cooling=part('cooler','Refroidissement','Le caloduc en cuivre conduit la chaleur du processeur vers les ailettes. Le ventilateur évacue l’air chaud.',
    'Ventilation bruyante, ralentissements après quelques minutes ou extinction en cours de jeu.',[-1.735,1.819,.493]);
  round(cooling,copper,.491,.469,.029,.453,.109,.057,.068,.013);
  round(cooling,graphite,.662,.67,.075,1.062,.195,.038,.302,.023);
  round(cooling,edge,.549,.267,.091,1.062,.636,.042,.043,.01);
  for(let i=0;i<19;i++)box(cooling,black,.014,.241,.011,.823+i*.027,.636,.089);
  stripe(cooling,copper,.429,.131,.684,.65,.076,.114,.033);
  stripe(cooling,copper,.644,.622,1.202,.622,.098,.117,.028);
  disc(cooling,black,.303,.019,1.062,.195,.079);
  rim(cooling,silver,.309,.015,1.062,.195,.084);
  for(let j=0;j<21;j++){
    const a=j*tau/21;
    box(cooling,edge,.205,.024,.019,1.062+Math.cos(a)*.192,.195+Math.sin(a)*.192,.091).rotation.z=a+.51;
  }
  disc(cooling,graphite,.12,.019,1.062,.195,.094);
  disc(cooling,silver,.069,.014,1.062,.195,.108);
  const usb=part('usb','Port USB-C','Le connecteur assure la recharge et la communication avec la station d’accueil. Il est fixé sur une petite carte séparée.',
    'Recharge intermittente, câble mal maintenu ou station non détectée.',[1.428,-1.166,-.01]);
  round(usb,board,1.046,.265,.044,0,-.79,-.037,.036,.007);
  round(usb,silver,.297,.16,.265,0,-.864,.008,.073,.012).rotation.x=tau/4;
  round(usb,black,.263,.127,.016,0,-.995,.008,.057,.005).rotation.x=tau/4;
  box(usb,grey,.17,.011,.025,0,-1.004,.008);
  for (const a of [-1,1]) {
    disc(usb,gold,.051,.02,.426*a,-.79,-.008);
    screw(usb,.426*a,-.79,.005);
    box(usb,keys,.139,.171,.042,.271*a,-.79,.011);
  }
  const sound=part('speakers','Haut-parleurs','Chaque haut-parleur transforme le signal électrique d’un canal stéréo en vibrations audibles.',
    'Son faible, grésillement ou un seul canal audible.',[1.765,-.222,.021]);
  // The two speakers share a thin harness behind the charging daughterboard.
  box(sound,black,1.208,.037,.019,0,-.792,-.076);
  box(sound,copper,1.208,.018,.018,0,-.761,-.076);
  for(const a of [-1,1]){
    const x=a*.978;
    round(sound,black,.821,.258,.118,x,-.783,-.021,.095,.023);
    round(sound,edge,.772,.22,.026,x,-.783,.039,.093,.01);
    round(sound,keys,.643,.193,.022,x,-.783,.055,.095,.008);
    round(sound,rubber,.522,.117,.018,x,-.783,.07,.058,.007);
    for(let i=0;i<19;i++)box(sound,graphite,.008,.081,.006,x-.213+i*.023,-.783,.081);
    screw(sound,x-.357*a,-.783,.059);
    screw(sound,x+.357*a,-.783,.059);
  }
  // Fuse repeated details by material. Each subassembly remains independently selectable.
  for(const {object} of parts){
    const batches=new Map();
    for(const child of object.children){
      const material=child.material;
      if(!batches.has(material))batches.set(material,[]);
      batches.get(material).push(child);
    }
    for (const [material,children] of batches){
      if(children.length===1)continue;
      const n=children.reduce((sum,m)=>sum+(m.geometry.index||m.geometry.attributes.position).count,0);
      const pos=new Float32Array(n*3),normal=new Float32Array(n*3);
      let ptr=0;
      for(const m of children){
        m.updateMatrix();
        const geometry=m.geometry.applyMatrix4(m.matrix);
        const {position,normal:norm}=geometry.attributes;
        const idx=geometry.index;
        for(let i=0;i<(idx||position).count;i++){
          const k=3*(idx?idx.getX(i):i);
          for(let j=0;j<3;j++,ptr++){
            pos[ptr]=position.array[k+j];
            normal[ptr]=norm.array[k+j];
          }
        }
        object.remove(m);
        geometry.dispose();
      }
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.BufferAttribute(pos,3));
      geometry.setAttribute('normal',new T.BufferAttribute(normal,3));
      mesh(object,geometry,material,0,0,0);
    }
    const center=new T.Box3().setFromObject(object).getCenter(new T.Vector3());
    object.position.copy(center);
    for(const child of object.children)child.position.sub(center);
  }
  return { parts, view:[2.3,1.62,5.2], target:[0,0,0] };
}
