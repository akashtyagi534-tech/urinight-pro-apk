/* Zero-dependency sanity checks: syntax, level data, physics termination, storage rules.
   Run: node tools/check.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const WEB = path.join(ROOT, 'www');
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.error('  FAIL: ' + msg); } }
function eq(a, b, msg) { ok(a === b, msg + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }

/* 1. syntax */
['server.js'].concat(fs.readdirSync(path.join(WEB, 'js')).filter(f => f.endsWith('.js')).map(f => 'www/js/' + f))
  .concat(fs.readdirSync(__dirname).filter(f => f.endsWith('.js')).map(f => 'tools/' + f))
  .forEach(function (rel) {
    const r = spawnSync(process.execPath, ['--check', path.join(ROOT, rel)], { encoding: 'utf8' });
    ok(r.status === 0, 'syntax ' + rel + (r.stderr ? ': ' + r.stderr.split('\n')[0] : ''));
  });

/* 2. mock localStorage + load modules */
const mem = {};
globalThis.localStorage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
  setItem: function (k, v) { mem[k] = String(v); },
  removeItem: function (k) { delete mem[k]; }
};
globalThis.UP = {};
require(path.join(WEB, 'js/config.js'));
const UP = globalThis.UP;
const { Engine } = require(path.join(WEB, 'js/engine.js'));
const Store = require(path.join(WEB, 'js/storage.js'));
const W = UP.WORLD;

/* 3. level data */
eq(UP.LEVELS.length, 18, '18 campaign levels');
UP.LEVELS.forEach(function (l, i) {
  eq(l.id, i + 1, 'level id order ' + (i + 1));
  ok(typeof l.name === 'string' && l.name.length > 2, 'L' + l.id + ' name');
  ok(Number.isFinite(l.star3) && l.star3 > 0 && l.star3 < l.star2 && l.star2 < 1, 'L' + l.id + ' star thresholds 3<2');
  ok(l.spillLimit >= 40 && l.spillLimit <= 70, 'L' + l.id + ' spill limit sane');
  ok(l.toiletX > 850 && l.toiletX < 1400, 'L' + l.id + ' toilet reachable range');
  ok(l.theme === 'day' || l.theme === 'dusk' || l.theme === 'night', 'L' + l.id + ' theme');
  ok(typeof l.chapter === 'string' && l.chapter.length > 0, 'L' + l.id + ' chapter merged');
  ok(l.lid && (l.lid.mode === 'open' || l.lid.mode === 'timed'), 'L' + l.id + ' lid shape');
  if (l.lid.mode === 'timed') ok(l.lid.period > l.lid.openTime + 0.5, 'L' + l.id + ' lid has a closed window');
});
ok(UP.getLevel(13).shower && UP.getLevel(13).mirrors.length > 0, 'L13 has shower + mirror');
ok(UP.getLevel(15).mirrors.length === 2, 'L15 has two mirrors');
[16, 17, 18].forEach(function (id) { const l = UP.getLevel(id); ok(l.proBowl && l.boss && l.sway > 0, 'L' + id + ' is a Pro Bowl boss'); });
ok(UP.getLevel(16).toiletX === 1055 && UP.getLevel(17).toiletX === 1115 && UP.getLevel(18).toiletX === 1160, 'boss toilet positions');
ok(UP.getLevel(18).move && UP.getLevel(18).lid.mode === 'timed' && UP.getLevel(18).bouncers.length === 1, 'L18 has all mechanics');

/* 4. endless generator */
for (let round = 1; round <= 30; round++) {
  const e = UP.generateEndlessLevel(round, function () { return Math.random(); });
  ok(Number.isFinite(e.toiletX) && e.toiletX > 780 && e.toiletX <= 1300, 'endless r' + round + ' toiletX ' + e.toiletX);
  ok(Number.isFinite(e.star3) && Number.isFinite(e.star2), 'endless r' + round + ' stars');
  ok(e.spillLimit === 58, 'endless r' + round + ' spill limit');
  ok(e.wind && Number.isFinite(e.wind.base) && Number.isFinite(e.wind.amp), 'endless r' + round + ' wind');
  const first = UP.generateEndlessLevel(round, (function () { let s = 12345 + round; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })());
  const second = UP.generateEndlessLevel(round, (function () { let s = 12345 + round; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })());
  eq(JSON.stringify(first), JSON.stringify(second), 'endless r' + round + ' deterministic for a given rng');
}

