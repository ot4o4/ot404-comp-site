const MODEL_UID = '708eaa5d195544918e5f70b69eedcdfa';
const MAX_ANIM_TIME = 43.5;
const MIN_ANIM_TIME = 0.02;

export const PARTS = [
  {
    id: 0,
    short: 'Écran OLED',
    name: 'Écran OLED & vitre tactile',
    category: 'Affichage',
    pick: 'mobile',
    nodes: ['front_panel', 'glue_sticker', 'front_panel_screw01', 'front_panel_screw02', 'front_panel_screw03', 'front_panel_screw04'],
    explodeAt: 22,
    definition:
      'Dalle OLED Super Retina qui affiche l’image et capte chaque geste tactile. Elle se connecte à la carte mère par deux nappes souples scellées par un joint d’étanchéité.',
    faults: [
      'Vitre fissurée ou brisée après une chute',
      'Écran noir alors que le téléphone vibre ou sonne',
      'Lignes vertes, roses ou taches noires qui s’étendent',
      'Tactile figé ou appuis fantômes (ghost touch)'
    ],
    repair:
      'Contrôle des connecteurs sur carte mère et remplacement par une dalle calibrée, avec récupération de l’affichage fidèle et nouveau joint d’étanchéité.'
  },
  {
    id: 1,
    short: 'Caméra & Face ID',
    name: 'Caméra frontale & bloc Face ID',
    category: 'Optique',
    pick: 'mobile',
    nodes: ['front_cam', 'front_cam_bracket', 'front_sensor'],
    explodeAt: 62,
    definition:
      'Module optique frontal regroupant la caméra selfie, la caméra infrarouge, le projecteur de points Face ID et le capteur de proximité qui éteint l’écran en appel.',
    faults: [
      'Face ID indisponible après chute ou oxydation',
      'Caméra selfie floue, noire ou qui plante à l’ouverture',
      'L’écran reste allumé contre l’oreille pendant les appels'
    ],
    repair:
      'Diagnostic au microscope, désoxydation et micro-réparation de nappe afin de préserver les fonctions biométriques d’origine.'
  },
  {
    id: 2,
    short: 'Écouteur d’appel',
    name: 'Écouteur interne (haut-parleur d’appel)',
    category: 'Audio',
    pick: 'mobile',
    nodes: ['earspeaker'],
    explodeAt: 35,
    definition:
      'Haut-parleur supérieur fixé derrière l’écran qui diffuse la voix de votre correspondant à l’oreille et assure la voie stéréo haute.',
    faults: [
      'Voix de l’interlocuteur très faible ou étouffée',
      'Grésillements ou vibrations en communication',
      'Plus aucun son à l’oreille alors que le haut-parleur bas fonctionne'
    ],
    repair:
      'Nettoyage complet de la grille acoustique, contrôle des contacts et remplacement du module écouteur.'
  },
  {
    id: 3,
    short: 'Châssis & boutons',
    name: 'Châssis, antennes & boutons latéraux',
    category: 'Structure',
    pick: 'mobile',
    nodes: [
      'inside_body',
      'btn_off', 'btn_off_gears',
      'btn_volume_down', 'btn_volume_down_gears',
      'btn_volume_off',
      'btn_volume_up', 'btn_volume_up_gears',
      'profile_housing_bottom', 'profile_housing_dummies',
      'profile_housing_left', 'profile_housing_right', 'profile_housing_top',
      'antenn', 'wifi_antenn', 'grid_wires',
      'screw_pentalobe'
    ],
    explodeAt: 78,
    definition:
      'Armature métallique de précision qui maintient chaque pièce interne, intègre les antennes réseau/Wi-Fi et héberge les nappes des boutons Power, Volume et Vibreur.',
    faults: [
      'Cadre tordu après choc empêchant l’écran de bien se plaquer',
      'Bouton Power, Volume ou silencieux bloqué, dur ou inactif',
      'Réseau faible, Wi-Fi instable ou Bluetooth coupé après chute'
    ],
    repair:
      'Redressage de précision ou transfert complet des composants dans un châssis neuf, et remplacement des nappes de boutons ou d’antennes.'
  },
  {
    id: 4,
    short: 'Carte mère',
    name: 'Carte mère (Logic Board)',
    category: 'Microsoudure',
    pick: 'chip',
    nodes: ['motherboard', 'motherboard_cables_cover', 'motherboard_cover', 'cover', 'cover_flex_cables'],
    explodeAt: 75,
    definition:
      'Cerveau électronique multicouche du smartphone : il porte le processeur, la mémoire NAND, la puce de charge (PMIC), le modem réseau et tous les connecteurs internes protégés par leurs blindages.',
    faults: [
      'Téléphone totalement éteint suite à un court-circuit ou dégât liquide',
      'Redémarrage en boucle sur le logo ou surchauffe anormale',
      'Charge bloquée, absence de rétroéclairage ou perte totale de réseau',
      'Connecteur interne arraché avec pistes endommagées'
    ],
    repair:
      'Mesures au multimètre, recherche de court-circuit et microsoudure au microscope (reballage BGA, remplacement de puce PMIC, reconstruction de pistes) pour sauver la carte et vos données.'
  },
  {
    id: 5,
    short: 'Lecteur SIM',
    name: 'Lecteur de carte SIM & tiroir',
    category: 'Connectique',
    pick: 'mobile',
    nodes: ['simholder', 'simholder_box', 'simholder_cable_cover'],
    explodeAt: 42,
    definition:
      'Module modulaire relié à la carte mère qui accueille le tiroir SIM et établit le contact électrique avec la puce opérateur.',
    faults: [
      'Message « Aucune carte SIM » ou « SIM non valide » malgré une puce fonctionnelle',
      'Tiroir SIM coincé, cassé ou ressort d’éjection bloqué',
      'Broches internes tordues ou oxydées coupant le réseau mobile'
    ],
    repair:
      'Extraction sécurisée sans abîmer le châssis, désoxydation et remplacement du lecteur SIM modulaire.'
  },
  {
    id: 6,
    short: 'Batterie',
    name: 'Batterie lithium-ion',
    category: 'Énergie',
    pick: 'mobile',
    nodes: ['battery'],
    explodeAt: 52,
    definition:
      'Cellule lithium-ion haute densité équipée d’une carte BMS qui régule la tension, protège contre les surchauffes et mesure l’état de santé.',
    faults: [
      'Autonomie qui chute en quelques heures',
      'Extinction soudaine à 20 ou 30 % de batterie restante',
      'Batterie gonflée qui soulève l’écran (intervention urgente)',
      'Téléphone qui ne tient plus sans chargeur branché'
    ],
    repair:
      'Mesure de consommation réelle, retrait sécurisé des languettes adhésives et pose d’une batterie neuve certifiée.'
  },
  {
    id: 7,
    short: 'Caméra arrière',
    name: 'Double module caméra arrière & flash',
    category: 'Optique',
    pick: 'mobile',
    nodes: ['back_cam', 'back_cam_cover', 'back_cam_glass', 'inside_cam_holder', 'flashlight', 'flashlight_dummy'],
    explodeAt: 65,
    definition:
      'Bloc photo principal stabilisé optiquement (grand-angle et ultra grand-angle) accompagné du flash LED True Tone et des verres de protection saphir.',
    faults: [
      'Image qui tremble avec bruit mécanique (stabilisateur OIS HS)',
      'Écran noir en ouvrant l’appareil photo ou mise au point floue',
      'Taches sombres sur les clichés ou flash inopérant',
      'Verre de lentille cassé exposant le capteur à la poussière'
    ],
    repair:
      'Remplacement ciblé du verre de lentille si le capteur est intact, ou changement complet du bloc photo arrière.'
  },
  {
    id: 8,
    short: 'Vibreur',
    name: 'Vibreur linéaire (Taptic Engine)',
    category: 'Mécanique',
    pick: 'mobile',
    nodes: ['taptick'],
    explodeAt: 52,
    definition:
      'Moteur électromagnétique linéaire situé en bas du châssis, qui génère les vibrations d’appel et les retours haptiques précis du système.',
    faults: [
      'Aucune vibration en mode silencieux ou aux notifications',
      'Cliquetis métallique interne ou vibration anormale après chute',
      'Retour haptique faible ou saccadé'
    ],
    repair:
      'Contrôle des vis de maintien et du connecteur, puis remplacement rapide du module Taptic Engine.'
  },
  {
    id: 9,
    short: 'Haut-parleur bas',
    name: 'Haut-parleur principal (bas)',
    category: 'Audio',
    pick: 'mobile',
    nodes: ['speaker', 'speaker_cover'],
    explodeAt: 52,
    definition:
      'Enceinte acoustique principale logée en bas du téléphone pour les sonneries, la musique, les vidéos et les appels mains libres.',
    faults: [
      'Son saturé, craquements ou grésillements à volume élevé',
      'Volume très faible dû à la poussière ou à l’humidité',
      'Coupure totale du son multimédia'
    ],
    repair:
      'Décrassage acoustique, test de la sortie audio sur carte mère et remplacement de l’enceinte inférieure.'
  },
  {
    id: 10,
    short: 'Port de charge',
    name: 'Connecteur de charge & microphones bas',
    category: 'Connectique',
    pick: 'mobile',
    nodes: ['charging_port', 'charging_cable', 'inside_power_port', 'mic'],
    explodeAt: 82,
    definition:
      'Nappe inférieure regroupant le connecteur de charge, le transfert de données et les microphones principaux d’appel.',
    faults: [
      'Faux contact obligeant à incliner le câble pour charger',
      'Charge lente, intermittente ou appareil non reconnu sur PC',
      'Votre correspondant ne vous entend plus ou entend un souffle',
      'Alerte liquide ou broches oxydées dans la prise'
    ],
    repair:
      'Nettoyage et désoxydation sécurisée du connecteur, ou remplacement complet de la nappe de charge.'
  },
  {
    id: 11,
    short: 'Dos & MagSafe',
    name: 'Vitre arrière & bobine sans fil (MagSafe)',
    category: 'Coque & Énergie',
    pick: 'mobile',
    nodes: ['back_cover', 'backplate', 'wireless_charge', 'magnets'],
    explodeAt: 96,
    definition:
      'Dos en verre trempé associé à la bobine en cuivre de charge par induction, l’anneau magnétique MagSafe et l’antenne NFC.',
    faults: [
      'Vitre arrière brisée laissant passer poussière et humidité',
      'Charge sans fil coupée, instable ou surchauffe au dos',
      'Aimants MagSafe décollés ou paiement sans contact NFC inopérant'
    ],
    repair:
      'Remplacement propre de la vitre arrière et contrôle de la bobine de charge par induction et de l’antenne NFC.'
  }
];

