/* Urinight Pro — game loop, input, HUD, screens, result flow and rendering */
(function (root) {
  'use strict';
  const UP = root.UP;
  if (!UP) return;
  const A = UP.Art;
  const W = UP.WORLD;
  const Store = UP.Store;
  const sound = UP.sound;
  const doc = root.document;
  const $ = function (id) { return doc.getElementById(id); };
  const STEP = 1 / 60;
  const clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  const rand = function (a, b) { return a + Math.random() * (b - a); };
  const randi = function (a, b) { return Math.floor(rand(a, b + 1)); };
  const pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  const fmtInt = function (n) { return Math.round(n || 0).toLocaleString('en-US'); };
  const fmtSpill = function (v) { return v < 9.95 ? (Math.round(v * 10) / 10).toFixed(1) : String(Math.round(v)); };

  /* ---------- DOM cache ---------- */
  const el = {
    app: $('app'),
    gameScreen: $('gameScreen'), titleScreen: $('titleScreen'), stageWrap: $('stageWrap'), stage: $('stage'),
    canvas: $('gameCanvas'), heroCanvas: $('heroCanvas'),
    fireBtn: $('fireBtn'), hintPill: $('hintPill'), levelBanner: $('levelBanner'),
    bannerKicker: $('bannerKicker'), bannerTitle: $('bannerTitle'), bannerTip: $('bannerTip'),
    hud: $('hud'), btnHome: $('btnHome'), hudKicker: $('hudKicker'), hudLevel: $('hudLevel'), hudLevelName: $('hudLevelName'),
    scoreChip: $('scoreChip'), hudScore: $('hudScore'),
    streamValue: $('streamValue'), streamFill: $('streamFill'),
    fillValue: $('fillValue'), fillFill: $('fillFill'),
    spillChip: $('spillChip'), spillFill: $('spillFill'), spillValue: $('spillValue'), spillMarker: $('spillMarker'),
    windChip: $('windChip'), windArrow: $('windArrow'), windValue: $('windValue'),
    btnRestart: $('btnRestart'), btnMuteHud: $('btnMuteHud'), btnMuteTitle: $('btnMuteTitle'), btnReels: $('btnReels'),
    objectiveKicker: $('objectiveKicker'), objectiveTip: $('objectiveTip'),
    aimBadge: $('aimBadge'), aimDot: $('aimDot'), aimAngle: $('aimAngle'), aimPower: $('aimPower'),
    aimDotMobile: $('aimDotMobile'), aimAngleMobile: $('aimAngleMobile'), aimPowerMobile: $('aimPowerMobile'),
    btnPlay: $('btnPlay'), playKicker: $('playKicker'), playLabel: $('playLabel'),
    btnLevels: $('btnLevels'), levelsSub: $('levelsSub'), btnEndless: $('btnEndless'), endlessSub: $('endlessSub'),
    btnOutfits: $('btnOutfits'), outfitsSub: $('outfitsSub'),
    statCleared: $('statCleared'), statStars: $('statStars'), statPoints: $('statPoints'), statEndless: $('statEndless'),
    heroCaption: $('heroCaption'), updateBanner: $('updateBanner'), editionBadge: $('editionBadge'),
    levelSelect: $('levelSelect'), btnLevelsBack: $('btnLevelsBack'), levelsStarTotal: $('levelsStarTotal'),
    chapterStrip: $('chapterStrip'), levelGrid: $('levelGrid'), levelPager: $('levelPager'),
    outfitsScreen: $('outfitsScreen'), btnOutfitsBack: $('btnOutfitsBack'), outfitsPoints: $('outfitsPoints'),
    outfitList: $('outfitList'), trailList: $('trailList'),
    pauseScreen: $('pauseScreen'), pauseLevel: $('pauseLevel'), btnResume: $('btnResume'),
    btnPauseRestart: $('btnPauseRestart'), btnPauseLevels: $('btnPauseLevels'), btnPauseTitle: $('btnPauseTitle'),
    resultScreen: $('resultScreen'), resultPanel: $('resultPanel'), resultRibbon: $('resultRibbon'),
    resultKicker: $('resultKicker'), resultTitle: $('resultTitle'), resultSubtitle: $('resultSubtitle'),
    resultStars: $('resultStars'), resultStats: $('resultStats'), resultUnlock: $('resultUnlock'),
    resultNewBest: $('resultNewBest'), resultActions: $('resultActions'),
    globalToast: $('globalToast')
  };
  const gctx = el.canvas.getContext('2d', { alpha: false });
  const hctx = el.heroCanvas.getContext('2d', { alpha: false });
  const streamMeter = el.streamFill.closest('.meter') || el.streamFill.parentElement.parentElement;
  const fillMeter = el.fillFill.closest('.meter') || el.fillFill.parentElement.parentElement;

  /* ---------- state ---------- */
  const state = {
    screen: 'title', modal: null, levelsReturn: 'title',
    mode: 'campaign', levelId: 1, level: null, engine: null,
    paused: false, fxTime: 0, acc: 0,
    endAt: 0, roundEnding: false,
    fx: null, attract: null, result: null, resultTimers: [], attractTime: 0, captionIndex: 0,
    drag: { id: null, active: false, steering: false, moved: false, startX: 0, startY: 0, lastX: 0, lastY: 0, startAngle: 46 },
    fireId: null, fireHeld: false, spaceHeld: false,
    hudCache: {}, bowlTick: 0,
    toastTimer: null, bannerHideAt: 0, hintHideAt: 0,
    canvasSize: { w: 0, h: 0, dpr: 1 }, heroSize: { w: 0, h: 0 },
    endless: null, endlessScored: false,
    previewInfo: null, resultSerial: 0,
    levelPage: 1,
    updateChecked: false, updateInfo: null
  };

  function makeFx() {
    return { particles: [], splashes: [], puddleX: 1000, spillAnchor: null, shake: 0, lastWindSign: 0, gustCooldown: 0 };
  }
  function showEl(node) { if (node) { node.classList.remove('is-hidden'); node.setAttribute('aria-hidden', 'false'); } }
  function hideEl(node) { if (node) { node.classList.add('is-hidden'); node.setAttribute('aria-hidden', 'true'); } }
  function blurActive() {
    const ae = doc.activeElement;
    if (ae && ae !== doc.body && typeof ae.blur === 'function') { try { ae.blur(); } catch (e) {} }
  }

  /* ---------- toast + audio unlock ---------- */
  function showToast(msg, ms) {
    if (!el.globalToast) return;
    el.globalToast.textContent = msg;
    el.globalToast.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { el.globalToast.classList.remove('show'); }, ms || 2200);
  }
  function unlockAudio() {
    sound.init();
    sound.unlock();
    sound.setMuted(!!Store.state.mute);
  }
  function applyMuteUI() {
    const m = !!Store.state.mute;
    sound.setMuted(m);
    [el.btnMuteHud, el.btnMuteTitle].forEach(function (b) {
      if (!b) return;
      b.classList.toggle('is-muted', m);
      const use = b.querySelector('use');
      if (use) { use.setAttribute('href', m ? '#i-mute' : '#i-sound'); use.setAttribute('xlink:href', m ? '#i-mute' : '#i-sound'); }
      b.setAttribute('aria-label', m ? 'Unmute sound' : 'Mute sound');
      b.setAttribute('aria-pressed', m ? 'true' : 'false');
      b.title = m ? 'Unmute (M)' : 'Mute (M)';
    });
  }
  function toggleMute() {
    const m = Store.setMuted(!Store.state.mute);
    applyMuteUI();
    if (!m) { unlockAudio(); sound.click(); }
    showToast(m ? 'Sound muted' : 'Sound on', 1400);
  }

  /* ---------- Clean Reels Mode (hides extra HUD buttons for short-form recording) ---------- */
  function applyReelsUI() {
    const on = !!Store.state.reels;
    if (el.app) el.app.classList.toggle('reels-mode', on);
    if (el.gameScreen) el.gameScreen.classList.toggle('reels-mode', on);
    if (el.btnReels) {
      el.btnReels.setAttribute('aria-pressed', on ? 'true' : 'false');
      el.btnReels.title = on ? 'Clean Reels Mode: ON (C)' : 'Clean Reels Mode: OFF (C)';
    }
  }
  function toggleReels() {
    const on = Store.setReels(!Store.state.reels);
    applyReelsUI();
    showToast(on ? 'Clean Reels Mode ON — extra buttons hidden' : 'Clean Reels Mode OFF', 1700);
  }

  /* ---------- seamless in-app update check (silent offline) ---------- */
  function parseVersion(v) {
    const m = String(v == null ? '' : v).trim().match(/(\d+)(?:\.(\d+))?(?:\.(\d+))?/);
    if (!m) return null;
    return [parseInt(m[1], 10) || 0, parseInt(m[2] || '0', 10) || 0, parseInt(m[3] || '0', 10) || 0];
  }
  function isNewerVersion(remote, local) {
    const a = parseVersion(remote), b = parseVersion(local);
    if (!a || !b) return false;
    for (let i = 0; i < 3; i++) {
      if (a[i] > b[i]) return true;
      if (a[i] < b[i]) return false;
    }
    return false;
  }
  function showUpdateBanner(url, tag) {
    if (!el.updateBanner || !url) return;
    state.updateInfo = { url: url, tag: tag || '' };
    el.updateBanner.setAttribute('data-url', url);
    el.updateBanner.classList.remove('is-hidden');
  }
  function openUpdateUrl() {
    const info = state.updateInfo;
    if (!info || !info.url) return;
    unlockAudio(); sound.click();
    try {
      if (typeof root.open === 'function') { root.open(info.url, '_blank', 'noopener'); return; }
    } catch (e) {}
    try {
      const a = doc.createElement('a');
      a.href = info.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
    } catch (e) {}
  }
  function checkForUpdate(force) {
    if (state.updateChecked && !force) return;
    state.updateChecked = true;
    const fetchFn = root.fetch;
    if (typeof fetchFn !== 'function' || !UP.UPDATE_API) return;
    let ctrl = null;
    try { if (typeof root.AbortController === 'function') ctrl = new root.AbortController(); } catch (e) {}
    const timer = setTimeout(function () { try { if (ctrl) ctrl.abort(); } catch (e) {} }, 7000);
    let req;
    try {
      req = fetchFn.call(root, UP.UPDATE_API, {
        method: 'GET', cache: 'no-store',
        headers: { 'Accept': 'application/vnd.github+json' },
        signal: ctrl ? ctrl.signal : undefined
      });
    } catch (e) { clearTimeout(timer); return; }
    if (!req || typeof req.then !== 'function') { clearTimeout(timer); return; }
    req.then(function (res) {
      if (!res || res.ok === false || typeof res.json !== 'function') return null;
      return res.json();
    }).then(function (data) {
      clearTimeout(timer);
      if (!data || !data.tag_name) return;
      if (!isNewerVersion(data.tag_name, UP.APP_VERSION)) return;
      const assets = Array.isArray(data.assets) ? data.assets : [];
      let url = '';
      for (let i = 0; i < assets.length; i++) {
        const a = assets[i];
        if (a && typeof a.browser_download_url === 'string' && /\.apk(\?|#|$)/i.test(a.browser_download_url)) { url = a.browser_download_url; break; }
      }
      if (!url) url = typeof data.html_url === 'string' && data.html_url ? data.html_url : UP.RELEASE_PAGE;
      showUpdateBanner(url, data.tag_name);
    }).catch(function () { clearTimeout(timer); });
  }

  /* ---------- Amit's closet: outfits & stream trails ---------- */
  function buildCosmetics() {
    const st = Store.state;
    const pts = st.points || 0;
    if (el.outfitsPoints) el.outfitsPoints.textContent = fmtInt(pts);
    function cardHtml(item, kind, equipped, unlocked) {
      const cost = item.cost || 0;
      const pct = cost > 0 ? Math.max(0, Math.min(100, Math.round((pts / cost) * 100))) : 100;
      const costHtml = unlocked
        ? '<span class="cc-cost free">' + (cost > 0 ? '✓ Unlocked' : '✓ Free') + '</span>'
        : '<span class="cc-cost">🔒 ' + fmtInt(cost) + ' pts · ' + fmtInt(Math.min(pts, cost)) + '/' + fmtInt(cost) + '</span>' +
          '<span class="cc-bar"><i style="--p:' + pct + '%"></i></span>';
      return '<button class="cosmetic-card' + (equipped ? ' equipped' : '') + (unlocked ? '' : ' locked') + '" type="button"' +
        ' data-kind="' + kind + '" data-id="' + item.id + '" aria-pressed="' + (equipped ? 'true' : 'false') + '"' +
        (unlocked ? '' : ' aria-disabled="true"') + '>' +
        '<span class="cc-badge" style="--cc:' + (item.color || '#2d6a8a') + '">' + (item.badge || '★') + '</span>' +
        '<span class="cc-body"><span class="cc-title"><b>' + item.name + '</b>' +
        (equipped ? '<em class="cc-state">EQUIPPED</em>' : '') + '</span>' +
        '<small>' + (item.sub || '') + '</small>' + costHtml + '</span></button>';
    }
    if (el.outfitList) {
      let html = '';
      (UP.OUTFITS || []).forEach(function (o) { html += cardHtml(o, 'outfit', st.outfit === o.id, Store.outfitUnlocked(o.id)); });
      el.outfitList.innerHTML = html;
    }
    if (el.trailList) {
      let html = '';
      (UP.TRAILS || []).forEach(function (tr) { html += cardHtml(tr, 'trail', st.trail === tr.id, Store.trailUnlocked(tr.id)); });
      el.trailList.innerHTML = html;
    }
  }
  function findCosmetic(kind, id) {
    const list = kind === 'outfit' ? (UP.OUTFITS || []) : (UP.TRAILS || []);
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function openOutfits() {
    buildCosmetics();
    state.modal = 'outfits';
    showEl(el.outfitsScreen);
  }
  function closeOutfits() {
    hideEl(el.outfitsScreen);
    if (state.modal === 'outfits') state.modal = null;
  }

  /* ---------- canvas fitting ---------- */
  function fitCanvas() {
    if (state.screen !== 'game') return;
    const wrap = el.stageWrap;
    const cw = wrap.clientWidth || root.innerWidth || 800;
    const ch = wrap.clientHeight || root.innerHeight || 450;
    if (cw < 10 || ch < 10) return;
    const dpr = Math.min(2.5, Math.max(1, root.devicePixelRatio || 1));
    const bw = Math.max(320, Math.round(cw * dpr)), bh = Math.max(180, Math.round(ch * dpr));
    if (el.canvas.width !== bw || el.canvas.height !== bh) { el.canvas.width = bw; el.canvas.height = bh; }
    /* Edge-to-edge: the 1600x900 arena is contained uniformly and the bathroom is extended
       past it on all sides so the canvas always fills 100vw x 100vh with no letterbox bars. */
    const scale = Math.min(cw / W.W, ch / W.H);
    const ox = (cw - W.W * scale) / 2, oy = (ch - W.H * scale) / 2;
    state.canvasSize = {
      w: cw, h: ch, dpr: dpr, scale: scale, ox: ox, oy: oy,
      arenaW: W.W * scale, arenaH: W.H * scale
    };
  }
  function fitHero() {
    const cw = el.heroCanvas.clientWidth, ch = el.heroCanvas.clientHeight;
    if (cw < 10 || ch < 10) return;
    const dpr = Math.min(2, Math.max(1, root.devicePixelRatio || 1));
    const bw = Math.round(cw * dpr), bh = Math.round(ch * dpr);
    if (el.heroCanvas.width !== bw || el.heroCanvas.height !== bh) { el.heroCanvas.width = bw; el.heroCanvas.height = bh; }
    state.heroSize = { w: bw, h: bh };
  }

  /* ---------- live title demo ---------- */
  const CAPTIONS = [
    'Drag to aim. Hold FIRE to flush your doubts away.',
    'Hold FIRE for surgical bursts.',
    'Trust the dotted arc.',
    'Bank shots off mirrors and trays.',
    '40 levels. One golden throne.'
  ];
  const ATTRACT_ANGLE = 24, ATTRACT_POWER = 0.86;

  function resetAttract() {
    const at = state.attract;
    at.engine = new UP.Engine(UP.ATTRACT_LEVEL, { seed: 4242, startAngle: ATTRACT_ANGLE, startPower: ATTRACT_POWER });
    at.fx = makeFx();
    at.fx.puddleX = Math.round(at.engine.toilet.x - 60);
    at.wait = 0.8; at.hold = 0; at.acc = 0;
  }
  function initAttract() {
    state.attract = { engine: null, fx: makeFx(), wait: 0.8, hold: 0, acc: 0 };
    resetAttract();
    state.attractTime = 0; state.captionIndex = 0;
    if (el.heroCaption) el.heroCaption.textContent = CAPTIONS[0];
  }
  function updateAttract(dt) {
    const at = state.attract; if (!at || !at.engine) return;
    state.attractTime += dt;
    if (state.attractTime > 4.6) {
      state.attractTime = 0;
      state.captionIndex = (state.captionIndex + 1) % CAPTIONS.length;
      if (el.heroCaption) el.heroCaption.textContent = CAPTIONS[state.captionIndex];
    }
    const eng = at.engine;
    if (eng.phase === 'aiming') {
      if (at.wait > 0) at.wait -= dt;
      else eng.startFiring('auto');
    }
    if (eng.phase === 'won' || eng.phase === 'lost') {
      at.hold += dt;
      if (at.hold > (eng.phase === 'won' ? 2.7 : 1.4)) { resetAttract(); return; }
    }
    at.acc += dt;
    let n = 0;
    while (at.acc >= STEP && n < 4) {
      eng.step(STEP); at.acc -= STEP; n++;
      handleEvents(eng.drainEvents(), at.fx, eng, true);
    }
    if (n === 4) at.acc = 0;
    updateFx(at.fx, dt, eng);
  }
  function renderAttract() {
    const at = state.attract; if (!at || !at.engine) return;
    const c = el.heroCanvas;
    if ((c.width === 300 && c.height === 150) || state.heroSize.w === 0) fitHero();
    if (c.width < 10) return;
    hctx.setTransform(c.width / W.W, 0, 0, c.height / W.H, 0, 0);
    hctx.fillStyle = '#0e2c48'; hctx.fillRect(0, 0, W.W, W.H);
    paintWorld(hctx, at.engine, at.fx, { hud: false, preview: true });
  }

  /* ---------- particle helpers ---------- */
  function addParticle(fx, p) {
    const list = fx.particles;
    if (list.length > 330) list.splice(0, list.length - 330 + 1);
    if (p.life == null) p.life = 0.6;
    if (p.maxLife == null) p.maxLife = p.life;
    if (p.vx == null) p.vx = 0;
    if (p.vy == null) p.vy = 0;
    if (p.rot == null) p.rot = 0;
    list.push(p);
  }
  function fxRing(fx, x, y, size, opts) {
    opts = opts || {};
    addParticle(fx, {
      kind: 'ring', x: x, y: y, vy: opts.vy || 0, life: opts.life || 0.5, size: size,
      color: opts.color || 'rgba(255,255,255,.85)', lineWidth: opts.lineWidth || 4,
      squash: opts.squash != null ? opts.squash : 0.42
    });
  }
  function fxDrops(fx, x, y, n, opts) {
    opts = opts || {};
    const spread = opts.spread || 150, up = opts.up || 180, grav = opts.gravity != null ? opts.gravity : 900;
    for (let i = 0; i < n; i++) {
      addParticle(fx, {
        kind: 'drop', x: x + rand(-8, 8), y: y + rand(-4, 4),
        vx: rand(-1, 1) * spread + (opts.vx || 0) * 0.3,
        vy: -rand(up * 0.35, up) + (opts.vy || 0) * 0.1,
        gravity: grav, life: rand(0.4, 0.78), size: rand(3.6, opts.size || 8),
        color: opts.color || '#ffd23f'
      });
    }
  }
  function fxSparks(fx, x, y, n, color) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(90, 300);
      addParticle(fx, {
        kind: 'spark', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        gravity: 320, drag: 0.97, life: rand(0.32, 0.6), size: rand(6, 11),
        rot: rand(0, 6.2), spin: rand(-7, 7), color: color || '#ffffff'
      });
    }
  }
  function fxText(fx, x, y, text, color, size) {
    addParticle(fx, {
      kind: 'text', x: x, y: y, vx: rand(-10, 10), vy: -76, gravity: 18, drag: 0.99,
      life: 0.95, text: text, color: color || '#ffe66d', size: size || 28, scale: 0.4
    });
  }
  function fxConfetti(fx, x, y, n, spread) {
    const colors = ['#ffd23f', '#ff6b57', '#2ee6c4', '#4fd6ff', '#9b7bff', '#ffffff'];
    for (let i = 0; i < n; i++) {
      addParticle(fx, {
        kind: 'confetti', x: x + rand(-spread, spread), y: y + rand(-26, 26),
        vx: rand(-150, 150), vy: -rand(180, 540), gravity: 640, drag: 0.985,
        life: rand(1.3, 2.3), size: rand(5, 10.5), rot: rand(0, 6.28), spin: rand(-9, 9),
        color: colors[randi(0, colors.length - 1)]
      });
    }
  }

  function handleEvents(events, fx, eng, silent) {
    if (!events || !events.length) return;
    const level = eng.level;
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (ev.type === 'bowl') {
        const gain = ev.value * (level.fillMult || W.FILL_MULT);
        fxRing(fx, ev.x, ev.y + 28, 20 + Math.random() * 8, { color: 'rgba(255,255,255,.9)', squash: 0.36, life: 0.45, lineWidth: 3.5 });
        fxDrops(fx, ev.x, ev.y + 20, 3, { color: '#ffe27a', up: 170, spread: 95, size: 5.5 });
        state.bowlTick++;
        if (state.bowlTick % 4 === 1) fxText(fx, clamp(ev.x, 430, 1560), ev.y - 56, '+' + gain.toFixed(0) + '%', '#ffe66d', 30);
        if (!silent) { if (state.bowlTick % 9 === 0) sound.bowlPlop(); else sound.bowlDrop(); }
      } else if (ev.type === 'spill') {
        const px = clamp(ev.x, 170, 1470);
        if (fx.spillAnchor == null) { fx.puddleX = px; fx.spillAnchor = true; }
        else fx.puddleX = clamp(fx.puddleX + (px - fx.puddleX) * 0.14, 170, 1470);
        fx.splashes.push({ x: px, t: eng.time });
        if (fx.splashes.length > 16) fx.splashes.shift();
        fxRing(fx, ev.x, ev.y + 2, 18, { color: 'rgba(255,228,130,.95)', squash: 0.32, life: 0.42, lineWidth: 4 });
        fxDrops(fx, ev.x, ev.y - 4, randi(4, 7), { color: '#ffd23f', up: 310, spread: 190, size: 8.5 });
        fx.shake = Math.min(17, fx.shake + 2.4);
        if (!silent) sound.floorSplat();
      } else if (ev.type === 'bounce') {
        const kind = ev.kind || 'mat';
        if (kind === 'mirror' || kind === 'tray') {
          fxSparks(fx, ev.x, ev.y, 6, kind === 'mirror' ? '#d9f7ff' : '#fff1c2');
          if (!silent) sound.bounce(ev.impact, kind);
        } else if (kind === 'sign' || kind === 'mat') {
          fxRing(fx, ev.x, ev.y, 24, { color: 'rgba(255,255,255,.75)', squash: 0.6, life: 0.32 });
          fxDrops(fx, ev.x, ev.y - 6, 3, { color: '#ffd95a', up: 190, spread: 110, size: 5.5 });
          if (!silent) sound.bounce(ev.impact, kind);
        } else if (kind === 'lid') {
          fxSparks(fx, ev.x, ev.y, 3, '#cfe6f5');
          if (!silent) sound.bounce(ev.impact, 'lid');
        } else if (kind === 'rim') {
          fxSparks(fx, ev.x, ev.y, 2, '#ffffff');
          if (!silent) sound.bounce(ev.impact, 'rim');
        } else {
          fxRing(fx, ev.x, ev.y, 16, { color: 'rgba(255,255,255,.65)', squash: 0.5, life: 0.3, lineWidth: 3 });
          if (!silent) sound.bounce(ev.impact, kind);
        }
      } else if (ev.type === 'fireStart') {
        if (!silent && state.hintHideAt) { state.hintHideAt = 0; el.hintPill.classList.add('gone'); }
      } else if (ev.type === 'win') {
        fxConfetti(fx, W.W / 2, 150, 54, 690);
        fxConfetti(fx, eng.toilet.x, eng.toilet.mouthY - 100, 38, 195);
        for (let k = 0; k < 12; k++) {
          addParticle(fx, {
            kind: 'star', x: eng.toilet.x + rand(-150, 150), y: eng.toilet.mouthY - 40 + rand(-130, 60),
            vx: rand(-90, 90), vy: -rand(120, 300), gravity: 260, drag: 0.99,
            life: rand(0.8, 1.5), size: rand(10, 18), rot: rand(0, 6.2), spin: rand(-4, 4),
            color: k % 2 ? '#ffe66d' : '#ffd23f'
          });
        }
        fx.shake = Math.min(12, fx.shake + 5);
        if (!silent) onRoundWon(eng);
      } else if (ev.type === 'lose') {
        if (!silent) onRoundLost(eng, ev.reason);
      }
    }
  }

  function updateFx(fx, dt, eng) {
    if (!fx) return;
    if (dt > 0) {
      const ps = fx.particles;
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life -= dt;
        if (p.life <= 0) { ps.splice(i, 1); continue; }
        p.vy += (p.gravity || 0) * dt;
        if (p.drag) { const d = Math.pow(p.drag, dt * 60); p.vx *= d; p.vy *= d; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.rot += (p.spin || 0) * dt;
        if (p.kind === 'text') {
          const age = 1 - p.life / p.maxLife;
          p.scale = 0.55 + 0.65 * A.easeOutBack(Math.min(1, age * 5));
        }
        if (p.kind === 'confetti' && p.y > 985) p.life = Math.min(p.life, 0.12);
      }
      fx.shake *= Math.exp(-dt * 6.2);
    }
    if (fx.shake < 0.08) fx.shake = 0;
    const t = eng ? eng.time : 0;
    while (fx.splashes.length && t - fx.splashes[0].t > 0.75) fx.splashes.shift();
  }

  /* ---------- round outcomes ---------- */
  function computeStars(level, spill) {
    const s3 = level.star3 != null ? level.star3 : 0.25;
    const s2 = level.star2 != null ? level.star2 : 0.6;
    if (spill <= level.spillLimit * s3 + 1e-6) return 3;
    if (spill <= level.spillLimit * s2 + 1e-6) return 2;
    return 1;
  }
  function scoreEndlessRound(eng) {
    const lvl = eng.level, limit = lvl.spillLimit;
    let s = 500;
    s += Math.round(Math.max(0, 400 - eng.spill * 9));
    s += Math.round(Math.max(0, 250 - Math.max(0, eng.time - 5) * 18));
    if (eng.spill <= limit * 0.25) s += 300; else if (eng.spill <= limit * 0.5) s += 120;
    if (eng.bladder > 5) s += 100;
    return Math.max(100, Math.round(s / 10) * 10);
  }
  function updateScoreChip() {
    if (!state.endless) return;
    el.hudScore.textContent = fmtInt(state.endless.score);
  }

  function onRoundWon(eng) {
    state.roundEnding = true;
    state.endAt = state.fxTime + 2.2;
    cancelInputs();
    el.fireBtn.classList.add('is-disabled');
    el.fireBtn.classList.remove('is-holding');
    sound.updateStream(false, 0);
    sound.flush();
    sound.fanfare();
    if (state.mode === 'endless' && state.endless && !state.endlessScored) {
      state.endlessScored = true;
      const rs = scoreEndlessRound(eng);
      state.endless.lastRoundScore = rs;
      state.endless.topRound = Math.max(state.endless.topRound || 0, rs);
      state.endless.score += rs;
      state.endless.rounds += 1;
      const info = Store.recordEndless(state.endless.score, state.endless.rounds);
      state.endless.newBest = state.endless.newBest || info.newBest;
      state.endless.pointsAwarded = (state.endless.pointsAwarded || 0) + (info.pointsAwarded || 0);
      if (info.newOutfits && info.newOutfits.length) state.endless.newOutfits = (state.endless.newOutfits || []).concat(info.newOutfits);
      if (info.newTrails && info.newTrails.length) state.endless.newTrails = (state.endless.newTrails || []).concat(info.newTrails);
      updateScoreChip();
    }
  }
  function onRoundLost(eng, reason) {
    state.roundEnding = true;
    state.endAt = state.fxTime + 1.6;
    cancelInputs();
    el.fireBtn.classList.add('is-disabled');
    el.fireBtn.classList.remove('is-holding');
    state.fx.shake = 15;
    if (reason === 'spill') sound.bigSplat();
    sound.fail(reason);
  }

  /* ---------- result overlay builders ---------- */
  function statHtml(icon, tone, label, value) {
    return '<div class="rs-item ' + (tone || '') + '"><svg><use href="#' + icon + '"></use></svg>' +
      '<span class="rs-label">' + label + '</span><b class="rs-value">' + value + '</b></div>';
  }
  function actionBtn(action, label, icon, cls, primary) {
    return '<button class="btn ' + (cls || 'btn-secondary') + '" type="button" data-action="' + action + '"' +
      (primary ? ' id="btnResultNext"' : '') + '><svg><use href="#' + icon + '"></use></svg>' + label + '</button>';
  }
  function clearResultTimers() {
    state.resultTimers.forEach(function (t) { clearTimeout(t); });
    state.resultTimers = [];
  }
  function setStars(stars, withSound) {
    const nodes = el.resultStars.querySelectorAll('.r-star');
    for (let i = 0; i < nodes.length; i++) nodes[i].classList.remove('earned');
    for (let i = 0; i < stars && i < nodes.length; i++) {
      if (withSound) {
        (function (idx) {
          state.resultTimers.push(setTimeout(function () {
            if (nodes[idx]) nodes[idx].classList.add('earned');
            if (state.modal === 'result') sound.starDing(idx);
          }, 360 + idx * 240));
        })(i);
      } else {
        nodes[i].classList.add('earned');
      }
    }
  }
  function showResultScreen() {
    el.resultNewBest.classList.toggle('is-hidden', !state.result || !state.result.newBest);
    showEl(el.resultScreen);
    el.resultScreen.scrollTop = 0;
    const primary = el.resultActions.querySelector('#btnResultNext');
    if (primary) { try { primary.focus({ preventScroll: true }); } catch (e) { primary.focus(); } }
  }

  function showResult() {
    if (state.modal === 'result') return;
    state.roundEnding = false; state.endAt = 0;
    state.modal = 'result';
    sound.updateStream(false, 0);
    cancelInputs();
    el.fireBtn.classList.add('is-disabled');
    if (state.mode === 'endless') {
      if (state.engine.phase === 'won') showEndlessRoundResult();
      else showEndlessFinalResult('lost', state.engine.loseReason || 'spill');
    } else showCampaignResult();
  }

  function showCampaignResult() {
    const eng = state.engine, level = state.level, id = state.levelId;
    const won = eng.phase === 'won';
    const st = Store.state;
    clearResultTimers();
    el.resultPanel.classList.remove('endless-win');
    el.resultPanel.classList.toggle('lose', !won);
    el.resultUnlock.classList.add('is-hidden'); el.resultUnlock.innerHTML = '';
    const stars = won ? computeStars(level, eng.spill) : 0;
    let info = null;
    if (won) info = Store.recordLevel(id, stars, { time: eng.time, spill: eng.spill });
    const chapter = (level.chapter || '').toUpperCase();
    const maxLevel = Store.LEVEL_COUNT || UP.LEVEL_COUNT || UP.LEVELS.length;
    const isFinal = !!level.finalLevel || id === UP.FINAL_LEVEL_ID;
    el.resultKicker.textContent = 'LEVEL ' + pad2(id) + ' · ' + level.name.toUpperCase();
    if (won) {
      el.resultRibbon.textContent = isFinal ? 'FINAL BOSS DOWN' : (stars === 3 ? 'PERFECT POUR' : 'LEVEL CLEAR');
      if (stars === 3) { el.resultTitle.textContent = 'BULLSEYE!'; el.resultSubtitle.textContent = 'Surgical aim. Not a drop out of place.'; }
      else if (stars === 2) { el.resultTitle.textContent = 'FLUSHED WITH FLAIR!'; el.resultSubtitle.textContent = 'A confident pour — just a few splashes to polish.'; }
      else { el.resultTitle.textContent = 'LEVEL CLEAR!'; el.resultSubtitle.textContent = 'It was not pretty, but the bowl is full!'; }
    } else if (eng.loseReason === 'spill') {
      el.resultRibbon.textContent = 'TOO MUCH SPLASH';
      el.resultTitle.textContent = 'FLOODED!';
      el.resultSubtitle.textContent = 'The floor took more than the bowl. Ease off the pressure and save some stream for the throne!';
    } else {
      el.resultRibbon.textContent = 'STREAM RAN DRY';
      el.resultTitle.textContent = 'RUNNING ON EMPTY!';
      el.resultSubtitle.textContent = 'The stream ran dry before the bowl filled. Tighten your aim, or hold FIRE for short bursts.';
    }
    setStars(stars, won);
    const bestStars = won && info ? info.bestStars : (st.stars[id] || 0);
    el.resultStats.innerHTML =
      statHtml('i-target', won ? 'gold' : '', 'FILL', Math.floor(eng.fill) + '%') +
      statHtml('i-drop', 'coral', 'SPILL', fmtSpill(eng.spill) + ' / ' + level.spillLimit) +
      statHtml('i-bolt', 'green', 'TIME', UP.formatTime(eng.winTime || eng.time)) +
      statHtml('i-star', 'gold', 'BEST RATING', bestStars + ' / 3');
    const notes = [];
    if (won && info) {
      if (info.pointsAwarded) notes.push('+' + fmtInt(info.pointsAwarded) + ' Aim Points earned — ' + fmtInt(info.points) + ' total.');
      if (info.firstClear && info.unlockedNext && id < maxLevel) notes.push('Level ' + info.unlockedNext + ' unlocked — ' + UP.getLevel(info.unlockedNext).name + '!');
      if (info.endlessJustUnlocked) notes.push('Endless Arcade unlocked! Find it on the title screen.');
      (info.newOutfits || []).forEach(function (o) { notes.push('New outfit unlocked: ' + o.name + '! Equip it from Outfits & Trails.'); });
      (info.newTrails || []).forEach(function (tr) { notes.push('New stream trail unlocked: ' + tr.name + '! Equip it from Outfits & Trails.'); });
      if (isFinal && info.allClearedNow) notes.push('Crown claimed — all ' + maxLevel + ' levels cleared with ' + info.totalStars + ' / ' + Store.TOTAL_STARS + ' stars!');
    }
    if (notes.length) {
      el.resultUnlock.innerHTML = '<svg><use href="#i-sparkle"></use></svg><span>' + notes.join('<br>') + '</span>';
      el.resultUnlock.classList.remove('is-hidden');
    }
    const nextId = id + 1;
    const hasNext = won && nextId <= maxLevel;
    let html = '';
    if (won) {
      if (hasNext) html += actionBtn('next', 'NEXT LEVEL · ' + pad2(nextId), 'i-next', 'btn-primary', true);
      else html += actionBtn('title', 'BACK TO TITLE', 'i-home', 'btn-primary', true);
    } else {
      html += actionBtn('retry', 'RETRY LEVEL', 'i-restart', 'btn-primary', true);
    }
    html += actionBtn('share', 'SHARE SCORE', 'i-share', 'btn-ghost');
    if (won) html += actionBtn('retry', 'REPLAY', 'i-restart', 'btn-ghost');
    html += actionBtn('levels', 'LEVELS', 'i-levels', 'btn-ghost');
    if (!won) html += actionBtn('title', 'TITLE', 'i-home', 'btn-ghost');
    el.resultActions.innerHTML = html;
    state.result = {
      mode: 'campaign', won: won, id: id, stars: stars, nextId: hasNext ? nextId : null,
      fill: eng.fill, spill: eng.spill, time: eng.winTime || eng.time, newBest: false,
      chapter: chapter
    };
    if (won && info && info.firstClear && info.endlessJustUnlocked) {
      state.resultTimers.push(setTimeout(function () { if (state.modal === 'result') sound.unlockJingle(); }, 1050));
    }
    showResultScreen();
  }

  function showEndlessRoundResult() {
    const eng = state.engine, level = state.level, e = state.endless;
    clearResultTimers();
    el.resultPanel.classList.remove('lose');
    el.resultPanel.classList.add('endless-win');
    el.resultUnlock.classList.add('is-hidden'); el.resultUnlock.innerHTML = '';
    const stars = computeStars(level, eng.spill);
    el.resultKicker.textContent = 'ENDLESS ARCADE · ROUND ' + pad2(e.round);
    el.resultRibbon.textContent = 'ROUND CLEAR';
    if (stars === 3) { el.resultTitle.textContent = 'SPOTLESS ROUND!'; el.resultSubtitle.textContent = 'Clean pour, bonus banked. The arcade keeps rolling!'; }
    else if (stars === 2) { el.resultTitle.textContent = 'NICE POUR!'; el.resultSubtitle.textContent = 'Round cleared and points banked. Keep the streak alive!'; }
    else { el.resultTitle.textContent = 'ROUND CLEAR!'; el.resultSubtitle.textContent = 'Survived it! Next round is waiting — and it gets wilder.'; }
    setStars(stars, true);
    el.resultStats.innerHTML =
      statHtml('i-star', 'gold', 'ROUND SCORE', '+' + fmtInt(e.lastRoundScore)) +
      statHtml('i-trophy', '', 'TOTAL SCORE', fmtInt(e.score)) +
      statHtml('i-drop', 'coral', 'SPILL', fmtSpill(eng.spill) + ' / ' + level.spillLimit) +
      statHtml('i-bolt', 'green', 'ROUND TIME', UP.formatTime(eng.winTime || eng.time));
    el.resultActions.innerHTML =
      actionBtn('next', 'NEXT ROUND · ' + pad2(e.round + 1), 'i-next', 'btn-primary', true) +
      actionBtn('endless-end', 'BANK & END RUN', 'i-check', 'btn-secondary') +
      actionBtn('share', 'SHARE SCORE', 'i-share', 'btn-ghost');
    state.result = {
      mode: 'endless-round', won: true, stars: stars, roundScore: e.lastRoundScore,
      newBest: !!e.newBest
    };
    showResultScreen();
  }

  function showEndlessFinalResult(kind, reason) {
    const e = state.endless;
    clearResultTimers();
    el.resultPanel.classList.remove('endless-win');
    el.resultPanel.classList.add('lose');
    el.resultUnlock.classList.add('is-hidden'); el.resultUnlock.innerHTML = '';
    const info = Store.recordEndless(e.score, e.rounds);
    if (info.newBest) e.newBest = true;
    const banked = kind === 'banked';
    const wonRun = kind === 'banked';
    el.resultKicker.textContent = 'ENDLESS ARCADE · RUN COMPLETE';
    el.resultRibbon.textContent = banked ? 'SCORE BANKED' : (reason === 'spill' ? 'TOO MUCH SPLASH' : 'STREAM RAN DRY');
    if (banked) { el.resultTitle.textContent = 'SCORE BANKED!'; el.resultSubtitle.textContent = 'You walked away with ' + fmtInt(e.score) + ' points after ' + e.rounds + ' round' + (e.rounds === 1 ? '' : 's') + '. Solid run!'; }
    else if (reason === 'spill') { el.resultTitle.textContent = 'FLOODED!'; el.resultSubtitle.textContent = 'The arcade claims another victim on Round ' + pad2(e.round) + '. You banked ' + fmtInt(e.score) + ' points.'; }
    else { el.resultTitle.textContent = 'RUNNING ON EMPTY!'; el.resultSubtitle.textContent = 'Out of stream on Round ' + pad2(e.round) + '. You banked ' + fmtInt(e.score) + ' points.'; }
    setStars(0, false);
    el.resultStats.innerHTML =
      statHtml('i-trophy', 'gold', 'TOTAL SCORE', fmtInt(e.score)) +
      statHtml('i-check', 'green', 'ROUNDS CLEARED', String(e.rounds)) +
      statHtml('i-star', '', 'BEST SCORE', fmtInt(info.best)) +
      statHtml('i-bolt', 'coral', 'TOP ROUND', fmtInt(e.topRound || 0));
    el.resultActions.innerHTML =
      actionBtn('endless-again', 'PLAY AGAIN', 'i-restart', 'btn-primary', true) +
      actionBtn('share', 'SHARE SCORE', 'i-share', 'btn-ghost') +
      actionBtn('levels', 'LEVELS', 'i-levels', 'btn-ghost') +
      actionBtn('title', 'TITLE', 'i-home', 'btn-ghost');
    state.result = {
      mode: 'endless-final', won: wonRun, stars: 0, newBest: !!e.newBest,
      score: e.score, rounds: e.rounds, topRound: e.topRound || 0
    };
    let unlockNotes = [];
    if (info.newBest) { sound.unlockJingle(); }
    if (e.pointsAwarded) unlockNotes.push('+' + fmtInt(e.pointsAwarded) + ' Aim Points banked from personal bests!');
    (e.newOutfits || []).forEach(function (o) { unlockNotes.push('New outfit unlocked: ' + o.name + '!'); });
    (e.newTrails || []).forEach(function (tr) { unlockNotes.push('New stream trail unlocked: ' + tr.name + '!'); });
    if (unlockNotes.length) {
      el.resultUnlock.innerHTML = '<svg><use href="#i-sparkle"></use></svg><span>' + unlockNotes.join('<br>') + '</span>';
      el.resultUnlock.classList.remove('is-hidden');
    }
    showResultScreen();
  }

  /* ---------- share ---------- */
  function legacyCopy(text) {
    const ta = doc.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
    doc.body.appendChild(ta); ta.focus(); ta.select();
    let ok = false;
    try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
    doc.body.removeChild(ta);
    return ok;
  }
  function copyText(text) {
    return new Promise(function (resolve, reject) {
      let settled = false;
      function done(ok) { if (settled) return; settled = true; if (ok) resolve(true); else reject(new Error('copy failed')); }
      if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
        root.navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
      } else done(legacyCopy(text));
      setTimeout(function () { if (!settled) done(legacyCopy(text)); }, 900);
    });
  }
  function shareScore() {
    const r = state.result; if (!r) return;
    let text = '';
    if (r.mode === 'campaign') {
      const lvl = UP.getLevel(r.id);
      if (r.won) {
        text = 'Urinight Pro: Bathroom Aim Master — I cleared Level ' + r.id + ' "' + lvl.name + '" ' +
          '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) + '! Fill 100%, spill ' + fmtSpill(r.spill) + '/' + lvl.spillLimit +
          ', time ' + UP.formatTime(r.time) + '. Can you beat my aim?';
      } else {
        text = 'Urinight Pro: Bathroom Aim Master — Level ' + r.id + ' "' + lvl.name + '" is brutal! I only filled ' +
          Math.floor(r.fill) + '% of the bowl. Think you can flush it clean?';
      }
    } else {
      const e = state.endless || { score: 0, rounds: 0, topRound: 0 };
      text = 'Urinight Pro: Bathroom Aim Master — Endless Arcade: ' + fmtInt(e.score) + ' pts across ' + e.rounds +
        ' round' + (e.rounds === 1 ? '' : 's') + '! Top round ' + fmtInt(e.topRound || 0) + '. Beat that aim!';
    }
    copyText(text).then(function () {
      showToast('Score copied to clipboard — go brag a little!', 2300);
      sound.pop();
    }).catch(function () {
      showToast('Copy blocked by browser. Score: ' + text, 4200);
    });
  }

  /* ---------- round lifecycle ---------- */
  function invalidateSoundLoops() {
    state.sndStreamKey = null; state.sndT = -10;
  }

  function beginRound(level, engine, meta) {
    clearResultTimers();
    state.level = level; state.engine = engine;
    state.fx = makeFx();
    state.fx.puddleX = clamp(engine.toilet.x - 40, 220, 1400);
    state.fx.lastWindSign = 0;
    state.roundEnding = false; state.endAt = 0; state.acc = 0; state.paused = false;
    state.endlessScored = false; state.bowlTick = 0; state.previewInfo = null;
    state.drag.id = null; state.drag.active = false; state.drag.steering = false; state.drag.moved = false;
    state.fireId = null; state.fireHeld = false; state.spaceHeld = false;
    el.fireBtn.classList.remove('is-holding', 'is-disabled');
    el.canvas.classList.remove('is-dragging', 'is-firing');
    el.windChip.classList.remove('gust');
    el.aimBadge.classList.remove('dim');
    hideEl(el.resultScreen); hideEl(el.pauseScreen); hideEl(el.levelSelect); hideEl(el.titleScreen); hideEl(el.outfitsScreen);
    showEl(el.gameScreen);
    blurActive();
    state.screen = 'game'; state.modal = null;
    el.hudKicker.textContent = meta.kicker;
    el.hudLevel.textContent = meta.hudLevel;
    el.hudLevelName.textContent = meta.hudName;
    el.scoreChip.classList.toggle('is-hidden', !meta.score);
    if (meta.score) updateScoreChip();
    el.bannerKicker.textContent = meta.bannerKicker;
    el.bannerTitle.textContent = meta.bannerTitle;
    el.bannerTip.textContent = meta.bannerTip;
    el.levelBanner.classList.toggle('boss', !!level.boss);
    el.levelBanner.classList.remove('show');
    void el.levelBanner.offsetWidth;
    el.levelBanner.classList.add('show');
    state.bannerHideAt = state.fxTime + 3.5;
    el.objectiveKicker.textContent = meta.objectiveKicker;
    el.objectiveTip.textContent = meta.objectiveTip;
    el.hintPill.textContent = meta.hint || 'Drag to Aim • Hold FIRE to Pour';
    el.hintPill.classList.remove('gone');
    state.hintHideAt = state.fxTime + (meta.hintTime || 9);
    el.pauseLevel.textContent = meta.pauseLabel;
    if (el.spillMarker) el.spillMarker.style.left = Math.round((level.star3 != null ? level.star3 : 0.25) * 1000) / 10 + '%';
    state.hudCache = {};
    invalidateSoundLoops();
    sound.setPaused(false);
    sound.updateFan((level.fans && level.fans.length) ? 1 : 0);
    sound.updateWind(engine.windMps(), true);
    fitCanvas();
    root.requestAnimationFrame(fitCanvas);
  }

  function startLevel(id) {
    const maxLevel = Store.LEVEL_COUNT || UP.LEVEL_COUNT || UP.LEVELS.length || 40;
    id = clamp(id | 0, 1, maxLevel);
    const level = UP.getLevel(id);
    state.mode = 'campaign'; state.levelId = id; state.endless = null;
    const engine = new UP.Engine(level, { seed: 1000 + id * 37 });
    const chapter = (level.chapter || 'CAMPAIGN').toUpperCase();
    beginRound(level, engine, {
      kicker: 'LEVEL', hudLevel: pad2(id), hudName: level.name, score: false,
      bannerKicker: 'LEVEL ' + pad2(id) + ' · ' + chapter,
      bannerTitle: level.name, bannerTip: level.intro || level.tip,
      objectiveKicker: 'LEVEL ' + pad2(id) + ' · ' + chapter,
      objectiveTip: level.tip || level.intro,
      pauseLabel: 'LEVEL ' + pad2(id) + ' · ' + level.name.toUpperCase(),
      hint: 'Drag to Aim • Hold FIRE to Pour'
    });
    Store.state.lastPlayed = id;
    Store.save();
  }

  function endlessTip(lvl) {
    const bits = [];
    if (lvl.elevation) bits.push('elevated bowl');
    if (lvl.move) bits.push('rolling bowl');
    if (lvl.lid && lvl.lid.mode === 'timed') bits.push('timed lid');
    if (lvl.wind && (Math.abs(lvl.wind.base) > 28 || lvl.wind.amp > 18)) bits.push(lvl.wind.amp > 18 ? 'shifting wind' : (lvl.wind.base > 0 ? 'tailwind' : 'crosswind'));
    if (lvl.obstacles && lvl.obstacles.length) bits.push('arc over the basket');
    if (lvl.bouncers && lvl.bouncers.length) bits.push('bouncy floor');
    if (lvl.fans && lvl.fans.length) bits.push(lvl.fans[0].type === 'exhaust' ? 'exhaust fan' : 'pedestal fan');
    if (lvl.proBowl) bits.push('narrow Pro Bowl');
    if (!bits.length) bits.push('clean and calm — sink it fast for bonus points');
    return 'Round ' + lvl.round + ': ' + bits.join(' · ') + '. Keep spill under ' + Math.round(lvl.spillLimit * 0.25) + ' for the 3★ bonus!';
  }

  function startEndless() {
    if (!Store.state.endlessUnlocked) { sound.back(); showToast('Clear Level 3 to unlock Endless Mode!', 2200); return; }
    state.mode = 'endless';
    state.endless = { round: 0, score: 0, rounds: 0, topRound: 0, lastRoundScore: 0, newBest: false };
    startEndlessRound(1);
  }

  function startEndlessRound(round) {
    if (!state.endless) return;
    const level = UP.generateEndlessLevel(round, Math.random);
    const engine = new UP.Engine(level, { seed: (Date.now() ^ (round * 7919)) >>> 0 });
    state.endless.round = round;
    state.levelId = 'endless';
    const tip = endlessTip(level);
    beginRound(level, engine, {
      kicker: 'ROUND', hudLevel: pad2(round), hudName: 'Endless Arcade', score: true,
      bannerKicker: 'ENDLESS ARCADE · ROUND ' + pad2(round),
      bannerTitle: level.name, bannerTip: tip,
      objectiveKicker: 'ENDLESS · ROUND ' + pad2(round) + ' · ' + String(level.theme || 'day').toUpperCase(),
      objectiveTip: tip,
      pauseLabel: 'ENDLESS ARCADE · ROUND ' + pad2(round),
      hint: 'Drag to Aim • Hold FIRE to Pour',
      hintTime: 6
    });
    state.endlessScored = false;
    updateScoreChip();
  }

  function restartLevel() {
    if (state.screen !== 'game') return;
    if (state.mode === 'endless' && state.endless) startEndlessRound(state.endless.round);
    else startLevel(state.levelId);
  }

  /* ---------- pause ---------- */
  function openPause() {
    if (state.screen !== 'game' || state.modal) return;
    state.modal = 'pause'; state.paused = true;
    state.pauseStartedAt = state.fxTime;
    cancelInputs();
    showEl(el.pauseScreen);
    sound.setPaused(true);
    sound.updateStream(false, 0);
    state.acc = 0;
  }
  function closePause() {
    if (state.modal !== 'pause') return;
    hideEl(el.pauseScreen);
    state.modal = null; state.paused = false; state.acc = 0;
    if (state.endAt && state.pauseStartedAt) state.endAt += Math.max(0, state.fxTime - state.pauseStartedAt);
    state.pauseStartedAt = 0;
    sound.setPaused(false);
    invalidateSoundLoops();
  }

  /* ---------- level select (paginated for a scalable campaign of any length) ---------- */
  const LEVELS_PER_PAGE = 10;
  function levelPageCount() { return Math.max(1, Math.ceil(UP.LEVELS.length / LEVELS_PER_PAGE)); }
  function buildLevelSelect() {
    const st = Store.state;
    const pages = levelPageCount();
    state.levelPage = clamp(state.levelPage | 0, 1, pages);
    const curPage = state.levelPage;
    let cs = '';
    UP.CHAPTERS.forEach(function (ch) {
      let got = 0;
      for (let i = ch.from; i <= ch.to; i++) got += st.stars[i] || 0;
      cs += '<span class="chapter-pill"><i style="background:' + ch.color + '"></i>' + ch.name +
        ' <b>' + got + '/' + ((ch.to - ch.from + 1) * 3) + '</b><em>' + ch.blurb + '</em></span>';
    });
    el.chapterStrip.innerHTML = cs;
    const next = Store.nextLevelToPlay();
    let html = '';
    UP.LEVELS.forEach(function (lvl) {
      const unlocked = Store.isUnlocked(lvl.id);
      const stars = st.stars[lvl.id] || 0;
      const cleared = stars > 0;
      const chap = UP.CHAPTERS.find(function (c) { return lvl.id >= c.from && lvl.id <= c.to; }) || { color: '#2ec4b6', name: '' };
      const page = Math.ceil(lvl.id / LEVELS_PER_PAGE);
      const cls = ['level-card'];
      if (!unlocked) cls.push('locked');
      if (cleared) cls.push('cleared');
      if (lvl.boss) cls.push('boss');
      if (unlocked && !cleared && lvl.id === next) cls.push('current');
      if (page !== curPage) cls.push('is-offpage');
      let starHtml = '';
      for (let k = 0; k < 3; k++) starHtml += '<svg class="' + (k < stars ? 'on' : '') + '" aria-hidden="true"><use href="#i-star"></use></svg>';
      const badge = !unlocked ? '<span class="lc-lock"><svg><use href="#i-lock"></use></svg></span>'
        : (cleared ? '<span class="lc-check"><svg><use href="#i-check"></use></svg></span>' : '');
      html += '<button class="' + cls.join(' ') + '" type="button" data-level="' + lvl.id + '" data-page="' + page + '" style="--chap:' + chap.color + '"' +
        (unlocked ? '' : ' disabled aria-disabled="true"') +
        ' aria-label="Level ' + lvl.id + ' ' + lvl.name + (unlocked ? '' : ' (locked)') + '">' +
        '<span class="lc-top"><span class="lc-num">' + pad2(lvl.id) + '</span>' + badge + '</span>' +
        '<span class="lc-name">' + lvl.name + '</span>' +
        '<span class="lc-chapter">' + (lvl.boss ? 'BOSS · ' : '') + chap.name + '</span>' +
        '<span class="lc-stars">' + starHtml + '</span></button>';
    });
    el.levelGrid.innerHTML = html;
    if (el.levelPager) {
      const firstLvl = (curPage - 1) * LEVELS_PER_PAGE + 1;
      const lastLvl = Math.min(UP.LEVELS.length, curPage * LEVELS_PER_PAGE);
      let ph = '<button class="pager-btn" type="button" data-page-step="-1"' + (curPage <= 1 ? ' disabled' : '') + ' aria-label="Previous level page">PREV</button><div class="pager-pages">';
      for (let p = 1; p <= pages; p++) {
        const a = (p - 1) * LEVELS_PER_PAGE + 1, b = Math.min(UP.LEVELS.length, p * LEVELS_PER_PAGE);
        ph += '<button class="pager-num' + (p === curPage ? ' active' : '') + '" type="button" data-page="' + p + '"' +
          (p === curPage ? ' aria-current="page"' : '') + ' aria-label="Levels ' + a + ' to ' + b + '">' + p + '</button>';
      }
      ph += '</div><button class="pager-btn" type="button" data-page-step="1"' + (curPage >= pages ? ' disabled' : '') + ' aria-label="Next level page">NEXT</button>';
      el.levelPager.innerHTML = ph + '<span class="pager-info">PAGE ' + curPage + ' / ' + pages + ' · LEVELS ' + pad2(firstLvl) + '–' + pad2(lastLvl) + '</span>';
    }
    el.levelsStarTotal.textContent = Store.totalStars() + ' / ' + Store.TOTAL_STARS;
  }

  function openLevels(returnTo) {
    const next = Store.nextLevelToPlay();
    state.levelPage = clamp(Math.ceil(next / LEVELS_PER_PAGE), 1, levelPageCount());
    buildLevelSelect();
    const fromPause = returnTo === 'pause' && state.modal === 'pause';
    state.levelsReturn = fromPause ? 'pause' : 'title';
    if (state.screen === 'game' && !fromPause) {
      cancelInputs();
      sound.updateStream(false, 0);
      state.paused = false; state.acc = 0;
    }
    if (fromPause) hideEl(el.pauseScreen);
    state.modal = 'levels';
    showEl(el.levelSelect);
  }

  function closeLevels() {
    hideEl(el.levelSelect);
    if (state.levelsReturn === 'pause' && state.screen === 'game') {
      state.modal = 'pause';
      showEl(el.pauseScreen);
    } else if (state.screen === 'game') {
      state.modal = null; state.paused = false; state.acc = 0;
      goTitle();
    } else {
      state.modal = null;
    }
  }

  /* ---------- title ---------- */
  function refreshTitle() {
    const st = Store.state;
    const next = Store.nextLevelToPlay();
    const cleared = Store.clearedCount(), stars = Store.totalStars();
    const all = Store.allCleared();
    if (el.playLabel) el.playLabel.textContent = 'PLAY · LEVEL ' + pad2(next);
    if (el.playKicker) el.playKicker.textContent = all ? 'ALL CLEARED · REPLAY' : (stars === 0 ? 'START YOUR RUN' : 'CONTINUE YOUR RUN');
    if (el.statCleared) el.statCleared.textContent = cleared + '/' + Store.LEVEL_COUNT;
    if (el.statStars) el.statStars.textContent = stars + '/' + Store.TOTAL_STARS;
    if (el.statPoints) el.statPoints.textContent = fmtInt(st.points || 0);
    if (el.statEndless) el.statEndless.textContent = fmtInt(st.endlessBest);
    if (el.levelsSub) el.levelsSub.textContent = '1–' + Store.LEVEL_COUNT;
    if (el.outfitsSub) el.outfitsSub.textContent = 'Style Amit · ' + fmtInt(st.points || 0) + ' pts';
    const unlocked = !!st.endlessUnlocked;
    el.btnEndless.classList.toggle('is-locked', !unlocked);
    el.btnEndless.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
    el.endlessSub.textContent = unlocked
      ? (st.endlessBest > 0 ? 'Best · ' + fmtInt(st.endlessBest) + ' pts' : 'All the chaos you can handle')
      : 'Clear Level 3 to unlock';
  }

  function goTitle() {
    cancelInputs();
    clearResultTimers();
    hideEl(el.gameScreen); hideEl(el.levelSelect); hideEl(el.pauseScreen); hideEl(el.resultScreen); hideEl(el.outfitsScreen);
    showEl(el.titleScreen);
    blurActive();
    state.screen = 'title'; state.modal = null; state.paused = false; state.roundEnding = false; state.endAt = 0;
    state.engine = null; state.level = null; state.result = null;
    sound.setPaused(false);
    sound.updateStream(false, 0);
    sound.updateWind(0, false);
    sound.updateFan(0);
    invalidateSoundLoops();
    refreshTitle();
    initAttract();
    root.requestAnimationFrame(function () { fitHero(); });
  }

  function startFromPlay() {
    const next = Store.nextLevelToPlay();
    sound.start();
    startLevel(next);
  }

  /* ---------- HUD ---------- */
  function setIfChanged(key, value, apply) {
    if (state.hudCache[key] !== value) { state.hudCache[key] = value; apply(value); }
  }

  function updateHud(dt) {
    const eng = state.engine; if (!eng) return;
    const lvl = eng.level, fx = state.fx;
    const max = lvl.bladderMax || W.BLADDER_MAX;
    if (state.bannerHideAt && state.fxTime >= state.bannerHideAt) { state.bannerHideAt = 0; el.levelBanner.classList.remove('show'); }
    if (state.hintHideAt && state.fxTime >= state.hintHideAt) { state.hintHideAt = 0; el.hintPill.classList.add('gone'); }

    // stream meter
    const streamPct = clamp(eng.bladder / max, 0, 1);
    const streamInt = Math.ceil(streamPct * 100 - 1e-6);
    setIfChanged('streamTxt', streamInt, function (v) { el.streamValue.textContent = v + '%'; });
    setIfChanged('streamW', Math.round(streamPct * 1000) / 10, function (v) { el.streamFill.style.width = v + '%'; });
    setIfChanged('streamCls', streamInt <= 0 ? 'empty' : (streamInt < 25 ? 'low' : ''), function (v) {
      streamMeter.classList.toggle('low', v === 'low'); streamMeter.classList.toggle('empty', v === 'empty');
    });

    // toilet fill meter
    const fillPct = clamp(eng.fill, 0, 100);
    const fillInt = Math.floor(fillPct + 1e-6);
    setIfChanged('fillTxt', fillInt, function (v) { el.fillValue.textContent = v + '%'; });
    setIfChanged('fillW', Math.round(fillPct * 10) / 10, function (v) { el.fillFill.style.width = v + '%'; });
    setIfChanged('fillCls', fillPct >= 100 ? 'full' : (fillPct >= 65 ? 'hot' : ''), function (v) {
      fillMeter.classList.toggle('hot', v === 'hot'); fillMeter.classList.toggle('full', v === 'full');
    });

    // spill chip
    const limit = lvl.spillLimit || 55;
    const spRatio = clamp(eng.spill / Math.max(1, limit), 0, 1);
    setIfChanged('spillTxt', fmtSpill(eng.spill) + '/' + limit, function (v) { el.spillValue.textContent = v; });
    setIfChanged('spillW', Math.round(spRatio * 1000) / 10, function (v) { el.spillFill.style.width = v + '%'; });
    setIfChanged('spillCls', spRatio >= 0.75 ? 'danger' : (spRatio >= 0.45 ? 'warn' : ''), function (v) {
      el.spillChip.classList.toggle('warn', v === 'warn'); el.spillChip.classList.toggle('danger', v === 'danger');
    });

    // wind chip
    const wind = eng.wind || 0;
    const mps = eng.windMps();
    const calm = Math.abs(mps) < 0.3;
    const wLabel = calm ? 'CALM' : (Math.abs(mps).toFixed(1) + ' m/s');
    setIfChanged('windTxt', wLabel, function (v) { el.windValue.textContent = v; });
    const rotTarget = calm ? 0 : Math.round((Math.sin(eng.time * 7) * 7 * Math.min(1, Math.abs(wind) / 140) + (wind < 0 ? 180 : 0)) / 6) * 6;
    setIfChanged('windRot', rotTarget, function (v) { el.windArrow.style.transform = 'rotate(' + v + 'deg)'; });
    const windCls = (calm ? 'calm' : (wind > 0 ? 'right' : 'left')) + (Math.abs(mps) >= 3.2 ? ' strong' : '');
    setIfChanged('windCls', windCls, function (v) {
      el.windChip.classList.remove('calm', 'left', 'right', 'strong');
      v.split(' ').forEach(function (c) { if (c) el.windChip.classList.add(c); });
    });
    if (!state.paused && state.modal === null) {
      if (fx.gustCooldown > 0) fx.gustCooldown -= dt;
      const fs = wind > 42 ? 1 : (wind < -42 ? -1 : (Math.abs(wind) < 24 ? 0 : fx.lastWindSign));
      if (!calm && fs !== 0) {
        if (fx.lastWindSign !== 0 && fs !== fx.lastWindSign && fx.gustCooldown <= 0) {
          fx.gustCooldown = 0.8;
          el.windChip.classList.remove('gust'); void el.windChip.offsetWidth; el.windChip.classList.add('gust');
        }
        fx.lastWindSign = fs;
      }
    }

    // aim badge
    const eff = eng.effectivePressure();
    const angDeg = Math.round(eng.aimAngle);
    const powPct = Math.round(eff * 100);
    setIfChanged('aimA', angDeg, function (v) { el.aimAngle.textContent = v + '°'; el.aimAngleMobile.textContent = v + '°'; });
    setIfChanged('aimP', powPct, function (v) { el.aimPower.textContent = v + '%'; el.aimPowerMobile.textContent = v + '%'; });
    const pcol = A.pressureHex(eff);
    setIfChanged('aimC', pcol, function (v) {
      [el.aimDot, el.aimDotMobile].forEach(function (d) {
        if (!d) return;
        d.style.background = v; d.style.boxShadow = '0 0 0 4px ' + A.rgba(v, 0.24);
      });
    });
    const dim = eng.phase === 'won' || eng.phase === 'lost';
    if (state.hudCache.aimDim !== dim) { state.hudCache.aimDim = dim; el.aimBadge.classList.toggle('dim', dim); }

    // interaction states
    const canAct = !state.paused && state.modal === null && !state.roundEnding &&
      (eng.phase === 'aiming' || eng.phase === 'firing') && eng.bladder > 0.001;
    setIfChanged('fireDis', !canAct, function (v) { el.fireBtn.classList.toggle('is-disabled', v); });
    const cursorFiring = eng.phase === 'firing' || eng.phase === 'finishing' || state.roundEnding;
    setIfChanged('curFire', cursorFiring, function (v) { el.canvas.classList.toggle('is-firing', v); });
    if (state.endless) setIfChanged('score', state.endless.score, function (v) { el.hudScore.textContent = fmtInt(v); });

    // live sound loops
    if (state.fxTime - state.sndT > 0.22) {
      state.sndT = state.fxTime;
      sound.updateWind(mps, !state.paused && state.modal === null && !state.roundEnding);
      sound.updateFan((lvl.fans && lvl.fans.length) ? 1 : 0);
    }
    const firingNow = eng.phase === 'firing' && !state.paused && state.modal === null;
    const sndP = Math.round(eff * 40) / 40;
    const sndKey = (firingNow ? 1 : 0) + '|' + sndP;
    if (state.sndStreamKey !== sndKey) {
      state.sndStreamKey = sndKey;
      sound.updateStream(firingNow, eff);
    }
  }

  /* ---------- world rendering ---------- */
  function characterStateFor(eng) {
    if (eng.phase === 'won') return 'win';
    if (eng.phase === 'lost') return 'lose';
    if (eng.phase === 'firing' || eng.phase === 'finishing') return 'firing';
    return 'aiming';
  }

  function paintWorld(ctx, engine, fx, opts) {
    opts = opts || {};
    const level = engine.level;
    const theme = level.theme || 'day';
    const t = engine.time;
    ctx.save();
    const bd = A.getBackdrop(theme, opts.ext);
    ctx.drawImage(bd, bd.__x0, bd.__y0, bd.__x1 - bd.__x0, bd.__y1 - bd.__y0);
    A.drawBackdropDynamic(ctx, t, engine.wind, theme);
    A.drawPlatform(ctx, level, theme);
    A.drawFans(ctx, engine, t, theme);
    const obstacles = level.obstacles || [];
    for (let i = 0; i < obstacles.length; i++) A.drawBasket(ctx, obstacles[i], t);
    A.drawBouncers(ctx, engine, t, theme);
    A.drawMirrors(ctx, engine, t, theme);
    A.drawToilet(ctx, engine, t, theme);
    if (opts.hud !== false) A.drawToiletHud(ctx, engine, t, theme);
    A.drawPuddle(ctx, fx.puddleX, engine.spill, level.spillLimit, t, theme, fx.splashes);
    const trailStyle = (Store && Store.state && Store.state.trail) || 'gold';
    const outfitStyle = (Store && Store.state && Store.state.outfit) || 'olive';
    A.drawDroplets(ctx, engine.droplets, t, trailStyle);
    A.drawCharacter(ctx, characterStateFor(engine), t, engine.stateTime, {
      pressure: engine.effectivePressure(), wind: engine.wind, loseReason: engine.loseReason,
      outfit: outfitStyle
    });
    A.drawShowerCurtain(ctx, engine, t, theme);
    A.drawWindArrows(ctx, engine, t, theme);
    A.drawVignette(ctx, theme, opts.ext);
    if (opts.preview !== false && (engine.phase === 'aiming' || engine.phase === 'firing')) {
      A.drawPreview(ctx, engine, t);
    }
    A.drawParticles(ctx, fx.particles);
    ctx.restore();
  }

  function drawAimHandle(ctx, eng) {
    if (eng.phase !== 'aiming' || !state.drag.active || state.drag.steering) return;
    const col = A.pressureHex(eng.effectivePressure());
    const ang = -eng.aimAngle * Math.PI / 180;
    const len = 64 + 150 * ((clamp(eng.aimPower, 0.12, 1) - 0.12) / 0.88);
    const hx = W.ORIGIN_X + Math.cos(ang) * len, hy = W.ORIGIN_Y + Math.sin(ang) * len;
    ctx.save();
    ctx.setLineDash([7, 9]); ctx.lineDashOffset = -eng.time * 40;
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W.ORIGIN_X + Math.cos(ang) * 26, W.ORIGIN_Y + Math.sin(ang) * 26);
    ctx.lineTo(hx, hy); ctx.stroke();
    ctx.setLineDash([]);
    const r = 15 + Math.sin(eng.time * 9) * 2;
    A.ell(ctx, hx, hy, r, r, 0); ctx.fillStyle = 'rgba(255,255,255,.24)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke();
    A.ell(ctx, hx, hy, r * 0.4, r * 0.4, 0); ctx.fillStyle = col; ctx.fill();
    ctx.restore();
  }

  function renderGame() {
    const eng = state.engine; if (!eng) return;
    const c = el.canvas; if (c.width < 2 || c.height < 2) return;
    const ctx = gctx;
    const level = eng.level, fx = state.fx;
    const cs = state.canvasSize;
    const dpr = cs.dpr || 1;
    const scale = cs.scale || Math.min(c.width / W.W, c.height / W.H);
    const ox = cs.ox != null ? cs.ox : 0, oy = cs.oy != null ? cs.oy : 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#081a2e'; ctx.fillRect(0, 0, c.width, c.height);
    /* Visible world rectangle mapped from the full-screen canvas (plus margin for sway/shake). */
    const pad = 90;
    const ext = {
      x0: (0 - ox) / scale - pad, y0: (0 - oy) / scale - pad,
      x1: (cs.w - ox) / scale + pad, y1: (cs.h - oy) / scale + pad
    };
    const sway = level.sway || 0;
    let rot = 0, tx = 0, ty = 0;
    const t = eng.time;
    if (sway) {
      rot = Math.sin(t * 0.62) * 0.011 * sway + Math.sin(t * 0.37 + 1.3) * 0.004 * sway;
      tx = Math.sin(t * 0.71 + 0.5) * 11 * sway; ty = Math.cos(t * 0.83) * 6 * sway;
    }
    if (fx.shake > 0.05) { tx += (Math.random() - 0.5) * 2 * fx.shake; ty += (Math.random() - 0.5) * 2 * fx.shake; }
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, ox * dpr, oy * dpr);
    if (sway || fx.shake > 0.05) {
      ctx.translate(W.W / 2 + tx, W.H / 2 + ty);
      if (rot) ctx.rotate(rot);
      ctx.scale(1.06, 1.06);
      ctx.translate(-W.W / 2, -W.H / 2);
    }
    paintWorld(ctx, eng, fx, { hud: true, preview: true, ext: ext });
    drawAimHandle(ctx, eng);
  }

  /* ---------- input: canvas aim ---------- */
  function dragUnitPx() {
    const cs = state.canvasSize;
    const arenaW = cs.arenaW || Math.min(cs.w || 600, (cs.h || 340) * W.W / W.H);
    return Math.max(90, arenaW * 0.3);
  }
  function canInteract() {
    return state.screen === 'game' && !state.paused && state.modal === null && !state.roundEnding;
  }
  function onCanvasDown(e) {
    if (!canInteract()) return;
    const eng = state.engine; if (!eng) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    unlockAudio();
    if (state.drag.active) return;
    if (eng.phase !== 'aiming' && eng.phase !== 'firing') return;
    const d = state.drag;
    d.id = e.pointerId; d.active = true; d.moved = false;
    d.steering = eng.phase === 'firing';
    d.startX = d.lastX = e.clientX; d.startY = d.lastY = e.clientY;
    d.startAngle = eng.aimAngle;
    try { el.canvas.setPointerCapture(e.pointerId); } catch (err) {}
    el.canvas.classList.add('is-dragging');
    e.preventDefault();
  }
  function onCanvasMove(e) {
    const d = state.drag;
    if (!d.active || e.pointerId !== d.id) return;
    const eng = state.engine; if (!eng) return;
    const dx = e.clientX - d.startX, dy = e.clientY - d.startY;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      d.moved = true;
    }
    if (!d.steering && eng.phase === 'firing') d.steering = true;
    if (d.steering) {
      const tdx = e.clientX - d.lastX, tdy = e.clientY - d.lastY;
      d.lastX = e.clientX; d.lastY = e.clientY;
      if (eng.phase === 'firing') eng.nudgeAngle(tdx * 0.045 - tdy * 0.13);
    } else if (eng.phase === 'aiming') {
      const len = Math.hypot(dx, dy);
      const ang = clamp(Math.atan2(-dy, dx) * 180 / Math.PI, W.MIN_ANGLE, W.MAX_ANGLE);
      const power = clamp(len / dragUnitPx(), 0.12, 1);
      eng.setAim(ang, power);
      d.lastX = e.clientX; d.lastY = e.clientY;
      if (state.hintHideAt) { state.hintHideAt = 0; el.hintPill.classList.add('gone'); }
    }
    e.preventDefault();
  }
  function onCanvasUp(e) {
    const d = state.drag;
    if (!d.active || e.pointerId !== d.id) return;
    d.active = false; d.steering = false; d.moved = false; d.id = null;
    el.canvas.classList.remove('is-dragging');
    try { el.canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    /* Manual FIRE only: lifting the finger leaves the aim locked in 'aiming'.
       Pouring starts only while the HOLD FIRE button or Spacebar is held. */
  }

  /* ---------- input: FIRE button ---------- */
  function onFireDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    unlockAudio();
    if (!canInteract()) return;
    const eng = state.engine; if (!eng) return;
    e.preventDefault();
    if (state.fireHeld) return;
    if (eng.phase !== 'aiming' || eng.bladder <= 0.001) return;
    state.fireHeld = true; state.fireId = e.pointerId;
    try { el.fireBtn.setPointerCapture(e.pointerId); } catch (err) {}
    el.fireBtn.classList.add('is-holding');
    eng.startFiring('manual');
  }
  function onFireUp(e) {
    if (!state.fireHeld) return;
    if (e.pointerId != null && state.fireId != null && e.pointerId !== state.fireId) return;
    state.fireHeld = false; state.fireId = null;
    el.fireBtn.classList.remove('is-holding');
    try { if (e.pointerId != null) el.fireBtn.releasePointerCapture(e.pointerId); } catch (err) {}
    const eng = state.engine;
    if (eng && eng.phase === 'firing' && eng.fireMode === 'manual') eng.stopFiring();
  }
  function cancelInputs() {
    const d = state.drag;
    d.active = false; d.steering = false; d.moved = false; d.id = null;
    el.canvas.classList.remove('is-dragging');
    state.fireHeld = false; state.fireId = null; state.spaceHeld = false;
    el.fireBtn.classList.remove('is-holding');
    const eng = state.engine;
    if (eng && eng.phase === 'firing' && eng.fireMode === 'manual') { try { eng.stopFiring(); } catch (e) {} }
  }

  /* ---------- result actions ---------- */
  function onResultAction(action) {
    const r = state.result, e = state.endless;
    if (action === 'next') {
      if (!r) return;
      sound.start();
      if (r.mode === 'endless-round' && e) startEndlessRound(e.round + 1);
      else if (r.mode === 'campaign' && r.nextId) startLevel(r.nextId);
    } else if (action === 'retry') {
      if (!r) return;
      sound.click();
      startLevel(r.id);
    } else if (action === 'share') {
      sound.click(); shareScore();
    } else if (action === 'levels') {
      sound.click();
      clearResultTimers(); hideEl(el.resultScreen);
      state.modal = null; state.roundEnding = false; state.endAt = 0; state.paused = false;
      openLevels('title');
    } else if (action === 'title') {
      sound.back(); goTitle();
    } else if (action === 'endless-end') {
      if (!e) return;
      sound.click(); clearResultTimers();
      showEndlessFinalResult('banked', null);
    } else if (action === 'endless-again') {
      sound.start(); startEndless();
    }
  }

  /* ---------- keyboard ---------- */
  function onKeyDown(e) {
    const k = e.key;
    if (k === 'm' || k === 'M') { e.preventDefault(); unlockAudio(); toggleMute(); return; }
    if ((k === 'c' || k === 'C') && state.screen === 'game' && (state.modal === null || state.modal === 'pause')) {
      e.preventDefault(); unlockAudio(); sound.click(); toggleReels(); return;
    }
    if (state.screen === 'title') {
      if (k === 'Escape' && state.modal === 'levels') { e.preventDefault(); sound.back(); closeLevels(); return; }
      if (k === 'Escape' && state.modal === 'outfits') { e.preventDefault(); sound.back(); closeOutfits(); return; }
      if ((k === 'Enter' || k === ' ' || k === 'Spacebar') && !state.modal) {
        const ae = doc.activeElement;
        if (!ae || ae.tagName !== 'BUTTON') { e.preventDefault(); unlockAudio(); startFromPlay(); }
      }
      return;
    }
    if (state.screen !== 'game') return;
    if (k === 'Escape' || k === 'Esc') { e.preventDefault(); handleEscape(); return; }
    if (state.modal === 'levels') return;
    if (k === 'r' || k === 'R') {
      if (state.modal === null || state.modal === 'pause') {
        e.preventDefault(); unlockAudio(); sound.click();
        if (state.modal === 'pause') closePause();
        restartLevel();
      }
      return;
    }
    if (state.modal !== null || state.paused) return;
    const eng = state.engine; if (!eng) return;
    const isSpace = (k === ' ' || k === 'Spacebar' || e.code === 'Space');
    const step = e.shiftKey ? 1 : 2.5;
    let handled = true;
    if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'ArrowRight' || k === 'd' || k === 'D') {
      eng.nudgeAngle(step);
    } else if (k === 'ArrowDown' || k === 's' || k === 'S' || k === 'ArrowLeft' || k === 'a' || k === 'A') {
      eng.nudgeAngle(-step);
    } else if (k === 'q' || k === 'Q') {
      if (eng.phase === 'aiming') eng.setAim(null, eng.aimPower - (e.shiftKey ? 0.02 : 0.05));
    } else if (k === 'e' || k === 'E') {
      if (eng.phase === 'aiming') eng.setAim(null, eng.aimPower + (e.shiftKey ? 0.02 : 0.05));
    } else if (isSpace) {
      if (!state.spaceHeld && canInteract() && eng.phase === 'aiming' && eng.bladder > 0.001) {
        state.spaceHeld = true; unlockAudio();
        eng.startFiring('manual');
        el.fireBtn.classList.add('is-holding');
      }
    } else {
      handled = false;
    }
    if (handled) e.preventDefault();
  }
  function onKeyUp(e) {
    const k = e.key;
    const isSpace = (k === ' ' || k === 'Spacebar' || e.code === 'Space');
    if (isSpace && state.spaceHeld) {
      state.spaceHeld = false;
      el.fireBtn.classList.remove('is-holding');
      const eng = state.engine;
      if (eng && eng.phase === 'firing' && eng.fireMode === 'manual') eng.stopFiring();
      e.preventDefault();
    }
  }
  function handleEscape() {
    if (state.modal === 'pause') { sound.back(); closePause(); }
    else if (state.modal === 'levels') { sound.back(); closeLevels(); }
    else if (state.modal === 'outfits') { sound.back(); closeOutfits(); }
    else if (state.modal === null) { sound.click(); openPause(); }
  }

  /* Android hardware Back button (called from MainActivity). Returns a synchronous
     string: 'handled' when an overlay/level consumed the press, 'exit' on the title. */
  function handleBack() {
    if (state.modal === 'pause') { sound.back(); closePause(); return 'handled'; }
    if (state.modal === 'levels') { sound.back(); closeLevels(); return 'handled'; }
    if (state.modal === 'outfits') { sound.back(); closeOutfits(); return 'handled'; }
    if (state.screen === 'game') {
      if (state.modal === 'result') { sound.back(); goTitle(); return 'handled'; }
      if (state.modal === null) { sound.click(); openPause(); return 'handled'; }
      return 'handled';
    }
    return 'exit';
  }

  /* ---------- bindings ---------- */
  let lastTs = 0;
  function bindEvents() {
    el.btnPlay.addEventListener('click', function () { unlockAudio(); startFromPlay(); });
    el.btnLevels.addEventListener('click', function () { unlockAudio(); sound.click(); openLevels('title'); });
    if (el.btnOutfits) el.btnOutfits.addEventListener('click', function () { unlockAudio(); sound.click(); openOutfits(); });
    if (el.btnOutfitsBack) el.btnOutfitsBack.addEventListener('click', function () { sound.back(); closeOutfits(); });
    if (el.outfitsScreen) el.outfitsScreen.addEventListener('click', function (e) {
      if (e.target === el.outfitsScreen) { sound.back(); closeOutfits(); return; }
      const card = e.target && e.target.closest ? e.target.closest('.cosmetic-card') : null;
      if (!card) return;
      const kind = card.getAttribute('data-kind'), id = card.getAttribute('data-id');
      if (!id || !kind) return;
      unlockAudio();
      const item = findCosmetic(kind, id);
      if (card.classList.contains('locked')) {
        sound.back();
        showToast('Earn more Aim Points to unlock ' + (item ? item.name : 'this style') + '!', 1900);
        return;
      }
      const ok = kind === 'outfit' ? Store.selectOutfit(id) : Store.selectTrail(id);
      if (ok) {
        sound.click();
        buildCosmetics();
        refreshTitle();
        showToast((kind === 'outfit' ? 'Outfit equipped: ' : 'Stream trail equipped: ') + (item ? item.name : id), 1500);
      }
    });
    if (el.updateBanner) el.updateBanner.addEventListener('click', function () { openUpdateUrl(); });
    if (el.btnReels) el.btnReels.addEventListener('click', function () { unlockAudio(); sound.click(); toggleReels(); });
    el.btnEndless.addEventListener('click', function () {
      unlockAudio();
      if (Store.state.endlessUnlocked) { sound.start(); startEndless(); }
      else { sound.back(); showToast('Clear Level 3 to unlock Endless Mode!', 2200); }
    });
    el.btnLevelsBack.addEventListener('click', function () { sound.back(); closeLevels(); });
    if (el.levelPager) el.levelPager.addEventListener('click', function (e) {
      const btn = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!btn || btn.disabled) return;
      unlockAudio(); sound.click();
      const pages = levelPageCount();
      if (btn.getAttribute('data-page')) state.levelPage = clamp(parseInt(btn.getAttribute('data-page'), 10) || 1, 1, pages);
      else state.levelPage = clamp((state.levelPage | 0) + (parseInt(btn.getAttribute('data-page-step'), 10) || 0), 1, pages);
      buildLevelSelect();
      if (el.levelSelect) el.levelSelect.scrollTop = 0;
    });
    el.levelGrid.addEventListener('click', function (e) {
      const card = e.target && e.target.closest ? e.target.closest('.level-card') : null;
      if (!card) return;
      if (card.disabled || card.classList.contains('locked')) {
        sound.back(); showToast('Clear earlier levels to unlock this stage.', 1800); return;
      }
      const id = parseInt(card.getAttribute('data-level'), 10);
      if (!id) return;
      unlockAudio(); sound.start(); startLevel(id);
    });
    el.btnHome.addEventListener('click', function () { sound.click(); openPause(); });
    el.btnRestart.addEventListener('click', function () {
      if (state.screen === 'game' && state.modal === null) { unlockAudio(); sound.click(); restartLevel(); }
    });
    el.btnResume.addEventListener('click', function () { sound.back(); closePause(); });
    el.btnPauseRestart.addEventListener('click', function () { unlockAudio(); sound.click(); closePause(); restartLevel(); });
    el.btnPauseLevels.addEventListener('click', function () { sound.click(); openLevels('pause'); });
    el.btnPauseTitle.addEventListener('click', function () { sound.back(); closePause(); goTitle(); });
    [el.btnMuteHud, el.btnMuteTitle].forEach(function (b) {
      if (b) b.addEventListener('click', function (e) { e.stopPropagation(); unlockAudio(); toggleMute(); });
    });
    el.resultActions.addEventListener('click', function (e) {
      const btn = e.target && e.target.closest ? e.target.closest('button[data-action]') : null;
      if (!btn) return;
      unlockAudio();
      onResultAction(btn.getAttribute('data-action'));
    });
    el.fireBtn.addEventListener('pointerdown', onFireDown);
    el.fireBtn.addEventListener('pointerup', onFireUp);
    el.fireBtn.addEventListener('pointercancel', onFireUp);
    el.fireBtn.addEventListener('lostpointercapture', function (e) { if (state.fireHeld) onFireUp(e); });
    el.fireBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.canvas.addEventListener('pointerdown', onCanvasDown);
    el.canvas.addEventListener('pointermove', onCanvasMove);
    el.canvas.addEventListener('pointerup', onCanvasUp);
    el.canvas.addEventListener('pointercancel', onCanvasUp);
    el.canvas.addEventListener('lostpointercapture', function (e) { if (state.drag.active && e.pointerId === state.drag.id) onCanvasUp(e); });
    el.canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.canvas.addEventListener('dragstart', function (e) { e.preventDefault(); });
    root.addEventListener('keydown', onKeyDown);
    root.addEventListener('keyup', onKeyUp);
    root.addEventListener('blur', function () { cancelInputs(); });
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) {
        cancelInputs();
        if (state.screen === 'game' && state.modal === null && !state.roundEnding) openPause();
      } else { lastTs = 0; }
    });
    const onResize = function () {
      if (state.screen === 'game') fitCanvas();
      else if (state.screen === 'title') fitHero();
      lastTs = 0;
    };
    root.addEventListener('resize', onResize);
    root.addEventListener('orientationchange', function () { setTimeout(onResize, 200); setTimeout(onResize, 600); });
    if (typeof ResizeObserver !== 'undefined') {
      try {
        const ro = new ResizeObserver(function () {
          if (state.screen === 'game') fitCanvas();
          else if (state.screen === 'title') fitHero();
        });
        ro.observe(el.stageWrap);
      } catch (err) {}
    }
  }

  /* ---------- main loop ---------- */
  function frame(ts) {
    root.requestAnimationFrame(frame);
    let dt = lastTs ? (ts - lastTs) / 1000 : 0.016;
    lastTs = ts;
    if (!(dt > 0)) dt = 0.016;
    if (dt > 0.1) dt = 0.1;
    state.fxTime += dt;
    if (state.screen === 'title') {
      updateAttract(dt);
      renderAttract();
      return;
    }
    if (state.screen !== 'game') return;
    const eng = state.engine; if (!eng) return;
    const frozen = state.paused || state.modal === 'pause' || state.modal === 'levels';
    updateFx(state.fx, frozen ? 0 : dt, eng);
    if (!frozen && state.modal === null && state.endAt && state.fxTime >= state.endAt) {
      state.endAt = 0;
      showResult();
    }
    if (!frozen && state.modal === null) {
      state.acc += dt;
      let steps = 0;
      while (state.acc >= STEP && steps < 5) {
        eng.step(STEP);
        handleEvents(eng.drainEvents(), state.fx, eng, false);
        state.acc -= STEP; steps++;
        if (state.endAt || state.modal !== null || state.paused) { state.acc = 0; break; }
      }
      if (steps >= 5) state.acc = 0;
    }
    renderGame();
    updateHud(dt);
  }

  function boot() {
    Store.load();
    applyMuteUI();
    applyReelsUI();
    refreshTitle();
    hideEl(el.gameScreen); hideEl(el.levelSelect); hideEl(el.pauseScreen); hideEl(el.resultScreen); hideEl(el.outfitsScreen);
    showEl(el.titleScreen);
    state.screen = 'title'; state.modal = null;
    state.fx = makeFx();
    bindEvents();
    initAttract();
    checkForUpdate();
    root.requestAnimationFrame(function () { fitHero(); });
    root.requestAnimationFrame(frame);
  }

  /* Small inspection handle (handy for automated tests and debugging). */
  UP.game = {
    state: state, startLevel: startLevel, startEndless: startEndless, startEndlessRound: startEndlessRound,
    restartLevel: restartLevel, openPause: openPause, closePause: closePause, openLevels: openLevels,
    closeLevels: closeLevels, goTitle: goTitle, refreshTitle: refreshTitle, fitCanvas: fitCanvas,
    handleBack: handleBack,
    openOutfits: openOutfits, closeOutfits: closeOutfits, buildCosmetics: buildCosmetics,
    toggleReels: toggleReels, applyReelsUI: applyReelsUI,
    checkForUpdate: checkForUpdate, showUpdateBanner: showUpdateBanner, openUpdateUrl: openUpdateUrl,
    isNewerVersion: isNewerVersion
  };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
