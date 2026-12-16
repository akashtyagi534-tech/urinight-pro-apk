/* Headless DOM smoke test for Urinight Pro.
   Needs jsdom:  NODE_PATH=/path/to/testenv/node_modules node tools/smoke.js
   Drives the real index.html + all game scripts with a stubbed 2D canvas. */
const fs = require('fs');
const path = require('path');
let JSDOM;
try { JSDOM = require('jsdom').JSDOM; } catch (e) {
  console.error('jsdom is required: npm install jsdom (then set NODE_PATH)');
  process.exit(2);
}
const ROOT = path.join(__dirname, '..', 'www');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/<script src="js\/[^"]+"><\/script>/g, '');
const errors = [];
const dom = new JSDOM(html, { url: 'http://localhost/urinight-pro/', runScripts: 'outside-only', pretendToBeVisual: true });
const win = dom.window;
win.addEventListener('error', function (e) { errors.push('window error: ' + (e.error && e.error.stack || e.message)); });
const origErr = console.error;
win.console = { log: function () {}, warn: function () {}, error: function () { errors.push('console.error: ' + Array.prototype.join.call(arguments, ' ')); } };

/* ---- canvas 2D stub ---- */
let drawCalls = 0;
function makeCtx(canvas) {
  const store = { canvas: canvas };
  const grad = { addColorStop: function () {} };
  const special = {
    createLinearGradient: function () { return grad; },
    createRadialGradient: function () { return grad; },
    createPattern: function () { return grad; },
    measureText: function () { return { width: 24 }; },
    getImageData: function () { return { data: new Uint8ClampedArray(4) }; }
  };
  return new Proxy(store, {
    get: function (t, p) {
      if (p in t) return t[p];
      if (p in special) return special[p];
      if (p === 'then') return undefined;
      return function () { drawCalls++; };
    },
    set: function (t, p, v) { t[p] = v; return true; }
  });
}
win.HTMLCanvasElement.prototype.getContext = function () { if (!this.__ctx) this.__ctx = makeCtx(this); return this.__ctx; };
class Path2DStub {
  constructor() {}
  moveTo() {} lineTo() {} bezierCurveTo() {} quadraticCurveTo() {} closePath() {} arc() {} rect() {} ellipse() {} addPath() {}
}
win.Path2D = Path2DStub;
win.Element.prototype.setPointerCapture = function () {};
win.Element.prototype.releasePointerCapture = function () {};

/* ---- fake layout ---- */
function fakeW(node) {
  if (!node || !node.id) return 200;
  if (node.id === 'stageWrap') return 1200;
  if (node.id === 'gameCanvas') return Math.max(100, (parseFloat(node.parentElement.style.width) || 620) - 6);
  if (node.id === 'heroCanvas') return 640;
  if (node.id === 'stage') return parseFloat(node.style.width) || 640;
  return 200;
}
function fakeH(node) {
  if (!node || !node.id) return 100;
  if (node.id === 'stageWrap') return 640;
  if (node.id === 'gameCanvas') return Math.max(80, (parseFloat(node.parentElement.style.height) || 350) - 6);
  if (node.id === 'heroCanvas') return 360;
  if (node.id === 'stage') return parseFloat(node.style.height) || 360;
  return 100;
}
['clientWidth', 'offsetWidth'].forEach(function (p) { Object.defineProperty(win.HTMLElement.prototype, p, { get: function () { return fakeW(this); }, configurable: true }); });
['clientHeight', 'offsetHeight'].forEach(function (p) { Object.defineProperty(win.HTMLElement.prototype, p, { get: function () { return fakeH(this); }, configurable: true }); });

/* ---- manual rAF clock ---- */
let rafQ = [], now = 0;
win.requestAnimationFrame = function (cb) { rafQ.push(cb); return rafQ.length; };
win.cancelAnimationFrame = function () {};
function frames(n, dtMs) {
  dtMs = dtMs || 16.6667;
  for (let i = 0; i < n; i++) {
    now += dtMs;
    const q = rafQ; rafQ = [];
    for (let k = 0; k < q.length; k++) q[k](now);
  }
}
const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

/* ---- load scripts ---- */
win.eval(fs.readFileSync(path.join(ROOT, 'monetization-config.js'), 'utf8'));
const scripts = ['config', 'storage', 'engine', 'audio', 'art-common', 'art-props', 'art-character', 'game'];
for (const s of scripts) win.eval(fs.readFileSync(path.join(ROOT, 'js', s + '.js'), 'utf8'));
const doc = win.document;
const UP = win.UP;
const $ = function (id) { return doc.getElementById(id); };
frames(3);

