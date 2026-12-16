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
  eq(cards.length, 18, '18 level cards');
  eq($('levelGrid').querySelectorAll('.level-card.locked').length, 17, '17 locked cards initially');
  eq($('levelsStarTotal').textContent, '0 / 54', 'star total text');
  ok(cards[0].classList.contains('current'), 'level 1 marked current');
  click('btnLevelsBack'); frames(2);
  ok(!visible('levelSelect'), 'level select closes');

  /* ---------- 2. campaign level 1: real drag -> win ---------- */
  click('btnPlay'); frames(3);
  ok(visible('gameScreen') && !visible('titleScreen'), 'game screen opens');
  eq(G.levelId, 1, 'level 1 active');
  eq($('hudLevel').textContent, '01', 'hud level 01');
  eq($('hudLevelName').textContent, 'First Flow', 'hud level name');
  ok($('levelBanner').classList.contains('show'), 'banner shown');
  ok(!$('scoreChip') || $('scoreChip').classList.contains('is-hidden'), 'score chip hidden in campaign');
  ok(G.state === undefined, 'sanity');
  const eng = G.engine;
  eq(eng.phase, 'aiming', 'engine aiming');
  near(eng.aimAngle, 46, 0.01, 'default angle');
  near(eng.aimPower, 0.82, 0.001, 'default power');
  frames(10);
  ok(G.canvasSize.w > 300, 'stage sized (' + G.canvasSize.w + 'x' + G.canvasSize.h + ')');
  ok(drawCalls > before, 'game renders');

  // drag vector for angle 40 deg, power 0.55
  const dragUnit = Math.max(90, G.canvasSize.w * 0.3);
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
  fire($('gameCanvas'), 'pointerup', ex, ey, 7); frames(1);
  eq(eng.phase, 'firing', 'release starts firing');
  eq(eng.fireMode, 'auto', 'auto fire mode');
  ok(!G.drag.active, 'drag released');
  frames(60);
  ok(eng.droplets.length > 0 || eng.fill > 0, 'stream produces droplets/fill');
  ok($('hintPill').classList.contains('gone'), 'hint pill hides after firing');

  // let it play out
  frames(360);
  ok(['won', 'lost'].includes(eng.phase), 'level 1 resolves, phase=' + eng.phase + ' fill=' + eng.fill.toFixed(1) + ' spill=' + eng.spill.toFixed(1));
  eq(eng.phase, 'won', 'level 1 won by drag shot');
  ok(G.roundEnding, 'roundEnding flagged');
  frames(60);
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
  eq($('levelSelect').querySelectorAll('.level-card.locked').length, 16, 'level 2 card unlocked now');
  ok($('levelGrid').querySelector('[data-level="1"]').classList.contains('cleared'), 'level 1 card cleared');
  $('levelGrid').querySelector('[data-level="1"]').click(); frames(3);
  eq(G.levelId, 1, 'picked level 1 from levels');
  ok(!visible('levelSelect') && !visible('pauseScreen'), 'overlays closed after picking level');
  eq(G.engine.phase, 'aiming', 'picked level fresh');
  eq(G.level.spillLimit, 55, 'merged level fields present');

  // lose by spill on level 2
  UP.game.startLevel(2); frames(3);
  eng2 = G.engine;
  eng2.spill = eng2.level.spillLimit - 0.4; eng2.setAim(30, 0.7);
  fire($('gameCanvas'), 'pointerdown', 400, 300, 3);
  fire($('gameCanvas'), 'pointermove', 580, 260, 3);
  fire($('gameCanvas'), 'pointerup', 580, 260, 3);
  let guard = 0;
  while (G.modal !== 'result' && guard++ < 600) frames(1);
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
  key('keydown', ' ', { code: 'Space' }); frames(2);
  eq(eng2.phase, 'firing', 'Space starts manual firing'); eq(eng2.fireMode, 'manual', 'manual mode');
  frames(20); key('keyup', ' ', { code: 'Space' }); frames(1);
  eq(eng2.phase, 'aiming', 'Space release stops manual firing');
  // hold FIRE button
  fire($('fireBtn'), 'pointerdown', 10, 10, 9); frames(10);
  eq(eng2.phase, 'firing', 'FIRE press starts manual firing'); ok($('fireBtn').classList.contains('is-holding'), 'FIRE holding class');
  // steer while firing with canvas drag
  const aSteer = eng2.aimAngle;
  fire($('gameCanvas'), 'pointerdown', 500, 500, 12); frames(1);
  fire($('gameCanvas'), 'pointermove', 500, 470, 12); frames(1);
  ok(eng2.aimAngle > aSteer + 1, 'dragging while firing steers angle (' + aSteer + ' -> ' + eng2.aimAngle + ')');
  fire($('gameCanvas'), 'pointerup', 500, 470, 12); frames(1);
  eq(eng2.phase, 'firing', 'steering release does not stop manual fire');
  fire($('fireBtn'), 'pointerup', 10, 10, 9); frames(1);
  eq(eng2.phase, 'aiming', 'FIRE release stops manual firing');
  // R restart
  frames(10); key('keydown', 'r'); frames(2);
  eq(G.engine.time < 0.2, true, 'R restarts level');

  /* ---------- 4. unlock endless, title stats ---------- */
  S.recordLevel(2, 2); S.recordLevel(3, 1); frames(1);
  UP.game.goTitle(); frames(3);
  ok(visible('titleScreen'), 'back to title');
  eq($('playLabel').textContent, 'PLAY · LEVEL 04', 'play continues at level 4');
  eq($('statCleared').textContent, '3/18', 'title cleared stat');
  eq($('statStars').textContent, '6/54', 'title stars stat');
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

  // campaign final level win flow
  UP.game.startLevel(18); frames(3);
  e = G.engine; frames(2); e.fill = 100; frames(160);
  eq(G.modal, 'result', 'level 18 result');
  eq($('resultRibbon').textContent, 'FINAL BOSS DOWN', 'boss ribbon');
  ok($('resultActions').querySelector('[data-action="title"]'), 'title action on finale');

  // Esc opens pause during play, Esc again closes
  UP.game.startLevel(5); frames(2);
  key('keydown', 'Escape'); frames(1); eq(G.modal, 'pause', 'Esc opens pause');
  key('keydown', 'Escape'); frames(1); eq(G.modal, null, 'Esc closes pause');

  /* ---------- results ---------- */
  if (errors.length) { fail += errors.length; errors.slice(0, 12).forEach(function (er) { origErr('  RUNTIME: ' + er); }); }
  console.log('\nSmoke test: ' + pass + ' passed, ' + fail + ' failed, ' + drawCalls + ' canvas draw calls');
  if (fail) process.exit(1);
})().catch(function (err) { origErr('SMOKE CRASH', err); process.exit(1); });
