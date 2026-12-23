import {PARTS as iphone,resolve} from './iphone.js?v=19'

// Modèles réels affichés avec le lecteur Sketchfab. Une pièce regroupe les
// objets dont le nom correspond à « match » ; « open » est son décalage une fois
// démontée et « at » le moment où elle quitte l’appareil (de 0 à 1).
const sketch = 'https://media.sketchfab.com/models/'
const part = (short,name,match,definition,faults,repair,extra) => ({short,name,match,definition,faults,repair,...extra})

const android = [
  part('Écran','Écran et vitre tactile',/^display/,
    'Affiche l’image et détecte vos gestes. La dalle est collée au châssis et reliée à la carte mère par une nappe souple.',
    ['Vitre fissurée après une chute','Écran noir alors que le téléphone sonne','Lignes, taches ou tactile qui ne répond plus'],
    'Je teste la connexion et la carte avant de remplacer le bloc écran.'),
  part('Batterie','Batterie lithium',/^battery/,
    'Alimente tout le téléphone. Son usure est normale et réduit peu à peu l’autonomie.',
    ['Autonomie en chute','Extinction soudaine malgré de la charge','Batterie gonflée qui soulève l’écran ou le dos'],
    'Je mesure la consommation pour vérifier que la batterie est bien en cause, puis je la remplace.'),
  part('Carte mère','Carte mère et puces',/^PCBs/,
    'Porte le processeur, la mémoire, le réseau et la gestion de la charge.',
    ['Téléphone totalement éteint','Redémarrages en boucle ou surchauffe','Perte de réseau ou charge bloquée après un contact avec l’eau'],
    'Je recherche le court-circuit au microscope et je répare la zone touchée en microsoudure quand c’est possible.'),
  part('Caméras arrière','Caméras arrière',/^doublecamera/,
    'Modules photo principaux, avec leur capteur et leur mise au point.',
    ['Photos floues ou tremblantes','Écran noir dans l’appareil photo','Taches sur les images'],
    'Je distingue une vitre abîmée d’un module en panne pour ne changer que le nécessaire.'),
  part('Caméra avant','Caméra avant et capteurs',/^frontcamera/,
    'Sert aux selfies et aux appels vidéo. Les capteurs voisins éteignent l’écran pendant les appels.',
    ['Selfies flous ou noirs','Écran qui reste allumé contre l’oreille'],
    'Je nettoie et contrôle la nappe avant de remplacer le module.'),
  part('Port de charge','Port USB et sa nappe',/^USB/,
    'Reçoit le chargeur et assure le transfert de données.',
    ['Câble à incliner pour charger','Charge lente ou intermittente','Téléphone non reconnu par l’ordinateur'],
    'Je commence par nettoyer le port. S’il est usé, je le remplace.'),
  part('Boutons','Boutons marche et volume',/^sidebuttons/,
    'Transmettent chaque appui à la carte mère par une petite nappe.',
    ['Bouton enfoncé ou dur','Appui sans effet','Volume qui change tout seul'],
    'Je vérifie le bouton et sa nappe, puis je remplace la partie défaillante.'),
  part('Charge sans fil','Bobine de charge sans fil',/^WLCcoil/,
    'Reçoit l’énergie d’un chargeur sans fil à travers le dos du téléphone.',
    ['Charge sans fil absente ou instable','Dos qui chauffe pendant la charge'],
    'Je contrôle la bobine et ses contacts après avoir ouvert le dos.'),
  part('Supports internes','Supports et blindages internes',/^(plastic|internals)/,
    'Maintiennent les composants et protègent les connecteurs.',
    ['Bruit de pièce libre après une chute','Connecteur qui se débranche'],
    'Je replace les supports et remplace les vis ou caches manquants.'),
  part('Coque','Coque et dos',/^dummy phone body/,
    'Protège les composants et participe à l’étanchéité.',
    ['Dos cassé','Cadre tordu','Écran qui se décolle après un choc'],
    'Je contrôle l’alignement du cadre avant de poser un nouveau dos ou un nouvel écran.')
]

