'use strict';

(function () {
  const MODEL_UID = '708eaa5d195544918e5f70b69eedcdfa';
  const MAX_ANIM_TIME = 43.5;
  const MIN_ANIM_TIME = 0.02;

  const PARTS = [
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

  const sectionEl = document.getElementById('explorer');
  const frameEl = document.getElementById('phone-frame');
  const statusEl = document.getElementById('phone-status');
  const tooltipEl = document.getElementById('phone-tooltip');
  const sliderEl = document.getElementById('explode-slider');
  const sliderOut = document.getElementById('explode-val');
  const chipsEl = document.getElementById('part-chips');
  const detailEl = document.getElementById('part-detail');
  const playBtn = document.getElementById('play-teardown-btn');
  const restoreBtn = document.getElementById('restore-parts-btn');
  const modeButtons = Array.from(document.querySelectorAll('.mode-switch button[data-mode]'));

  if (!sectionEl || !frameEl) return;

  const state = {
    api: null,
    ready: false,
    initializing: false,
    mode: 'assembled',
    explodePct: 0,
    playing: false,
    playPoll: null,
    xray: false,
    flipped: false,
    selectedPart: -1,
    isolatedPart: -1,
    hiddenParts: new Set(),
    partNodes: new Map(), // partId -> Set<instanceID> (depth-5 subassemblies)
    nodeToPart: new Map(), // any instanceID -> partId
    pendingMode: null,
    tipTimer: null,
    seekSeq: 0
  };

  function showToast(text) {
    if (!tooltipEl) return;
    tooltipEl.textContent = text;
    tooltipEl.hidden = false;
    clearTimeout(state.tipTimer);
    state.tipTimer = setTimeout(() => {
      tooltipEl.hidden = true;
    }, 2200);
  }

  function updatePlayButton() {
    if (!playBtn) return;
    playBtn.setAttribute('aria-pressed', String(state.playing));
    const iconPlay = playBtn.querySelector('.icon-play');
    const iconPause = playBtn.querySelector('.icon-pause');
    const label = playBtn.querySelector('span');
    if (iconPlay) iconPlay.hidden = state.playing;
    if (iconPause) iconPause.hidden = !state.playing;
    if (label) label.textContent = state.playing ? 'Pause' : 'Démonter';
  }

  function updateRestoreButton() {
    if (!restoreBtn) return;
    const count = state.hiddenParts.size;
    if (state.isolatedPart >= 0) {
      restoreBtn.hidden = false;
      restoreBtn.textContent = 'Tout réafficher';
    } else if (count > 0) {
      restoreBtn.hidden = false;
      restoreBtn.textContent = count === 1 ? 'Réafficher 1 pièce' : `Réafficher (${count})`;
    } else {
      restoreBtn.hidden = true;
    }
  }

  function setSliderUI(pct) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    state.explodePct = clamped;
    if (sliderEl) sliderEl.value = String(clamped);
    if (sliderOut) sliderOut.textContent = clamped + '%';
  }

  function updateModeButtons(mode) {
    state.mode = mode;
    modeButtons.forEach(btn => {
      const on = btn.dataset.mode === mode;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  function pctToTime(pct) {
    const ratio = Math.max(0, Math.min(1, pct / 100));
    return MIN_ANIM_TIME + ratio * (MAX_ANIM_TIME - MIN_ANIM_TIME);
  }

  function timeToPct(sec) {
    const ratio = (sec - MIN_ANIM_TIME) / (MAX_ANIM_TIME - MIN_ANIM_TIME);
    return Math.max(0, Math.min(100, Math.round(ratio * 100)));
  }

  function stopPlayback() {
    if (!state.playing) return;
    state.playing = false;
    clearInterval(state.playPoll);
    state.playPoll = null;
    if (state.api) state.api.pause();
    updatePlayButton();
  }

  function seekToPercent(pct) {
    setSliderUI(pct);
    if (!state.api || !state.ready) return;
    const t = pctToTime(pct);
    const seq = ++state.seekSeq;
    state.api.setCycleMode('one');
    state.api.setSpeed(0.0001);
    state.api.seekTo(t, () => {
      if (seq !== state.seekSeq) return;
      if (typeof state.api.refreshDraw === 'function') state.api.refreshDraw();
      if (!state.playing) {
        state.api.play(() => {
          state.api.seekTo(t);
          setTimeout(() => {
            if (seq !== state.seekSeq || state.playing) return;
            state.api.pause(() => {
              state.api.seekTo(t);
              if (typeof state.api.refreshDraw === 'function') state.api.refreshDraw();
            });
          }, 70);
        });
      }
    });
  }

  function frameCameraForState(duration = 0.65) {
    if (!state.api || !state.ready) return;
    const exploded = state.explodePct >= 25;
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

  function applyVisibility() {
    if (!state.api || !state.ready) return;
    state.partNodes.forEach((idSet, partId) => {
      const visible = state.isolatedPart >= 0
        ? partId === state.isolatedPart
        : !state.hiddenParts.has(partId);
      idSet.forEach(id => {
        if (visible) state.api.show(id);
        else state.api.hide(id);
      });
    });
    updateRestoreButton();
    renderChips();
    renderInspector();
  }

  function showAllParts(refocus = false) {
    state.isolatedPart = -1;
    state.hiddenParts.clear();
    applyVisibility();
    if (refocus) frameCameraForState(0.55);
  }

  function toggleIsolatePart(partId) {
    if (partId < 0) return;
    stopPlayback();
    if (state.isolatedPart === partId) {
      showAllParts(true);
      showToast('Toutes les pièces affichées');
      return;
    }
    state.hiddenParts.clear();
    state.isolatedPart = partId;
    applyVisibility();
    if (state.api && state.ready && typeof state.api.focusOnVisibleGeometries === 'function') {
      setTimeout(() => state.api.focusOnVisibleGeometries(), 60);
    }
    showToast(PARTS[partId].short + ' isolé en 3D');
  }

  function toggleHidePart(partId) {
    if (partId < 0) return;
    stopPlayback();
    if (state.isolatedPart >= 0) {
      state.isolatedPart = -1;
    }
    if (state.hiddenParts.has(partId)) {
      state.hiddenParts.delete(partId);
      showToast(PARTS[partId].short + ' remis en place');
    } else {
      state.hiddenParts.add(partId);
      showToast(PARTS[partId].short + ' retiré');
    }
    applyVisibility();
  }

  function setMode(mode) {
    stopPlayback();
    updateModeButtons(mode);

    if (mode === 'assembled') {
      state.xray = false;
      if (state.api && state.ready) state.api.setWireframe(false);
      if (state.isolatedPart >= 0 || state.hiddenParts.size > 0) showAllParts(false);
      seekToPercent(0);
      frameCameraForState(0.65);
    } else if (mode === 'exploded') {
      state.xray = false;
      if (state.api && state.ready) state.api.setWireframe(false);
      seekToPercent(100);
      frameCameraForState(0.7);
    } else if (mode === 'xray') {
      state.xray = true;
      if (state.explodePct < 35) seekToPercent(65);
      if (state.api && state.ready) {
        state.api.setWireframe(true, { color: 'FF7625AA' });
      }
      frameCameraForState(0.65);
    }
  }

  function togglePlayback() {
    if (!state.api || !state.ready) return;
    if (state.playing) {
      stopPlayback();
      return;
    }
    if (state.isolatedPart >= 0) showAllParts(false);
    if (state.explodePct >= 97) {
      setSliderUI(0);
      state.api.seekTo(MIN_ANIM_TIME);
    }
    state.playing = true;
    updatePlayButton();
    updateModeButtons('exploded');
    state.api.setCycleMode('one');
    state.api.setSpeed(2.2);
    state.api.play();
    state.api.setCameraLookAt([0.24, -0.29, 0.145], [0.015, 0.0, 0.074], 0.8);

    clearInterval(state.playPoll);
    state.playPoll = setInterval(() => {
      if (!state.playing || !state.api) return;
      state.api.getCurrentTime((err, sec) => {
        if (err || typeof sec !== 'number') return;
        const pct = timeToPct(sec);
        setSliderUI(pct);
        if (sec >= MAX_ANIM_TIME - 0.15) {
          stopPlayback();
          setSliderUI(100);
          state.api.seekTo(MAX_ANIM_TIME);
        }
      });
    }, 100);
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

  function resetView() {
    stopPlayback();
    state.flipped = false;
    state.xray = false;
    if (state.api && state.ready) state.api.setWireframe(false);
    showAllParts(false);
    updateModeButtons(state.explodePct >= 30 ? 'exploded' : 'assembled');
    frameCameraForState(0.55);
  }

  function selectPart(partId, opts = {}) {
    state.selectedPart = partId;
    renderChips();
    renderInspector();

    if (partId < 0) return;
    const part = PARTS[partId];
    if (opts.from3D) {
      showToast(part.short);
      return;
    }

    // When chosen from chips while assembled, gently open enough to reveal internal parts
    if (state.ready && state.explodePct < 20 && partId !== 0 && partId !== 3 && partId !== 11) {
      stopPlayback();
      updateModeButtons('exploded');
      seekToPercent(part.explodeAt || 65);
      frameCameraForState(0.65);
    } else if (state.ready && partId === 11 && !state.flipped && state.explodePct < 30) {
      flipCamera();
    }
  }

  function prefillDevis(part) {
    const typeEl = document.getElementById('type');
    const textEl = document.getElementById('problemText');
    if (typeEl) typeEl.value = part.pick;
    if (textEl) {
      textEl.value = `${part.name} : `;
      textEl.setCustomValidity('');
    }
    if (sectionEl.classList.contains('is-fullscreen')) toggleFullscreen(false);
    const devis = document.getElementById('devis');
    if (devis) {
      devis.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => textEl && textEl.focus(), 420);
    }
  }

  function renderChips() {
    if (!chipsEl) return;
    chipsEl.replaceChildren();
    PARTS.forEach(part => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isHidden = state.hiddenParts.has(part.id) || (state.isolatedPart >= 0 && state.isolatedPart !== part.id);
      btn.className = 'part-chip'
        + (state.selectedPart === part.id ? ' active' : '')
        + (isHidden ? ' is-hidden' : '');
      btn.setAttribute('aria-pressed', String(state.selectedPart === part.id));
      btn.innerHTML = `<span>${String(part.id + 1).padStart(2, '0')}</span>${part.short}`;
      btn.addEventListener('click', () => selectPart(part.id));
      chipsEl.appendChild(btn);
    });
  }

  function renderInspector() {
    if (!detailEl) return;
    if (state.selectedPart < 0) {
      detailEl.innerHTML = `
        <div class="part-empty">
          <span class="part-cat">12 composants détachables</span>
          <h3>Cliquez une pièce du téléphone</h3>
          <p>Faites pivoter ce vrai smartphone 3D, lancez le démontage animé ou sélectionnez un composant pour voir son rôle, l’isoler en 3D et connaître ses pannes fréquentes.</p>
          <div class="part-quick-actions">
            <button type="button" class="pill" data-quick="explode">Ouvrir en vue éclatée <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>
            <button type="button" class="ghost" data-quick="play">Animer le démontage</button>
          </div>
        </div>`;
      detailEl.querySelector('[data-quick="explode"]')?.addEventListener('click', () => setMode('exploded'));
      detailEl.querySelector('[data-quick="play"]')?.addEventListener('click', () => togglePlayback());
      return;
    }

    const part = PARTS[state.selectedPart];
    const isIsolated = state.isolatedPart === part.id;
    const isHidden = state.hiddenParts.has(part.id);
    const faultsHtml = part.faults.map(f => `<li>${f}</li>`).join('');

    detailEl.innerHTML = `
      <article class="part-card">
        <div class="part-head">
          <span class="part-cat">${part.category}</span>
          <span class="part-num">Composant ${String(part.id + 1).padStart(2, '0')} / ${PARTS.length}</span>
        </div>
        <h3>${part.name}</h3>

        <div class="part-3d-actions">
          <button type="button" class="part-3d-btn${isIsolated ? ' active' : ''}" data-part-action="isolate">
            ${isIsolated ? 'Afficher tout le téléphone' : 'Isoler cette pièce en 3D'}
          </button>
          <button type="button" class="part-3d-btn${isHidden ? ' active' : ''}" data-part-action="toggle-hide">
            ${isHidden ? 'Remettre la pièce' : 'Retirer cette pièce'}
          </button>
        </div>

        <div class="part-block">
          <h4>Définition</h4>
          <p>${part.definition}</p>
        </div>
        <div class="part-block">
          <h4>Pannes fréquentes</h4>
          <ul class="fault-list">${faultsHtml}</ul>
        </div>
        <div class="part-block part-atelier">
          <h4>Intervention à l’atelier</h4>
          <p>${part.repair}</p>
        </div>
        <div class="part-cta-row">
          <button type="button" class="pill" data-report-part>Signaler cette panne <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></button>
          <button type="button" class="ghost" data-clear-part>Vue globale</button>
        </div>
      </article>`;

    detailEl.querySelector('[data-part-action="isolate"]')?.addEventListener('click', () => toggleIsolatePart(part.id));
    detailEl.querySelector('[data-part-action="toggle-hide"]')?.addEventListener('click', () => toggleHidePart(part.id));
    detailEl.querySelector('[data-report-part]')?.addEventListener('click', () => prefillDevis(part));
    detailEl.querySelector('[data-clear-part]')?.addEventListener('click', () => {
      if (state.isolatedPart >= 0) showAllParts(true);
      selectPart(-1);
    });
  }

  function toggleFullscreen(force) {
    const next = typeof force === 'boolean' ? force : !sectionEl.classList.contains('is-fullscreen');
    sectionEl.classList.toggle('is-fullscreen', next);
    document.body.classList.toggle('explorer-lock', next);
    const fsBtn = sectionEl.querySelector('[data-action="fullscreen"]');
    if (fsBtn) fsBtn.setAttribute('aria-pressed', String(next));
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

  function initSketchfab() {
    if (state.initializing || state.ready) return;
    if (typeof window.Sketchfab !== 'function') {
      if (statusEl) {
        statusEl.classList.add('is-error');
        statusEl.innerHTML = '<span>Le lecteur 3D n’a pas pu se charger (vérifiez votre connexion).</span>';
      }
      return;
    }

    state.initializing = true;
    const client = new window.Sketchfab('1.12.1', frameEl);

    client.init(MODEL_UID, {
      autostart: 1,
      ui_infos: 0,
      ui_stop: 0,
      ui_watermark: 0,
      ui_hint: 0,
      ui_theme: 'dark',
      success: function (api) {
        state.api = api;
        api.addEventListener('viewerready', function () {
          state.ready = true;
          api.pause();
          api.setBackground({ color: [0.067, 0.067, 0.082] });
          applyTitaniumFinish(api);

          api.getSceneGraph((err, graph) => {
            if (!err && graph) indexSceneGraph(graph);
          });

          api.addEventListener('click', function (info) {
            if (!info || info.instanceID == null) return;
            const pid = state.nodeToPart.get(info.instanceID);
            if (typeof pid === 'number' && pid >= 0) {
              selectPart(pid, { from3D: true });
            }
          }, { pick: 'fast' });

          const startMode = state.pendingMode || 'assembled';
          state.pendingMode = null;

          if (startMode === 'exploded') {
            setMode('exploded');
          } else if (startMode === 'xray') {
            setMode('xray');
          } else {
            // Clean assembled start frame
            setSliderUI(0);
            updateModeButtons('assembled');
            api.seekTo(MIN_ANIM_TIME, () => {
              api.play(() => {
                setTimeout(() => {
                  api.pause(() => {
                    api.seekTo(MIN_ANIM_TIME);
                    frameCameraForState(0);
                    if (statusEl) statusEl.classList.add('is-ready');
                  });
                }, 90);
              });
            });
            return;
          }

          if (statusEl) statusEl.classList.add('is-ready');
        });
        api.start();
      },
      error: function () {
        state.initializing = false;
        if (statusEl) {
          statusEl.classList.add('is-error');
          statusEl.textContent = 'Impossible d’initialiser la scène 3D pour le moment.';
        }
      }
    });
  }

  // Bind UI controls
  modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (!state.ready) {
        state.pendingMode = btn.dataset.mode;
        initSketchfab();
      }
      setMode(btn.dataset.mode);
    });
  });

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      if (!state.ready) initSketchfab();
      else togglePlayback();
    });
  }

  if (restoreBtn) {
    restoreBtn.addEventListener('click', () => {
      showAllParts(true);
      showToast('Toutes les pièces réaffichées');
    });
  }

  if (sliderEl) {
    sliderEl.addEventListener('input', () => {
      stopPlayback();
      const val = Number(sliderEl.value);
      updateModeButtons(state.xray ? 'xray' : (val >= 15 ? 'exploded' : 'assembled'));
      seekToPercent(val);
    });
  }

  sectionEl.querySelector('[data-action="zoom-in"]')?.addEventListener('click', () => zoomCamera(0.78));
  sectionEl.querySelector('[data-action="zoom-out"]')?.addEventListener('click', () => zoomCamera(1.26));
  sectionEl.querySelector('[data-action="flip"]')?.addEventListener('click', () => flipCamera());
  sectionEl.querySelector('[data-action="reset"]')?.addEventListener('click', () => resetView());
  sectionEl.querySelector('[data-action="fullscreen"]')?.addEventListener('click', () => toggleFullscreen());

  document.addEventListener('keydown', e => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === 'Escape' && sectionEl.classList.contains('is-fullscreen')) {
      toggleFullscreen(false);
    } else if ((e.key === 'r' || e.key === 'R') && sectionEl.getBoundingClientRect().top < window.innerHeight && sectionEl.getBoundingClientRect().bottom > 0) {
      resetView();
    }
  });

  // Render initial chips & inspector immediately (no waiting for 3D network)
  renderChips();
  renderInspector();

  // Public hook used by gallery & links
  window.ot404Explorer = {
    open(mode = 'exploded') {
      sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (state.ready) {
        setMode(mode);
      } else {
        state.pendingMode = mode;
        initSketchfab();
      }
    },
    selectPart(id) {
      selectPart(id);
    },
    setMode(mode) {
      setMode(mode);
    },
    getState() {
      return {
        ready: state.ready,
        mode: state.mode,
        explodePct: state.explodePct,
        selectedPart: state.selectedPart,
        isolatedPart: state.isolatedPart,
        hiddenCount: state.hiddenParts.size,
        indexedNodes: state.nodeToPart.size
      };
    }
  };

  // Lazy-init when scrolling near the 3D section (or immediately if already visible)
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      entries => {
        if (entries.some(e => e.isIntersecting)) {
          io.disconnect();
          initSketchfab();
        }
      },
      { rootMargin: '500px 0px' }
    );
    io.observe(sectionEl);
  } else {
    initSketchfab();
  }
})();