// Build exact node-name -> partId lookup
const NAME_TO_PART = new Map();
PARTS.forEach(p => {
  p.nodes.forEach(name => NAME_TO_PART.set(name.toLowerCase(), p.id));
});

function resolvePartByName(name) {
  if (!name) return -1;
  const low = name.toLowerCase();
  if (NAME_TO_PART.has(low)) return NAME_TO_PART.get(low);
  if (low.startsWith('screw')) return 3;
  if (low.includes('front_panel')) return 0;
  if (low.includes('earspeaker')) return 2;
  if (low.includes('front_cam') || low.includes('front_sensor')) return 1;
  if (low.includes('motherboard') || low.includes('cover_flex')) return 4;
  if (low.includes('simholder')) return 5;
  if (low.includes('battery')) return 6;
  if (low.includes('back_cam') || low.includes('flashlight')) return 7;
  if (low.includes('taptick') || low.includes('taptic')) return 8;
  if (low.includes('speaker')) return 9;
  if (low.includes('charging') || low.includes('power_port') || low === 'mic') return 10;
  if (low.includes('back_cover') || low.includes('backplate') || low.includes('wireless') || low.includes('magnet')) return 11;
  if (low.includes('btn_') || low.includes('profile_housing') || low.includes('antenn') || low.includes('inside_body')) return 3;
  return -1;
}