const pc = [
  part('Boîtier','Boîtier et panneaux',/^(Case_Base|Frame11|MountBracket[12]$)/,
    'Soutient les composants et guide l’air frais vers les pièces qui chauffent.',
    ['Bouton d’allumage sans effet','Ports USB de façade inactifs','Vibrations et poussière'],
    'Je nettoie l’intérieur, puis je contrôle le bouton et les câbles de façade.'),
  part('Panneau vitré','Panneau latéral vitré',/^glasspanel$/,
    'Ferme le boîtier et donne accès aux composants.',
    ['Vitre fendue','Fixation cassée','Panneau qui vibre'],
    'Je retire les éclats en sécurité et je vérifie les fixations.',{open:[0,0,84],at:0}),
  part('Carte graphique','Carte graphique',/^GPU1$/,
    'Calcule les images envoyées à l’écran, surtout pour les jeux, la vidéo et la 3D.',
    ['Aucune image à l’écran','Traits ou couleurs anormales','PC qui coupe en jeu'],
    'Je teste la carte, son alimentation et sa température avant de proposer un remplacement.',{open:[-4,-8,52],at:.14}),
  part('Refroidissement','Refroidissement liquide',/^(CPU_Cooler2|CoolerBracket1|WaterTubes|Radiator1)$/,
    'Évacue la chaleur du processeur grâce à une pompe, deux tuyaux et un radiateur.',
    ['PC qui chauffe et s’éteint','Bruit de pompe','Trace de liquide'],
    'Je contrôle la pompe, je nettoie le radiateur et je remplace la pâte thermique.',{open:[0,6,36],at:.3}),
  part('Mémoire vive','Barrettes de mémoire vive',/^RAMstick[1-4]$/,
    'Garde les données des programmes ouverts pour y accéder rapidement.',
    ['Écran bleu','Bips au démarrage','PC lent avec plusieurs programmes'],
    'Je teste chaque barrette séparément et je vérifie qu’une extension est compatible.',{open:[0,24,18],at:.46}),
  part('Processeur','Processeur',/^CPU1$/,
    'Exécute les calculs du système et de vos programmes.',
    ['PC qui ne démarre pas','Surchauffe immédiate','Arrêts pendant un travail intensif'],
    'Je vérifie d’abord le refroidissement et l’alimentation, plus souvent en cause.',{open:[0,0,20],at:.5}),
  part('Carte mère','Carte mère',/^Mobo1$/,
    'Relie tous les composants et leur distribue l’alimentation.',
    ['Aucun démarrage','Ports qui ne répondent plus','Composant non détecté'],
    'Je teste avec le minimum de pièces pour isoler la panne, puis j’inspecte les circuits.',{open:[0,0,8],at:.58}),
  part('Stockage','Disques SSD',/^(M2SSD1|SSD2in1)$/,
    'Conservent le système, vos programmes et vos fichiers.',
    ['Système qui ne démarre plus','Fichiers illisibles','Lenteurs importantes'],
    'Je contrôle l’état du disque et je sauvegarde les données accessibles avant toute réinstallation.',{open:[0,0,26],at:.4}),
  part('Ventilateurs','Ventilateurs et grille',/^(Fan\d+MM([3-9]|10)|Mesh_Cover)$/,
    'Renouvellent l’air du boîtier et refroidissent le radiateur.',
    ['Bruit ou frottement','Ventilateur arrêté','Température trop haute'],
    'Je dépoussière, puis je remplace les ventilateurs usés.',{open:[0,30,0],at:.22,each:{Fan140MM3:[34,0,0],Fan140MM4:[34,0,0],Mesh_Cover:[0,42,0]}}),
  part('Alimentation','Bloc d’alimentation',/^PowerSupply1$/,
    'Transforme le courant de la prise pour alimenter chaque composant.',
    ['PC totalement éteint','Coupures sous charge','Odeur de brûlé'],
    'Je mesure ses tensions. Un bloc défaillant est remplacé pour protéger le reste du PC.',{open:[-44,0,0],at:.34})
]