/* 5. engine invariants: every level & endless round terminates cleanly, deterministic, respects bounds */
function runAuto(level, angle, power, seed, mode) {
  const eng = new Engine(level, { seed: seed, startAngle: angle, startPower: power });
  let steps = 0, events = 0;
  const dt = 1 / 60;
  while (eng.phase !== 'won' && eng.phase !== 'lost' && steps < 60 * 80) {
    if (eng.phase === 'aiming') eng.startFiring(mode || 'auto');
    eng.step(dt);
    events += eng.drainEvents().length;
    steps++;
    if (!Number.isFinite(eng.fill) || !Number.isFinite(eng.spill) || !Number.isFinite(eng.bladder)) return { bad: true, steps: steps };
    if (eng.fill > 100.0001 || eng.spill < -1e-6 || eng.bladder < -1e-6) return { bad: true, steps: steps, eng: eng };
  }
  return { phase: eng.phase, reason: eng.loseReason, steps: steps, fill: +eng.fill.toFixed(2), spill: +eng.spill.toFixed(2), time: +eng.time.toFixed(3), events: events, shots: eng.shotsFired };
}
UP.LEVELS.forEach(function (lvl) {
  let wins = 0, losses = 0, bad = 0;
  for (let a = 12; a <= 80; a += 4) {
    for (const p of [0.35, 0.55, 0.75, 0.95]) {
      const r = runAuto(lvl, a, p, 777 + a);
      if (r.bad) bad++;
      else if (r.phase === 'won') wins++; else losses++;
    }
  }
  ok(bad === 0, 'L' + lvl.id + ' no NaN/out-of-range states across ' + (wins + losses) + ' runs');
  ok(wins + losses > 0, 'L' + lvl.id + ' runs terminate');
});
for (let round = 1; round <= 14; round++) {
  const lvl = UP.generateEndlessLevel(round, (function () { let s = 99 + round * 13; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })());
  for (let k = 0; k < 6; k++) {
    const r = runAuto(lvl, 14 + k * 11, 0.4 + k * 0.09, 500 + k);
    ok(!r.bad && (r.phase === 'won' || r.phase === 'lost'), 'endless r' + round + ' run ' + k + ' terminates cleanly (' + r.phase + ')');
  }
}
/* determinism */
(function () {
  const a = runAuto(UP.getLevel(16), 40, 0.7, 4242);
  const b = runAuto(UP.getLevel(16), 40, 0.7, 4242);
  eq(JSON.stringify(a), JSON.stringify(b), 'engine deterministic for identical seed/input');
})();
/* manual fire: stop, re-aim, continue; bladder drains only while firing */
(function () {
  const eng = new Engine(UP.getLevel(1), { seed: 1, startAngle: 40, startPower: 0.6 });
  eng.startFiring('manual');
  for (let i = 0; i < 30; i++) eng.step(1 / 60);
  const afterHold = eng.bladder;
  ok(afterHold < 100, 'manual fire drains bladder');
  ok(eng.stopFiring(), 'manual stopFiring returns true');
  eq(eng.phase, 'aiming', 'back to aiming after stop');
  for (let i = 0; i < 60; i++) eng.step(1 / 60);
  ok(Math.abs(eng.bladder - afterHold) < 1e-6, 'bladder does not drain while aiming');
  eng.setAim(30, 0.5);
  ok(eng.startFiring('manual'), 'can resume manual fire');
  ok(eng.bladder <= afterHold, 'bladder finite while resuming');
})();
/* pressure drop curve */
(function () {
  const eng = new Engine(UP.getLevel(1), { seed: 1 });
  const full = eng.effectivePressure();
  eng.bladder = 40;
  const mid = eng.effectivePressure();
  eng.bladder = 0;
  const empty = eng.effectivePressure();
  ok(full > mid && mid > empty, 'effective pressure drops as bladder empties (' + full.toFixed(2) + ' > ' + mid.toFixed(2) + ' > ' + empty.toFixed(2) + ')');
  ok(Math.abs(empty / full - (W.PRESSURE_FLOOR / W.PRESSURE_FULL)) < 1e-6, 'pressure floor ratio honored');
})();
/* predictTrajectory shape */
(function () {
  const eng = new Engine(UP.getLevel(3), { seed: 1, startAngle: 40, startPower: 0.7 });
  const traj = eng.predictTrajectory(40, 0.7, { maxT: 4 });
  const pts = Array.isArray(traj) ? traj : (traj && (traj.points || traj.path || traj.samples));
  ok(Array.isArray(pts) && pts.length > 8, 'predictTrajectory returns points (' + (pts && pts.length) + ')');
  const last = pts && pts[pts.length - 1];
  ok(!!last && Number.isFinite(last.x) && Number.isFinite(last.y), 'preview points finite');
  ok(traj && typeof traj.outcome === 'string', 'predictTrajectory reports an outcome (' + (traj && traj.outcome) + ')');
})();