/* ---- tiny test harness ---- */
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; } else { fail++; origErr('  FAIL: ' + msg); } }
function eq(a, b, msg) { ok(a === b, msg + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }
function near(a, b, tol, msg) { ok(Math.abs(a - b) <= tol, msg + ' (got ' + a + ', want ~' + b + ')'); }
function visible(id) { const n = $(id); return !n.classList.contains('is-hidden'); }
function fire(target, type, x, y, id) {
  const e = new win.Event(type, { bubbles: true, cancelable: true });
  e.clientX = x; e.clientY = y; e.pointerId = id || 1; e.pointerType = 'mouse'; e.button = 0;
  target.dispatchEvent(e);
}
function key(type, k, extra) {
  const e = new win.KeyboardEvent(type, Object.assign({ key: k, bubbles: true, cancelable: true }, extra || {}));
  win.dispatchEvent(e);
}
function click(id) { $(id).click(); }
function action(name) { const b = $('resultActions').querySelector('[data-action="' + name + '"]'); ok(!!b, 'result action ' + name + ' exists'); if (b) b.click(); }

(async function run() {
  const G = UP.game.state, S = UP.Store;
  const l1 = UP.getLevel(1);

  /* ---------- 0. monetization config ---------- */
  const AC = win.APP_CONFIG;
  ok(AC && AC.adsEnabled === true, 'production config enables ads');
  eq(AC.admob && AC.admob.appId, 'ca-app-pub-8854269216923512~5531174916', 'AdMob app id');
  eq(AC.admob && AC.admob.bannerId, 'ca-app-pub-8854269216923512/2086753929', 'AdMob banner unit id');
  eq(AC.admob && AC.admob.rewardedId, 'ca-app-pub-8854269216923512/8307538184', 'AdMob rewarded unit id');
  eq(AC.adsense && AC.adsense.publisherId, 'ca-pub-8854269216923512', 'AdSense publisher id');
  eq(AC.admob && AC.admob.testMode, false, 'AdMob test mode off');
  eq(win.MONETIZATION_CONFIG, AC, 'MONETIZATION_CONFIG aliases APP_CONFIG');

  /* head sprite sheet: vector fallback until the PNGs load, sprite branch is safe */
  eq(Object.keys(UP.Art.headSprites).length, 0, 'head sprites fall back to vector art when unloaded');
  ['idle', 'aim', 'win', 'spill'].forEach(function (k) { UP.Art.headSprites[k] = { width: 100, height: 100 }; });
  frames(3);
  ok(true, 'sprite head branch renders without errors');
  ['idle', 'aim', 'win', 'spill'].forEach(function (k) { delete UP.Art.headSprites[k]; });

  /* ---------- 1. title / attract ---------- */
  ok(visible('titleScreen'), 'title screen visible at boot');
  ok(!visible('gameScreen'), 'game screen hidden at boot');
  eq($('playLabel').textContent, 'PLAY · LEVEL 01', 'play label');
  eq($('endlessSub').textContent, 'Clear Level 3 to unlock', 'endless locked sub');
  ok($('btnEndless').classList.contains('is-locked'), 'endless button locked');
  ok(G.attract && G.attract.engine, 'attract engine exists');
  const before = drawCalls; frames(30);
  ok(drawCalls > before + 50, 'attract demo renders (' + (drawCalls - before) + ' calls)');
  const att0 = G.attract.engine.time; frames(40);
  ok(G.attract.engine.time > att0, 'attract engine advances');
  ok(G.attract.engine.phase === 'firing' || G.attract.engine.phase === 'won', 'attract auto fires, phase=' + G.attract.engine.phase);

  /* endless locked click */
  click('btnEndless'); frames(2);
  ok(visible('titleScreen') && !visible('gameScreen'), 'locked endless does not start');
  ok($('globalToast').classList.contains('show'), 'locked endless shows toast');

  /* level select */
  click('btnLevels'); frames(2);
  ok(visible('levelSelect'), 'level select opens');
  const cards = $('levelGrid').querySelectorAll('.level-card');
  eq(cards.length, 40, '40 level cards');
  eq($('levelGrid').querySelectorAll('.level-card.locked').length, 39, '39 locked cards initially');
  eq($('levelsStarTotal').textContent, '0 / 120', 'star total text');
  ok(cards[0].classList.contains('current'), 'level 1 marked current');
  ok(cards[39].textContent.indexOf('40') >= 0, '40th level card rendered');
  eq($('levelGrid').querySelectorAll('.level-card:not(.is-offpage)').length, 10, 'paginated level select shows 10 cards per page');
  eq($('levelPager').querySelectorAll('.pager-num').length, 4, '40 levels paginate into 4 pages');
  ok(/PAGE 1 \/ 4/.test($('levelPager').textContent), 'pager info shows page 1 / 4');
  $('levelPager').querySelector('[data-page="4"]').click(); frames(1);
  eq($('levelGrid').querySelectorAll('.level-card:not(.is-offpage)').length, 10, 'page 4 shows 10 cards');
  ok(!$('levelGrid').querySelector('.level-card[data-level="40"]').classList.contains('is-offpage'), 'level 40 on page 4');
  ok(/PAGE 4 \/ 4/.test($('levelPager').textContent), 'pager info shows page 4 / 4');
  $('levelPager').querySelector('[data-page="1"]').click(); frames(1);
  click('btnLevelsBack'); frames(2);
  ok(!visible('levelSelect'), 'level select closes');

  /* outfits & trails modal */
  click('btnOutfits'); frames(2);
  ok(visible('outfitsScreen'), 'outfits modal opens');
  eq(G.modal, 'outfits', 'outfits modal state');
  eq($('outfitList').querySelectorAll('.cosmetic-card').length, 3, '3 Amit outfits listed');
  eq($('trailList').querySelectorAll('.cosmetic-card').length, 3, '3 stream trails listed');
  ok($('outfitList').querySelector('[data-id="olive"]').classList.contains('equipped'), 'olive overshirt equipped by default');
  ok($('outfitList').querySelector('[data-id="golden"]').classList.contains('locked'), 'golden outfit locked at 0 points');
  ok($('trailList').querySelector('[data-id="neon"]').classList.contains('locked'), 'neon trail locked at 0 points');
  $('outfitList').querySelector('[data-id="golden"]').click(); frames(1);
  eq(S.state.outfit, 'olive', 'locked outfit click does not equip');
  ok(/unlock/i.test($('globalToast').textContent), 'locked outfit shows unlock toast');
  click('btnOutfitsBack'); frames(2);
  ok(!visible('outfitsScreen') && G.modal === null, 'outfits modal closes');

  /* ---------- 2. campaign level 1: real drag -> win ---------- */
  click('btnPlay'); frames(3);
  ok(visible('gameScreen') && !visible('titleScreen'), 'game screen opens');
  eq(G.levelId, 1, 'level 1 active');
  eq($('hudLevel').textContent, '01', 'hud level 01');
  eq($('hudLevelName').textContent, 'First Flow', 'hud level name');
  ok($('levelBanner').classList.contains('show'), 'banner shown');
  ok(!$('scoreChip') || $('scoreChip').classList.contains('is-hidden'), 'score chip hidden in campaign');
  ok(G.state === undefined, 'sanity');
  // Clean Reels Mode: one-tap HUD toggle hides extra buttons via class
  eq(S.state.reels, false, 'reels mode off by default');
  click('btnReels'); frames(1);
  eq(S.state.reels, true, 'reels button toggles mode on');
  ok($('app').classList.contains('reels-mode'), 'reels-mode class applied to app');
  eq($('btnReels').getAttribute('aria-pressed'), 'true', 'reels aria-pressed true');
  click('btnReels'); frames(1);
  eq(S.state.reels, false, 'reels button toggles mode off');
  ok(!$('app').classList.contains('reels-mode'), 'reels-mode class removed');
  key('keydown', 'c'); frames(1);
  eq(S.state.reels, true, 'C hotkey toggles reels mode on');
  key('keydown', 'c'); frames(1);
  eq(S.state.reels, false, 'C hotkey toggles reels mode off');

  const eng = G.engine;
  eq(eng.phase, 'aiming', 'engine aiming');
  near(eng.aimAngle, 46, 0.01, 'default angle');
  near(eng.aimPower, 0.82, 0.001, 'default power');
  frames(10);
  ok(G.canvasSize.w > 300, 'stage sized (' + G.canvasSize.w + 'x' + G.canvasSize.h + ')');
  ok(G.canvasSize.scale > 0 && G.canvasSize.arenaW > 0 && G.canvasSize.ox != null && G.canvasSize.oy != null, 'edge-to-edge arena scale + offsets computed');
  eq($('gameCanvas').width, Math.round(G.canvasSize.w * G.canvasSize.dpr), 'canvas backing store fills viewport width');
  eq($('gameCanvas').height, Math.round(G.canvasSize.h * G.canvasSize.dpr), 'canvas backing store fills viewport height');
  ok(drawCalls > before, 'game renders');
  ok(!$('fireBtn'), 'legacy HOLD FIRE button removed from the HUD');
  const previewInfo = UP.Art.drawPreview(makeCtx({ canvas: $('gameCanvas') }), eng, 0, {});
  ok(previewInfo && previewInfo.short === true && previewInfo.color === '#ff6b3d', 'short orange aim arrow (no full-screen spoiler)');

  // drag vector for angle 40 deg, power 0.55 (drag length is measured against the arena width)
  const dragUnit = Math.max(90, (G.canvasSize.arenaW || G.canvasSize.w) * 0.3);
  const len = 0.55 * dragUnit, rad = 40 * Math.PI / 180;
  const sx = 500, sy = 420, ex = sx + Math.cos(rad) * len, ey = sy - Math.sin(rad) * len;
  fire($('gameCanvas'), 'pointerdown', sx, sy, 7); frames(1);
  ok(G.drag.active && !G.drag.steering, 'canvas pointerdown starts aim drag');
  fire($('gameCanvas'), 'pointermove', (sx + ex) / 2, (sy + ey) / 2, 7); frames(1);
  fire($('gameCanvas'), 'pointermove', ex, ey, 7); frames(1);
  near(eng.aimAngle, 40, 0.3, 'drag sets angle 40');
  near(eng.aimPower, 0.55, 0.01, 'drag sets power 0.55');
  eq($('aimAngle').textContent, Math.round(eng.aimAngle) + '°', 'aim badge angle text');
  eq($('aimPower').textContent, Math.round(eng.effectivePressure() * 100) + '%', 'aim badge power text');
  fire($('gameCanvas'), 'pointerup', ex, ey, 7); frames(2);
  eq(eng.phase, 'firing', 'releasing the pointer fires the stream instantly');
  eq(eng.fireMode, 'auto', 'drag-release uses auto fire mode');
  ok(!G.drag.active, 'drag released');
  near(eng.aimAngle, 40, 0.3, 'aim angle locked at release');
  near(eng.aimPower, 0.55, 0.01, 'aim power locked at release');
  frames(60);
  ok(eng.droplets.length > 0 || eng.fill > 0, 'release-to-fire produces droplets/fill');
  ok($('hintPill').classList.contains('gone'), 'hint pill hides after firing');
  frames(12);
  eq(eng.phase, 'aiming', 'auto burst ends and returns to aiming');
  ok(!eng.fireMode, 'auto fire mode cleared after burst');

  // each drag-release fires one burst; repeat until the level resolves
  let holdFrames = 0;
  while (eng.phase !== 'won' && eng.phase !== 'lost' && holdFrames++ < 900) {
    if (eng.phase === 'aiming' && eng.bladder > 0.001) {
      fire($('gameCanvas'), 'pointerdown', sx, sy, 7);
      fire($('gameCanvas'), 'pointerup', ex, ey, 7);
    }
    frames(1);
  }
  frames(1);
  ok(['won', 'lost'].includes(eng.phase), 'level 1 resolves, phase=' + eng.phase + ' fill=' + eng.fill.toFixed(1) + ' spill=' + eng.spill.toFixed(1));
  eq(eng.phase, 'won', 'level 1 won by repeated release-to-fire bursts');
  ok(G.roundEnding, 'roundEnding flagged');
  let resGuard = 0;
  while (G.modal !== 'result' && resGuard++ < 300) frames(1);
  eq(G.modal, 'result', 'result overlay opens');
  ok(visible('resultScreen'), 'result screen visible');
  ok($('resultPanel').classList.contains('lose') === false, 'win panel not lose');
  eq($('resultTitle').textContent, 'BULLSEYE!', '3-star title');
  eq($('resultRibbon').textContent, 'PERFECT POUR', '3-star ribbon');
  const st1 = JSON.parse(win.localStorage.getItem(S.KEY) || '{}');
  eq(st1.stars && st1.stars['1'], 3, 'saved 3 stars for level 1');
  eq(st1.unlocked, 2, 'level 2 unlocked in save');
  ok(!$('resultUnlock').classList.contains('is-hidden') && /Level 2 unlocked/.test($('resultUnlock').textContent), 'unlock notice mentions level 2');
  ok($('resultStats').textContent.indexOf('FILL') >= 0 && $('resultStats').textContent.indexOf('100%') >= 0, 'result stats show fill');
  await wait(1250); frames(2);
  eq($('resultStars').querySelectorAll('.r-star.earned').length, 3, '3 stars earned visually');
  ok($('resultActions').querySelector('[data-action="next"]'), 'next action present');
  eq($('btnResultNext').textContent.replace(/\s+/g, ' ').trim(), 'NEXT LEVEL · 02', 'next button label');

  // share (clipboard stub)
  let copied = null;
  Object.defineProperty(win.navigator, 'clipboard', { value: { writeText: function (t) { copied = t; return Promise.resolve(); } }, configurable: true });
  action('share'); await wait(20); frames(2);
  ok(copied && /Level 1 "First Flow"/.test(copied) && /★★★/.test(copied), 'share text copied: ' + JSON.stringify(copied));
  ok(/copied/i.test($('globalToast').textContent), 'share toast shown');

  /* ---------- 3. next level, lose flows ---------- */
  action('next'); frames(3);
  eq(G.levelId, 2, 'next goes to level 2');
  eq(G.modal, null, 'modal cleared');
  ok(!visible('resultScreen'), 'result screen hidden');
  eq($('hudLevel').textContent, '02', 'hud level 02');
  let eng2 = G.engine;
  near(eng2.aimAngle, l1.startAngle != null ? l1.startAngle : 46, 0.001, 'fresh engine default aim');

  // pause via HUD, check engine freeze, resume via Esc
  frames(30);
  click('btnHome'); frames(2);
  eq(G.modal, 'pause', 'pause modal');
  ok(visible('pauseScreen'), 'pause screen visible');
  eq($('pauseLevel').textContent, 'LEVEL 02 · STEP RIGHT UP', 'pause label');
  const tPaused = eng2.time; frames(30);
  eq(eng2.time, tPaused, 'engine frozen while paused');
  key('keydown', 'Escape'); frames(2);
  eq(G.modal, null, 'Esc closes pause');
  ok(!visible('pauseScreen'), 'pause screen hidden');
  frames(10);
  ok(eng2.time > tPaused, 'engine resumes after pause');
  // pause -> levels -> pick level 1
  click('btnHome'); frames(1); click('btnPauseLevels'); frames(2);
  ok(visible('levelSelect') && !visible('pauseScreen'), 'levels opens from pause');
  eq($('levelSelect').querySelectorAll('.level-card.locked').length, 38, 'level 2 card unlocked now (38 locked)');
  ok($('levelGrid').querySelector('[data-level="1"]').classList.contains('cleared'), 'level 1 card cleared');
  $('levelGrid').querySelector('[data-level="1"]').click(); frames(3);
  eq(G.levelId, 1, 'picked level 1 from levels');
  ok(!visible('levelSelect') && !visible('pauseScreen'), 'overlays closed after picking level');
  eq(G.engine.phase, 'aiming', 'picked level fresh');
  eq(G.level.spillLimit, 55, 'merged level fields present');

  // lose by spill on level 2 (aim via drag, release to fire)
  UP.game.startLevel(2); frames(3);
  eng2 = G.engine;
  eng2.spill = eng2.level.spillLimit - 0.4; eng2.setAim(30, 0.7);
  fire($('gameCanvas'), 'pointerdown', 400, 300, 3);
  fire($('gameCanvas'), 'pointermove', 580, 260, 3);
  fire($('gameCanvas'), 'pointerup', 580, 260, 3); frames(1);
  eq(eng2.phase, 'firing', 'drag release starts pouring on level 2');
  let guard = 0;
  while (G.modal !== 'result' && guard++ < 900) {
    if (eng2.phase === 'aiming' && eng2.bladder > 0.001) {
      fire($('gameCanvas'), 'pointerdown', 580, 260, 3);
      fire($('gameCanvas'), 'pointerup', 580, 260, 3);
    }
    frames(1);
  }
  eq(eng2.phase, 'lost', 'spill triggers lost');
  eq(eng2.loseReason, 'spill', 'lose reason spill');
  eq($('resultTitle').textContent, 'FLOODED!', 'flooded title');
  ok($('resultPanel').classList.contains('lose'), 'lose panel class');
  eq($('resultStars').querySelectorAll('.r-star.earned').length, 0, 'no stars on loss');
  ok($('resultActions').querySelector('[data-action="retry"]'), 'retry available');
  eq(G.paused, false, 'state not stuck paused after loss');

  // retry -> dry loss
  action('retry'); frames(3);
  eq(G.levelId, 2, 'retry stays on level 2');
  eq(G.modal, null, 'retry closes result');
  eng2 = G.engine;
  eng2.bladder = 0.5; eng2.setAim(50, 0.8); eng2.startFiring('auto');
  guard = 0;
  while (G.modal !== 'result' && guard++ < 700) frames(1);
  eq(eng2.phase, 'lost', 'dry run loses');
  eq(eng2.loseReason, 'dry', 'lose reason dry');
  eq($('resultTitle').textContent, 'RUNNING ON EMPTY!', 'dry lose title');

  // keyboard controls on retry
  action('retry'); frames(3);
  eng2 = G.engine;
  const a0 = eng2.aimAngle; key('keydown', 'ArrowUp'); eq(eng2.aimAngle, a0 + 2.5, 'ArrowUp raises angle');
  key('keydown', 'q'); ok(Math.abs(eng2.aimPower - 0.77) < 0.001, 'Q lowers power');
  key('keydown', 'e'); ok(Math.abs(eng2.aimPower - 0.82) < 0.001, 'E raises power');
  key('keydown', ' ', { code: 'Space' }); frames(20);
  eq(eng2.phase, 'firing', 'Space starts firing'); eq(eng2.fireMode, 'auto', 'Space uses auto fire mode');
  key('keyup', ' ', { code: 'Space' }); frames(1);
  eq(eng2.phase, 'firing', 'Space release leaves the burst running');
  // steer while firing with canvas drag
  const aSteer = eng2.aimAngle;
  fire($('gameCanvas'), 'pointerdown', 500, 500, 12); frames(1);
  fire($('gameCanvas'), 'pointermove', 500, 470, 12); frames(1);
  ok(eng2.aimAngle > aSteer + 1, 'dragging while firing steers angle (' + aSteer + ' -> ' + eng2.aimAngle + ')');
  fire($('gameCanvas'), 'pointerup', 500, 470, 12); frames(1);
  eq(eng2.phase, 'firing', 'steering release does not stop the burst');
  frames(60);
  eq(eng2.phase, 'aiming', 'auto burst stops on its own');
  // R restart
  frames(10); key('keydown', 'r'); frames(2);
  eq(G.engine.time < 0.2, true, 'R restarts level');

  /* ---------- 4. unlock endless, title stats ---------- */
  S.recordLevel(2, 2); S.recordLevel(3, 1); frames(1);
  UP.game.goTitle(); frames(3);
  ok(visible('titleScreen'), 'back to title');
  eq($('playLabel').textContent, 'PLAY · LEVEL 04', 'play continues at level 4');
  eq($('statCleared').textContent, '3/40', 'title cleared stat');
  eq($('statStars').textContent, '6/120', 'title stars stat');
  eq($('statPoints').textContent, S.state.points.toLocaleString('en-US'), 'title aim points stat');
  ok(S.state.points > 0, 'campaign clears awarded aim points');
  ok(/pts/.test($('outfitsSub').textContent), 'outfits subtitle shows points');
  ok(!$('btnEndless').classList.contains('is-locked'), 'endless unlocked');
  eq($('endlessSub').textContent, 'All the chaos you can handle', 'endless sub unlocked');
  // mute toggle
  click('btnMuteTitle'); frames(1);
  eq(S.state.mute, true, 'mute persisted'); ok($('btnMuteTitle').classList.contains('is-muted'), 'mute class');
  eq($('btnMuteTitle').querySelector('use').getAttribute('href'), '#i-mute', 'mute icon swapped');
  click('btnMuteHud'); frames(1);
  eq(S.state.mute, false, 'unmute persisted'); eq($('btnMuteHud').querySelector('use').getAttribute('href'), '#i-sound', 'sound icon restored');

  /* ---------- 5. endless arcade ---------- */
  click('btnEndless'); frames(3);
  ok(visible('gameScreen'), 'endless starts');
  eq(G.mode, 'endless', 'mode endless');
  eq(G.state, undefined, 'sanity 2');
  ok(!$('scoreChip').classList.contains('is-hidden'), 'score chip visible');
  eq($('hudKicker').textContent, 'ROUND', 'hud kicker round');
  eq($('hudLevel').textContent, '01', 'round 01');
  ok(/ENDLESS ARCADE/.test($('bannerKicker').textContent), 'endless banner');
  eq(G.endless.round, 1, 'endless round 1');
  ok(G.engine.level.endless === true, 'endless level flag');
  ok(G.endless.topRound === 0 && G.endless.score === 0, 'endless starts at 0');

  // force a win on round 1
  let e = G.engine; frames(5);
  e.fill = 100; frames(2);
  eq(e.phase, 'won', 'forced endless win');
  ok(G.endless.score > 0, 'round score awarded (' + G.endless.score + ')');
  eq(S.state.endlessBest, G.endless.score, 'endless best saved');
  frames(150);
  eq(G.modal, 'result', 'endless round result overlay');
  ok($('resultPanel').classList.contains('endless-win'), 'endless-win panel class');
  eq($('resultRibbon').textContent, 'ROUND CLEAR', 'round clear ribbon');
  eq(G.endless.rounds, 1, 'rounds count 1');
  const scoreAfter1 = G.endless.score;
  ok($('resultActions').querySelector('[data-action="next"]') && $('resultActions').querySelector('[data-action="endless-end"]'), 'endless result actions');
  action('next'); frames(3);
  eq(G.endless.round, 2, 'next round is 2');
  eq($('hudLevel').textContent, '02', 'hud round 02');
  eq($('hudScore').textContent, scoreAfter1.toLocaleString('en-US'), 'score chip keeps total');
  eq(G.modal, null, 'overlay closed for round 2');

  // force lose on round 2
  e = G.engine; frames(3); e.spill = e.level.spillLimit + 1; frames(2);
  eq(e.phase, 'lost', 'forced endless loss');
  guard = 0; while (G.modal !== 'result' && guard++ < 300) frames(1);
  eq(G.modal, 'result', 'endless final overlay');
  ok($('resultPanel').classList.contains('lose'), 'final endless panel lose');
  eq($('resultTitle').textContent, 'FLOODED!', 'endless flooded title');
  eq($('resultRibbon').textContent, 'TOO MUCH SPLASH', 'endless ribbon');
  ok($('resultActions').querySelector('[data-action="endless-again"]'), 'play again present');
  ok($('resultActions').querySelector('[data-action="share"]'), 'share present');
  eq(G.endless.rounds, 1, 'still 1 round cleared');
  // share in endless
  copied = null; action('share'); await wait(20); frames(2);
  ok(copied && /Endless Arcade/.test(copied) && new RegExp(scoreAfter1.toLocaleString('en-US').replace(/,/g, ',')).test(copied), 'endless share text: ' + copied);

  // play again resets run
  action('endless-again'); frames(3);
  eq(G.endless.round, 1, 'play again resets to round 1');
  eq(G.endless.score, 0, 'play again resets score');
  eq($('hudScore').textContent, '0', 'score chip reset');
  // force win then bank & end run
  e = G.engine; frames(3); e.fill = 100; frames(150);
  eq(G.modal, 'result', 'round result again');
  const banked = G.endless.score;
  ok(banked > 0, 'banked score positive');
  action('endless-end'); frames(2);
  eq(G.modal, 'result', 'banked final overlay stays');
  eq($('resultRibbon').textContent, 'SCORE BANKED', 'banked ribbon');
  eq($('resultTitle').textContent, 'SCORE BANKED!', 'banked title');
  ok($('resultPanel').classList.contains('lose'), 'banked panel styled');
  eq($('resultStats').textContent.indexOf(banked.toLocaleString('en-US')) >= 0, true, 'banked stat shows score');
  // levels from result -> back returns to title
  action('levels'); frames(3);
  ok(visible('levelSelect'), 'levels opens from endless result');
  eq(G.modal, 'levels', 'modal levels');
  click('btnLevelsBack'); frames(3);
  ok(visible('titleScreen'), 'back from levels opened at result returns to title');
  eq(G.modal, null, 'modal cleared after back');
  eq($('statEndless').textContent, Math.max(banked, S.state.endlessBest).toLocaleString('en-US'), 'title endless best updated');

  // endless levels select -> pick level -> campaign
  click('btnEndless'); frames(2);
  eq(G.mode, 'endless', 'endless start again');
  click('btnHome'); frames(1); click('btnPauseTitle'); frames(2);
  ok(visible('titleScreen'), 'pause title returns to title');
  key('keydown', 'Enter'); frames(3);
  ok(visible('gameScreen') && G.mode === 'campaign', 'Enter on title starts campaign');
  eq(G.levelId, 4, 'Enter starts next level 4');

  // campaign final level win flow (level 40 Ultimate Amit Championship Bowl)
  UP.game.startLevel(40); frames(3);
  eq(G.levelId, 40, 'level 40 starts');
  eq($('hudLevel').textContent, '40', 'hud level 40');
  e = G.engine; frames(2); e.fill = 100; frames(160);
  eq(G.modal, 'result', 'level 40 result');
  eq($('resultRibbon').textContent, 'FINAL BOSS DOWN', 'boss ribbon');
  ok($('resultActions').querySelector('[data-action="title"]'), 'title action on finale');
  ok(!$('resultActions').querySelector('[data-action="next"]'), 'no next level after finale');

  // Esc opens pause during play, Esc again closes
  UP.game.startLevel(5); frames(2);
  key('keydown', 'Escape'); frames(1); eq(G.modal, 'pause', 'Esc opens pause');
  key('keydown', 'Escape'); frames(1); eq(G.modal, null, 'Esc closes pause');

  /* ---------- 6. outfits unlock/equip with points ---------- */
  UP.game.goTitle(); frames(2);
  S.addPoints(20000 - (S.state.points || 0)); frames(1);
  click('btnOutfits'); frames(2);
  ok(!$('outfitList').querySelector('[data-id="golden"]').classList.contains('locked'), 'golden outfit unlocked at 20000 pts');
  ok(!$('outfitList').querySelector('[data-id="astronaut"]').classList.contains('locked'), 'astronaut outfit unlocked at 20000 pts');
  $('outfitList').querySelector('[data-id="golden"]').click(); frames(1);
  eq(S.state.outfit, 'golden', 'golden outfit equipped on tap');
  ok($('outfitList').querySelector('[data-id="golden"]').classList.contains('equipped'), 'equipped marker moved');
  $('trailList').querySelector('[data-id="fire"]').click(); frames(1);
  eq(S.state.trail, 'fire', 'fire trail equipped on tap');
  ok(/equipped/i.test($('globalToast').textContent), 'equip toast shown');
  eq(UP.game.handleBack(), 'handled', 'Android back closes outfits modal');
  ok(!visible('outfitsScreen') && G.modal === null, 'outfits modal closed by back');
  eq($('statPoints').textContent, S.state.points.toLocaleString('en-US'), 'title points refreshed after addPoints');
  // render with equipped outfit/trail (must not throw)
  UP.game.startLevel(1); frames(5);
  eq(S.state.outfit, 'golden', 'outfit persists into gameplay');
  eq(S.state.trail, 'fire', 'trail persists into gameplay');
  UP.game.goTitle(); frames(2);

  /* ---------- 7. consent, coins, shop, save/sync, legal, boost ---------- */
  // first-launch privacy banner
  ok(!$('consentBanner').classList.contains('is-hidden'), 'privacy consent banner shows on first launch');
  click('btnConsentPolicy'); frames(1);
  ok(visible('legalScreen'), 'consent policy link opens the legal modal');
  click('btnLegalAccept'); frames(1);
  ok(!visible('legalScreen'), 'legal modal closes after accept');
  eq(S.state.privacyAccepted, true, 'privacy acceptance is saved');
  ok($('consentBanner').classList.contains('is-hidden'), 'consent banner hidden after accept');

  // coins + Pro Shop
  UP.game.goTitle(); frames(2);
  const coins0 = S.state.coins;
  ok(coins0 > 0, 'clearing levels awarded coins (' + coins0 + ')');
  eq($('statCoins').textContent, coins0.toLocaleString('en-US'), 'title shows coin balance');
  click('btnShop'); frames(1);
  ok(visible('shopScreen'), 'Pro Shop opens');
  eq($('shopList').querySelectorAll('.shop-card').length, 4, '4 Pro Shop items');
  eq($('shopCoins').textContent, coins0.toLocaleString('en-US'), 'shop shows coin balance');
  ok(!!$('shopList').querySelector('[data-buy="laser"]'), 'laser sight buy button present');
  S.addCoins(2000); UP.game.buildShop(); frames(1);
  $('shopList').querySelector('[data-buy="laser"]').click(); frames(1);
  ok(S.hasShop('laser'), 'laser precision sight purchased');
  ok(!$('shopList').querySelector('[data-buy="laser"]'), 'laser sight marked owned');
  $('shopList').querySelector('[data-buy="tank"]').click(); frames(1);
  ok(S.hasShop('tank'), 'mega tank purchased');
  UP.game.closeOverlay('shop'); frames(1);
  UP.game.startLevel(2); frames(2);
  eq(G.engine.maxBladder, 125, 'mega tank gives +25% max stream');
  eq($('streamValue').textContent, '100%', 'stream meter is 100% at max');
  const previewLaser = UP.Art.drawPreview(makeCtx({ canvas: $('gameCanvas') }), G.engine, 0, { laser: true });
  ok(previewLaser && previewLaser.short === true, 'laser sight still draws the short arrow');
  UP.game.goTitle(); frames(2);
  click('btnShop'); frames(1);
  $('shopList').querySelector('[data-buy="skins"]').click(); frames(1);
  ok(S.hasShop('skins') && S.trailUnlocked('neon') && S.trailUnlocked('fire'), 'skin bundle unlocks neon + fire trails');
  S.addCoins(3000); UP.game.buildShop(); frames(1);
  const coinsBeforeVip = S.state.coins;
  $('shopList').querySelector('[data-buy="vip"]').click(); frames(1);
  ok(S.state.vip && S.hasShop('vip'), 'VIP Pro Pack purchased');
  ok(S.state.coins > coinsBeforeVip - 1500, 'VIP grants bonus coins');
  UP.game.closeOverlay('shop'); frames(1);

  // profile + sync code round-trip
  UP.game.startLevel(1); frames(2);
  click('btnAccount'); frames(1);
  ok(visible('accountScreen'), 'account modal opens from the HUD');
  $('accountName').value = 'Tester'; $('accountEmail').value = 't@example.com';
  click('btnProfileSave'); frames(1);
  eq(S.state.profile.email, 't@example.com', 'profile saved locally');
  const syncCode = UP.game.makeSyncCode();
  ok(/^URINIGHT1-/.test(syncCode), 'sync code uses the URINIGHT1- prefix');
  ok(!!UP.game.parseSyncCode(syncCode), 'sync code parses back');
  $('syncCode').value = syncCode;
  S.addCoins(50);
  const coinsAfterAdd = S.state.coins;
  click('btnImportSave'); frames(1);
  eq(S.state.coins, coinsAfterAdd - 50, 'sync code restores the saved coin balance');
  ok(/restored/i.test($('syncStatus').textContent), 'restore status shown');
  UP.game.closeOverlay('account'); frames(1);

  // pause -> legal -> back -> resume
  click('btnHome'); frames(1);
  click('btnLegalPause'); frames(1);
  ok(visible('legalScreen'), 'legal modal opens from pause');
  eq(UP.game.handleBack(), 'handled', 'Android back closes legal modal');
  ok(visible('pauseScreen'), 'closing legal returns to pause');

  // boost countdown + claim
  click('btnBoost'); frames(1);
  ok(visible('boostScreen'), 'boost overlay opens');
  G.boost.remaining = 0.01; frames(2);
  ok(G.boost.ready, 'boost countdown reaches ready');
  const bladderBefore = G.engine.bladder;
  click('btnBoostClaim'); frames(1);
  ok(!visible('boostScreen'), 'boost overlay closes after claim');
  ok(G.engine.bladder > bladderBefore || G.engine.bladder === G.engine.maxBladder, 'boost adds +30% stream');
  ok(!visible('pauseScreen'), 'pause closes after boost claim');

  // native AdMob bridge (stubbed Capacitor plugin)
  click('btnHome'); frames(1); // menus are allowed to show the native banner
  const admobCalls = [];
  win.Capacitor = {
    isNativePlatform: function () { return true; },
    Plugins: {
      AdMob: {
        initialize: function (o) { admobCalls.push(['init', o]); return Promise.resolve(); },
        addListener: function (ev, cb) { admobCalls.push(['listen', ev, cb]); return Promise.resolve({ remove: function () {} }); },
        showBanner: function (o) { admobCalls.push(['banner', o]); return Promise.resolve(); },
        hideBanner: function () { admobCalls.push(['hide']); return Promise.resolve(); },
        prepareRewardVideoAd: function (o) { admobCalls.push(['prep', o]); return Promise.resolve({}); },
        showRewardVideoAd: function () { admobCalls.push(['show']); return Promise.resolve({}); }
      }
    }
  };
  UP.game.initMonetization();
  ok(!admobCalls.some(c => c[0] === 'init'), 'native AdMob init is deferred past boot');
  await wait(900); frames(2);
  ok(!admobCalls.some(c => c[0] === 'init'), 'native AdMob still waits for a user gesture');
  fire($('gameCanvas'), 'pointerdown', 300, 300, 21); frames(1);
  fire($('gameCanvas'), 'pointerup', 300, 300, 21); frames(1);
  await wait(3100); frames(2);
  ok(admobCalls.some(c => c[0] === 'init'), 'native AdMob initializes 3s after the first interaction');
  const bannerCall = admobCalls.find(c => c[0] === 'banner');
  ok(!!bannerCall, 'native banner is shown on the menu');
  if (bannerCall) {
    eq(bannerCall[1].adId, 'ca-app-pub-8854269216923512/2086753929', 'banner uses the real unit id');
    eq(bannerCall[1].position, 'BOTTOM_CENTER', 'banner sits at the bottom');
    eq(bannerCall[1].isTesting, false, 'banner is not a test ad');
  }
  ok(win.document.body.classList.contains('has-native-banner'), 'layout reserves space for the native banner');
  click('btnBoost'); await wait(10); frames(2);
  ok(admobCalls.some(c => c[0] === 'prep' && c[1].adId === 'ca-app-pub-8854269216923512/8307538184'), 'rewarded video preloads the real unit id');
  ok(admobCalls.some(c => c[0] === 'show'), 'rewarded video shows for Free Boost');
  G.boost.remaining = 0.01; frames(2);
  click('btnBoostClaim'); await wait(10); frames(3);
  ok(!admobCalls.some(c => c[0] === 'hide'), 'banner stays visible during gameplay');
  ok(win.document.body.classList.contains('has-native-banner'), 'reserved banner strip stays below the canvas');
  // no-fill / not-yet-reviewed fallback: the failure event hides the banner and frees the strip
  const failedCb = admobCalls.filter(c => c[0] === 'listen' && c[1] === 'bannerAdFailedToLoad').map(c => c[2])[0];
  ok(typeof failedCb === 'function', 'banner failure listener registered');
  if (typeof failedCb === 'function') failedCb();
  await wait(5); frames(2);
  ok(admobCalls.some(c => c[0] === 'hide'), 'banner failure hides the ad');
  ok(!win.document.body.classList.contains('has-native-banner'), 'banner failure restores full-screen canvas');
  delete win.Capacitor;

  // legal from title footer, no updater anywhere
  UP.game.goTitle(); frames(2);
  click('btnLegalTitle'); frames(1);
  ok(visible('legalScreen'), 'legal modal opens from title footer');
  click('btnLegalBack'); frames(1);
  ok(!visible('legalScreen'), 'legal modal closes from title');
  ok(!$('updateBanner') && !UP.UPDATE_API, 'no in-app APK updater exists');
  eq($('hintPill').textContent, 'Drag to Aim • Release to Fire', 'drag-release gesture hint copy');
  eq(errors.length, 0, 'no runtime errors during the full smoke run');

  /* ---------- results ---------- */
  if (errors.length) { fail += errors.length; errors.slice(0, 12).forEach(function (er) { origErr('  RUNTIME: ' + er); }); }
  console.log('\nSmoke test: ' + pass + ' passed, ' + fail + ' failed, ' + drawCalls + ' canvas draw calls');
  if (fail) process.exit(1);
})().catch(function (err) { origErr('SMOKE CRASH', err); process.exit(1); });