const pad = [
  part('Façade','Façade de la manette',/^(CASE FRONT|CASE DETAIL FRONT|Case Front)/,
    'Partie avant de la coque. Elle guide les boutons et protège la carte.',
    ['Coque fendue','Boutons qui frottent','Vis ou plots cassés'],
    'Je répare les points de fixation ou je remplace la coque.'),
  part('Croix','Croix directionnelle',/^BUTTON DPAD/,
    'Transmet les directions en appuyant sur une membrane souple.',
    ['Direction qui ne répond pas','Déplacement qui continue tout seul'],
    'Je nettoie les contacts et je remplace la membrane si elle est usée.'),
  part('Boutons A, B, X, Y','Boutons d’action',/^BUTTON [ABXY]_/,
    'Chaque bouton appuie sur un contact conducteur posé sur la carte.',
    ['Bouton collé','Appui trop dur ou sans effet'],
    'Je démonte et nettoie les boutons, leurs guides et les contacts.'),
  part('Start et Select','Boutons Start et Select',/^BUTTON START/,
    'Servent aux menus et à la pause.',
    ['Bouton enfoncé','Pause qui s’active toute seule'],
    'Je nettoie le guide et je contrôle les contacts sur la carte.'),
  part('Gâchettes L et R','Gâchettes et leurs tampons',/^(BUTTON|RUBBER) [LR]_/,
    'Deux leviers actionnent les contacts placés sur le haut de la manette.',
    ['Gâchette molle ou bloquée','Appui qui ne passe plus'],
    'Je vérifie l’axe, le tampon en caoutchouc et la petite carte de contact.'),
  part('Membranes','Membranes en caoutchouc',/^RUBBER (BAXY|DPAD)/,
    'Ramènent les boutons en place et ferment le contact à chaque appui.',
    ['Boutons mous','Appui à répéter plusieurs fois'],
    'Je remplace les membranes déchirées et je nettoie leurs pastilles conductrices.'),
  part('Carte électronique','Carte électronique',/^(BOARD MAIN|Board Details|[LR] Metal)/,
    'Lit tous les boutons et envoie les commandes à la console par le câble.',
    ['Manette non reconnue','Plusieurs boutons en panne','Coupures quand le câble bouge'],
    'Je teste les soudures, le câble et les pistes, puis je les répare en microsoudure.'),
  part('Coque arrière','Coque arrière',/^CASE (BACK|DETAIL BACK)/,
    'Ferme la manette et maintient la carte.',
    ['Vis abîmées','Coque qui s’ouvre','Bruit de pièce libre'],
    'Je remplace les vis et je répare les plots de fixation.')
]

const headset = [
  part('Arceau','Arceau et coussin de tête',/^Band_/,
    'Répartit le poids du casque et maintient les écouteurs contre les oreilles.',
    ['Arceau cassé','Réglage qui ne tient plus','Mousse abîmée'],
    'Je répare l’articulation ou je remplace l’arceau selon le modèle.'),
  part('Coque gauche','Coque extérieure gauche',/^A-Shell\.001_A-Shell/,
    'Protège les composants placés dans l’écouteur.',
    ['Coque fendue','Son qui grésille après un choc'],
    'J’ouvre la coque sans abîmer les clips et je vérifie les composants internes.'),
  part('Supports internes','Supports internes',/^(B -|C -)/,
    'Tiennent les éléments de l’écouteur alignés.',
    ['Bruit de pièce libre','Vibration à fort volume'],
    'Je remets les supports en place et je remplace les fixations cassées.'),
  part('Cloison interne','Cloison interne',/^D -/,
    'Sépare les volumes d’air derrière le haut-parleur pour maîtriser les basses.',
    ['Basses faibles','Résonance inhabituelle'],
    'Je vérifie l’étanchéité et je recolle la cloison si nécessaire.'),
  part('Moteur','Aimant et culasse',/^(E -|F -)/,
    'Crée le champ magnétique qui met la bobine en mouvement.',
    ['Son très faible','Frottement après une chute'],
    'Je contrôle l’alignement. Si l’aimant est décollé, je remplace le haut-parleur.'),
  part('Haut-parleur','Membrane et bobine',/^(G -|H -|I -)/,
    'Transforme le signal électrique en son grâce à une fine membrane.',
    ['Plus de son d’un côté','Grésillements','Son étouffé'],
    'Je mesure le haut-parleur et ses fils pour savoir s’il faut ressouder ou remplacer.'),
  part('Façade interne','Façade du haut-parleur',/^(J -|K -)/,
    'Fixe le haut-parleur et laisse passer le son vers l’oreille.',
    ['Grille bouchée','Haut-parleur qui bouge'],
    'Je nettoie les ouvertures et je refixe le haut-parleur.'),
  part('Tissu','Tissu de protection',/^L -/,
    'Protège le haut-parleur de la poussière sans bloquer le son.',
    ['Tissu déchiré','Son étouffé par la saleté'],
    'Je nettoie ou remplace la protection.'),
  part('Coussinet','Coussinet d’oreille',/^M -/,
    'Assure le confort et isole du bruit extérieur.',
    ['Mousse aplatie','Revêtement qui se décolle','Isolation réduite'],
    'Je remplace les coussinets par un modèle compatible.'),
  part('Vis','Vis de fixation',/^Screw/,
    'Maintiennent la façade interne contre la coque.',
    ['Vis perdue','Coque qui s’écarte'],
    'Je remplace les vis avec le bon diamètre pour ne pas fendre le plastique.'),
  part('Écouteur droit','Écouteur droit complet',/^RightSpeaker/,
    'Second écouteur du casque, montré ici fermé.',
    ['Un seul côté fonctionne','Son qui coupe quand la tête bouge'],
    'Je teste la liaison entre les deux côtés avant de remplacer un composant.')
]