/* 6. storage rules */
mem[Store.KEY] = 'not json';
Store.load();
eq(Store.state.unlocked, 1, 'corrupt save falls back to defaults');
eq(Store.state.endlessUnlocked, false, 'endless locked in defaults');
let info = Store.recordLevel(1, 2);
ok(info.firstClear && info.unlockedNext === 2 && info.newBestStars, 'recordLevel first clear unlocks next');
info = Store.recordLevel(1, 1);
eq(Store.state.stars[1], 2, 'lower replay never overwrites best stars');
ok(!info.newBestStars && !info.firstClear && info.unlockedNext === null, 'lower replay reported correctly');
info = Store.recordLevel(1, 3);
ok(info.newBestStars && Store.state.stars[1] === 3, 'higher replay improves stars');
info = Store.recordLevel(3, 2);
ok(info.endlessJustUnlocked && Store.state.endlessUnlocked, 'clearing level 3 unlocks endless');
eq(Store.state.unlocked, 4, 'level 4 unlocked after level 3');
Store.load();
eq(Store.state.stars[1], 3, 'stars persisted across reload');
eq(Store.state.unlocked, 4, 'unlock persisted across reload');
info = Store.recordEndless(1500, 4);
ok(info.newBest && Store.state.endlessBest === 1500, 'endless best recorded');
info = Store.recordEndless(900, 5);
ok(!info.newBest && Store.state.endlessBest === 1500, 'lower endless score keeps best');
eq(Store.nextLevelToPlay(), 2, 'nextLevelToPlay skips cleared levels');
Store.setMuted(true); Store.load();
eq(Store.state.mute, true, 'mute persisted');
mem[Store.KEY] = JSON.stringify({ unlocked: 99, stars: { 1: 99, 2: -3, 4: 2 }, endlessBest: -50 });
Store.load();
eq(Store.state.unlocked, 18, 'unlocked clamped to 18');
eq(Store.state.stars[1], 3, 'stars clamped to 3');
eq(Store.state.stars[2], undefined, 'negative stars dropped');
eq(Store.state.stars[4], 2, 'valid stars kept');
eq(Store.state.endlessBest, 0, 'negative endless best clamped');
eq(Store.state.unlocked, 18, 'unlocked derived from stars kept consistent');
Store.reset();

/* 7. static HTML/asset wiring */
const html = fs.readFileSync(path.join(WEB, 'index.html'), 'utf8');
['css/styles.css', 'js/config.js', 'js/storage.js', 'js/engine.js', 'js/audio.js', 'js/art-common.js', 'js/art-props.js', 'js/art-character.js', 'js/game.js'].forEach(function (asset) {
  ok(html.indexOf(asset) >= 0, 'index.html references ' + asset);
  ok(fs.existsSync(path.join(WEB, asset)), asset + ' exists');
});
ok(!/(?:src|href)\s*=\s*["']https?:/i.test(html), 'index.html has no external network asset references');
const css = fs.readFileSync(path.join(WEB, 'css/styles.css'), 'utf8');
ok(!/url\(\s*['"]?https?:/i.test(css), 'styles.css has no remote urls');
const game = fs.readFileSync(path.join(WEB, 'js/game.js'), 'utf8');
ok(!/TODO|FIXME|placeholder/i.test(game), 'game.js has no TODO/placeholder leftovers');
['gameScreen', 'titleScreen', 'levelSelect', 'pauseScreen', 'resultScreen', 'gameCanvas', 'heroCanvas', 'fireBtn', 'resultActions', 'globalToast'].forEach(function (id) {
  ok(html.indexOf('id="' + id + '"') >= 0, 'index.html has #' + id);
});

console.log('Checks: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