// Version détaillée de l’iPhone, chargée exclusivement à la demande.
export function loadSketchfab(frameEl, onSelect, signal) {
  const state = {
    partNodes:new Map(),nodeToPart:new Map(),flipped:false,ready:false,percent:0
  }
  function indexSceneGraph(root) {
    state.partNodes.clear();
    state.nodeToPart.clear();
    PARTS.forEach(p => state.partNodes.set(p.id, new Set()));

    // Walk tree; container nodes at depth 4 are body, front_panel, back_cover.
    // Their direct children (depth 5) are independent detachable subassemblies.
    function assignSubtree(node, partId) {
      if (!node) return;
      state.nodeToPart.set(node.instanceID, partId);
      if (node.children) node.children.forEach(child => assignSubtree(child, partId));
    }

    function walk(node, depth) {
      if (!node) return;
      if (depth === 5 && node.type === 'MatrixTransform') {
        const pid = resolvePartByName(node.name);
        if (pid >= 0) {
          state.partNodes.get(pid).add(node.instanceID);
          assignSubtree(node, pid);
          return;
        }
      }
      if (node.children) node.children.forEach(child => walk(child, depth + 1));
    }

    walk(root, 0);
  }

  function applyTitaniumFinish(api) {
    api.getMaterialList((err, mats) => {
      if (err || !mats) return;
      mats.forEach(m => {
        if (m.name === 'mat_color_body' && m.channels?.AlbedoPBR) {
          m.channels.AlbedoPBR.color = [0.058, 0.062, 0.072];
          if (m.channels.MetalnessPBR) m.channels.MetalnessPBR.factor = 0.72;
          if (m.channels.RoughnessPBR) m.channels.RoughnessPBR.factor = 0.36;
          api.setMaterial(m);
        } else if (m.name === 'mat_color_housing' && m.channels?.AlbedoPBR) {
          m.channels.AlbedoPBR.color = [0.095, 0.10, 0.115];
          if (m.channels.MetalnessPBR) m.channels.MetalnessPBR.factor = 0.84;
          if (m.channels.RoughnessPBR) m.channels.RoughnessPBR.factor = 0.28;
          api.setMaterial(m);
        } else if (m.name === 'mat_color_plastic' && m.channels?.AlbedoPBR) {
          m.channels.AlbedoPBR.color = [0.045, 0.048, 0.056];
          api.setMaterial(m);
        }
      });
    });
  }

  function frameCameraForState(duration = 0.65) {
    if (!state.api || !state.ready) return;
    const exploded = state.percent >= 25;
    const narrow = frameEl.clientWidth > 0 && frameEl.clientWidth < 540;
    const sign = state.flipped ? -1 : 1;
    const scale = narrow ? 1.38 : 1.0;
    const eye = exploded
      ? [0.24 * scale * sign, -0.29 * scale * sign, 0.145 + (narrow ? 0.015 : 0)]
      : [0.18 * (narrow ? 1.12 : 1) * sign, -0.19 * (narrow ? 1.12 : 1) * sign, 0.10];
    const target = exploded
      ? [0.015, 0.0, 0.074]
      : [0.0, 0.0, 0.073];
    state.api.setCameraLookAt(eye, target, duration);
  }

  function zoomCamera(factor) {
    if (!state.api || !state.ready) return;
    state.api.getCameraLookAt((err, cam) => {
      if (err || !cam) return;
      const dx = cam.position[0] - cam.target[0];
      const dy = cam.position[1] - cam.target[1];
      const dz = cam.position[2] - cam.target[2];
      const dist = Math.hypot(dx, dy, dz) || 0.3;
      const nextDist = Math.max(0.11, Math.min(0.95, dist * factor));
      const scale = nextDist / dist;
      state.api.setCameraLookAt(
        [cam.target[0] + dx * scale, cam.target[1] + dy * scale, cam.target[2] + dz * scale],
        cam.target,
        0.35
      );
    });
  }

  function flipCamera() {
    state.flipped = !state.flipped;
    if (!state.api || !state.ready) return;
    state.api.getCameraLookAt((err, cam) => {
      if (err || !cam) {
        frameCameraForState(0.65);
        return;
      }
      const dx = cam.position[0] - cam.target[0];
      const dy = cam.position[1] - cam.target[1];
      const dz = cam.position[2] - cam.target[2];
      state.api.setCameraLookAt(
        [cam.target[0] - dx, cam.target[1] - dy, cam.target[2] + dz],
        cam.target,
        0.65
      );
    });
  }


  const frameApi = {
    get indexedNodes(){return state.nodeToPart.size},
    flip:flipCamera,
    reset(){ state.flipped = false; frameCameraForState() },
    zoom(factor){ zoomCamera(1/factor) },
    update({percent,hidden,isolated,xray}) {
      const api = state.api
      if (!state.ready || signal.aborted) return
      if (state.percent !== percent || !state.started) {
        state.percent = percent
        api.seekTo(MIN_ANIM_TIME+percent/100*(MAX_ANIM_TIME-MIN_ANIM_TIME), () => {
          if (!signal.aborted) api.refreshDraw?.()
        })
      }
      if (state.wire !== xray) {
        state.wire = xray
        api.setWireframe(xray, {color:'FF7625AA'})
      }
      const visibility = isolated + '/' + Array.from(hidden).join(',')
      if (state.visibility !== visibility) {
        state.visibility = visibility
        state.partNodes.forEach((ids,id) => {
          const visible = isolated < 0 ? !hidden.has(id) : isolated === id
          for (const node of ids) visible ? api.show(node) : api.hide(node)
        })
        if (isolated >= 0) api.focusOnVisibleGeometries?.()
        else frameCameraForState(.35)
      }
      if ((percent >= 25) !== state.open && isolated < 0) {
        state.open = percent >= 25
        frameCameraForState(.35)
      }
      state.started = true
    }
  }
  return new Promise((resolve,reject) => {
    const timeout = setTimeout(fail,22000)
    function fail(){
      clearTimeout(timeout)
      reject(new Error('Sketchfab indisponible'))
    }
    signal.addEventListener('abort', () => {
      state.ready = false
      state.api?.stop()
      frameEl.removeAttribute('src')
      fail()
    }, {once:true})
    function start(){
      if (signal.aborted) return
      if (!window.Sketchfab) return fail()
      const client = new window.Sketchfab('1.12.1',frameEl)
      client.init(MODEL_UID,{
        autostart:1,ui_infos:0,ui_stop:0,ui_hint:0,ui_theme:'dark',
        success(api) {
          if (signal.aborted) return
          state.api = api
          api.addEventListener('viewerready', () => {
            if (signal.aborted) return
            api.pause()
            api.setBackground({color:[.067,.067,.082]})
            applyTitaniumFinish(api)
            api.getSceneGraph((err,graph) => {
              if (signal.aborted) return
              if (err || !graph) return fail()
              indexSceneGraph(graph)
              state.ready = true
              clearTimeout(timeout)
              resolve(frameApi)
            })
            api.addEventListener('click', info => {
              const index = state.nodeToPart.get(info?.instanceID)
              if (index != null && !signal.aborted) onSelect(index)
            }, {pick:'fast'})
          })
          api.start()
        },
        error:fail
      })
    }
    if (window.Sketchfab) start()
    else {
      const script = document.createElement('script')
      script.src = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js'
      script.onload = start
      script.onerror = fail
      document.head.append(script)
    }
  })
}