// Course de chaque élément du casque jusqu’à la coque.
const closing = {'B -':.023,'C -':.038,'D -':.058,'E -':.069,'F -':.077,'G -':.086,'H -':.093,'I -':.101,'J -':.115,'K -':.122,'L -':.156,'M -':.165,S:.141}

export const devices = {
  phone:{
    name:'iPhone 12',type:'mobile',issue:'iPhone 12',parts:iphone,resolve,depth:5,uid:'708eaa5d195544918e5f70b69eedcdfa',
    title:'iPhone 12 Teardown',author:'Peter_D',link:'iphone-12-teardown',
    poster:'90ba1f6a0c1f4264bba3727b51394fdc/d3ae3746153b487195c91e334425fb24.jpeg',
    film:[.02,43.5],titanium:true,
    open:[[.24,-.29,.145],[.015,0,.074]],closed:[[.18,-.19,.1],[0,0,.073]],narrow:1.3
  },
  android:{
    name:'Android',type:'mobile',issue:'Téléphone Android',parts:android,uid:'d8b40a6562b548e28d43a996bafa047d',
    title:'Smartphone components set',author:'martinhajek',link:'smartphone-components-set-high-poly',
    poster:'1785493f8a7341b98d5e2e491c101c3b/6e729deadd30428d997e5f20d0600f58.jpeg',
    film:[.01,3.32],fit:.86,narrow:1.35,
    open:[[187,-205,-1],[-7,-8,-10]],closed:[[150,-170,10],[0,0,-10]]
  },
  pc:{
    name:'PC fixe',type:'pc',issue:'PC fixe',parts:pc,uid:'bd6fb0ed93f3475b890a099fedecf351',
    title:'Computer Parts (Built PC)',author:'Daniel Cardona',link:'computer-parts-built-pc',
    poster:'044fa172a0a943d1ac28d63d8d79ef7f/1d4b526440064285992962082ea0d36a.jpeg',
    exposure:1.25,background:[.022,.022,.027],narrow:1.62,others:'hide',
    open:[[76,-212,76],[-50,-26,27]],closed:[[38,-140,62],[-45,0,26]]
  },
  pad:{
    name:'Manette',type:'console',issue:'Manette',parts:pad,uid:'67de9f8ec85c4913a1d04061d8a2bf90',
    title:'SuperNintendo Controller complete with internals',author:'guelmi3D',link:'supernintendo-controller-complete-with-internals',
    poster:'aeebe94d196142fca7f3a1dd77df5ce6/3c5933b45bfc42df9db0db57e28202f3.jpeg',
    assemble:()=>[0,0,0],fit:1.17,narrow:1.35
  },
  headphones:{
    name:'Casque',type:'headphones',issue:'Casque audio',parts:headset,uid:'34c3711e43d847499d09453b02555fb1',
    title:'Explodedheadphones_gltf',exposure:1.6,author:'martiangold',link:'explodedheadphones-gltf',
    poster:'57f8cee45cee4dfbb32b83efa90567b7/e503ad03ba154c94932af4c300cac279.jpeg',
    assemble:(p,name)=>[p[0]+(closing[name[0] === 'S' ? 'S' : name.slice(0,3)] || 0),p[1],p[2]],narrow:1.25
  }
}
for (const device of Object.values(devices)) {
  device.poster = `${sketch}${device.uid}/thumbnails/${device.poster}`
  device.link = `https://sketchfab.com/3d-models/${device.link}-${device.uid}`
}
