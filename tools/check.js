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
eq(UP.LEVELS.length, 40, '40 campaign levels');
eq(UP.LEVEL_COUNT, UP.LEVELS.length, 'dynamic LEVEL_COUNT matches LEVELS.length');
eq(UP.FINAL_LEVEL_ID, UP.LEVEL_COUNT, 'FINAL_LEVEL_ID is the last level');
eq(UP.TOTAL_STARS, UP.LEVEL_COUNT * 3, 'TOTAL_STARS scales with level count');
eq(UP.APP_VERSION, '1.3.15', 'APP_VERSION is 1.3.15');
ok(UP.APP_EDITION.indexOf('Amit') >= 0, 'edition is Amit Edition');
ok(!UP.UPDATE_API && !UP.RELEASE_PAGE, 'no in-app update endpoint in config');
ok(UP.DEVELOPER_EMAIL === 'akashtyagioffice@gmail.com' && UP.DEVELOPER_NAME === 'Akash Tyagi', 'developer contact details set for store listings');
ok(Array.isArray(UP.SHOP_ITEMS) && UP.SHOP_ITEMS.length === 4, '4 Pro Shop items defined');
ok(['laser', 'tank', 'skins', 'vip'].every(function (id) { return UP.SHOP_ITEMS.some(function (it) { return it.id === id; }); }), 'shop has laser, tank, skins and VIP');
ok(Array.isArray(UP.OUTFITS) && UP.OUTFITS.length >= 3, 'outfits defined');
ok(UP.OUTFITS.some(function (o) { return o.cost === 8000; }) && UP.OUTFITS.some(function (o) { return o.cost === 20000; }), 'golden outfit at 8000 and astronaut at 20000');
ok(Array.isArray(UP.TRAILS) && UP.TRAILS.length >= 3, 'trails defined');
ok(UP.CHARACTERS && UP.CHARACTERS.length === 7 && ['amit','saris','munda','college-student','gym-bro','delivery-rider','rich-businessman'].every(function (id) { return UP.CHARACTERS.some(function (ch) { return ch.id === id; }); }), 'Amit, Saris, Munda + 4 new heroes are the playable characters');
ok(UP.OUTFITS.some(function (o) { return o.id === 'champion' && o.unlockWins === 10; }), 'Champion outfit unlocks after 10 wins');
UP.LEVELS.forEach(function (l, i) {
  eq(l.id, i + 1, 'level id order ' + (i + 1));
  ok(typeof l.name === 'string' && l.name.length > 2, 'L' + l.id + ' name');
  ok(Number.isFinite(l.star3) && l.star3 > 0 && l.star3 < l.star2 && l.star2 < 1, 'L' + l.id + ' star thresholds 3<2');
  ok(l.spillLimit >= 40 && l.spillLimit <= 70, 'L' + l.id + ' spill limit sane');
  ok(l.toiletX > 850 && l.toiletX < 1400, 'L' + l.id + ' toilet reachable range');
  ok(['day', 'dusk', 'night', 'station'].indexOf(l.theme) >= 0, 'L' + l.id + ' theme');
  ok(typeof l.chapter === 'string' && l.chapter.length > 0, 'L' + l.id + ' chapter merged');
  ok(l.lid && (l.lid.mode === 'open' || l.lid.mode === 'timed'), 'L' + l.id + ' lid shape');
  if (l.lid.mode === 'timed') ok(l.lid.period > l.lid.openTime + 0.5, 'L' + l.id + ' lid has a closed window');
});
ok(UP.getLevel(13).shower && UP.getLevel(13).mirrors.length > 0, 'L13 has shower + mirror');
ok(UP.getLevel(15).mirrors.length === 2, 'L15 has two mirrors');
[16, 17, 18].forEach(function (id) { const l = UP.getLevel(id); ok(l.proBowl && l.boss && l.sway > 0, 'L' + id + ' is a Pro Bowl boss'); });
ok(UP.getLevel(16).toiletX === 1055 && UP.getLevel(17).toiletX === 1115 && UP.getLevel(18).toiletX === 1160, 'boss toilet positions');
ok(UP.getLevel(18).move && UP.getLevel(18).lid.mode === 'timed' && UP.getLevel(18).bouncers.length === 1, 'L18 has all mechanics');
/* 19-24: dual crosswinds + moving timed lids */
for (let id = 19; id <= 24; id++) {
  const l = UP.getLevel(id);
  ok(l.wind2 && l.wind2.amp > 0 && l.wind2.base !== 0, 'L' + id + ' has a second wind');
  ok(l.move && l.move.amp > 0 && l.lid.mode === 'timed', 'L' + id + ' has moving timed lid');
  ok(UP.CHAPTERS.some(function (c) { return id >= c.from && id <= c.to; }), 'L' + id + ' belongs to a chapter');
}
/* 25-30: multi-fan turbulence + narrow Pro Bowl rims */
for (let id = 25; id <= 30; id++) {
  const l = UP.getLevel(id);
  ok(l.proBowl && Array.isArray(l.fans) && l.fans.length >= 2, 'L' + id + ' Pro Bowl with multi-fan turbulence');
  ok(l.fans.some(function (f) { return f.type === 'exhaust'; }) && l.fans.some(function (f) { return f.type === 'pedestal'; }), 'L' + id + ' fan combo includes exhaust + pedestal');
}
ok(UP.getLevel(30).boss && UP.getLevel(30).sway > 0, 'L30 is a boss stage');
/* 31-35: double-ricochet trick shots behind shower curtains */
for (let id = 31; id <= 35; id++) {
  const l = UP.getLevel(id);
  ok(l.shower && l.mirrors.length >= 1 && l.bouncers.length >= 1, 'L' + id + ' has shower + mirror/tray + bouncer');
  ok(l.bouncers.some(function (b) { return b.kind === 'mat' || b.kind === 'sign' || b.type === 'mat' || b.type === 'sign'; }), 'L' + id + ' has a floor bouncer');
}
/* 36-40: grand boss stages */
for (let id = 36; id <= 40; id++) {
  const l = UP.getLevel(id);
  ok(l.proBowl && l.boss && l.sway > 0, 'L' + id + ' is a grand boss stage');
}
ok(UP.getLevel(36).move && UP.getLevel(36).move.amp > 0, 'L36 has a moving wheel toilet');
ok(UP.getLevel(37).wind.amp >= 80 && UP.getLevel(37).move, 'L37 has shifting mid-stream winds');
ok(UP.getLevel(38).sway >= 1.8 && UP.getLevel(38).bouncers.length > 0, 'L38 is earthquake-dizzy mode');
ok(UP.getLevel(39).wind2 && UP.getLevel(39).wind2.amp > 0, 'L39 has dual shifting winds');
const finalLvl = UP.getLevel(40);
ok(finalLvl.id === 40 && finalLvl.finalLevel === true, 'L40 flagged as finalLevel');
ok(finalLvl.name.indexOf('Ultimate Amit Championship Bowl') >= 0, 'L40 is the Ultimate Amit Championship Bowl');
ok(finalLvl.platform && finalLvl.platform.label === 'AMIT BOWL', 'L40 platform label AMIT BOWL');
ok(finalLvl.wind2 && finalLvl.bouncers.length > 0 && finalLvl.fans && finalLvl.fans.length > 0, 'L40 combines wind, bouncer and fan');
ok(UP.CHAPTERS.length === 10 && UP.CHAPTERS[9].to === 40, '10 chapters cover all 40 levels');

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
eq(Store.state.unlocked, 40, 'unlocked clamped to 40');
eq(Store.state.stars[1], 3, 'stars clamped to 3');
eq(Store.state.stars[2], undefined, 'negative stars dropped');
eq(Store.state.stars[4], 2, 'valid stars kept');
eq(Store.state.endlessBest, 0, 'negative endless best clamped');
eq(Store.state.unlocked, 40, 'unlocked derived from stars kept consistent');
eq(Store.state.points, 750, 'v1 save without points migrates from stars*150 + endlessBest');
eq(Store.state.outfit, 'olive', 'default outfit olive');
eq(Store.state.trail, 'gold', 'default trail gold');
Store.reset();

/* 6b. dynamic level scaling: a different level count needs no code changes */
(function () {
  const um = require('module');
  const storagePath = require.resolve(path.join(WEB, 'js/storage.js'));
  const savedCount = UP.LEVEL_COUNT, savedFinal = UP.FINAL_LEVEL_ID, savedStars = UP.TOTAL_STARS;
  delete require.cache[storagePath];
  UP.LEVEL_COUNT = 75; UP.FINAL_LEVEL_ID = 75; UP.TOTAL_STARS = 225;
  const BigStore = require(storagePath);
  eq(BigStore.LEVEL_COUNT, 75, 'storage adapts to 75-level engine');
  eq(BigStore.TOTAL_STARS, 225, 'star total scales to 225');
  BigStore.reset();
  mem[BigStore.KEY] = JSON.stringify({ unlocked: 999, stars: { 75: 3 }, points: 0 });
  BigStore.load();
  eq(BigStore.state.unlocked, 75, 'unlocked clamped to dynamic level count');
  eq(BigStore.state.stars[75], 3, 'star storage keeps level 75');
  eq(BigStore.clearedCount(), 1, 'cleared count dynamic');
  BigStore.reset();
  BigStore.state.unlocked = 75;
  const bi = BigStore.recordLevel(75, 3);
  ok(bi.allClearedNow === false && BigStore.state.unlocked === 75, 'clearing last level does not overflow dynamic cap');
  delete require.cache[storagePath];
  UP.LEVEL_COUNT = savedCount; UP.FINAL_LEVEL_ID = savedFinal; UP.TOTAL_STARS = savedStars;
  require(storagePath);
  mem[Store.KEY] = null; Store.load();
})();

/* 6c. lifetime Aim Points, outfits and stream trails */
(function () {
  Store.reset();
  eq(Store.state.points, 0, 'fresh save has 0 aim points');
  ok(Store.outfitUnlocked('olive') && !Store.outfitUnlocked('golden') && !Store.outfitUnlocked('astronaut'), 'outfit unlock thresholds');
  ok(Store.trailUnlocked('gold') && !Store.trailUnlocked('neon') && !Store.trailUnlocked('fire'), 'trail unlock thresholds');
  ok(!Store.selectOutfit('golden'), 'locked outfit cannot be equipped');
  ok(!Store.selectTrail('neon'), 'locked trail cannot be equipped');
  let r = Store.recordLevel(1, 2);
  eq(r.pointsAwarded, 400, 'first clear 2 stars awards 100 + 300 points');
  r = Store.recordLevel(1, 2);
  eq(r.pointsAwarded, 0, 'replay with same stars awards no points');
  r = Store.recordLevel(1, 3);
  eq(r.pointsAwarded, 150, 'improving by one star awards 150 points');
  r = Store.addPoints(3450);
  eq(r.points, 4000, 'addPoints accumulates to 4000');
  ok(r.newOutfits.length === 0 && r.newTrails.length === 1 && r.newTrails[0].id === 'neon', 'neon trail unlocks at 4000');
  ok(Store.selectTrail('neon') && Store.state.trail === 'neon', 'unlocked trail can be equipped');
  r = Store.addPoints(4000);
  eq(r.points, 8000, 'points reach 8000');
  ok(r.newOutfits.length === 1 && r.newOutfits[0].id === 'golden', 'golden outfit unlocks at 8000');
  ok(Store.selectOutfit('golden') && Store.state.outfit === 'golden', 'golden outfit equips');
  Store.load();
  ok(Store.state.outfit === 'golden' && Store.state.trail === 'neon' && Store.state.points === 8000, 'points/outfit/trail persist');
  r = Store.addPoints(12000);
  eq(r.points, 20000, 'points reach 20000');
  ok(r.newOutfits.some(function (o) { return o.id === 'astronaut'; }) && r.newTrails.some(function (t) { return t.id === 'fire'; }), 'astronaut outfit + fire trail unlock at 20000');
  // corrupt save: equipped items above earned points fall back
  mem[Store.KEY] = JSON.stringify({ version: 2, points: 100, outfit: 'astronaut', trail: 'fire', unlocked: 1, stars: {} });
  Store.load();
  eq(Store.state.outfit, 'olive', 'unaffordable saved outfit falls back');
  eq(Store.state.trail, 'gold', 'unaffordable saved trail falls back');
  mem[Store.KEY] = JSON.stringify({ version: 2, points: 500, outfit: 'nope', trail: 'nope', unlocked: 1, stars: {} });
  Store.load();
  eq(Store.state.outfit, 'olive', 'unknown outfit falls back');
  eq(Store.state.trail, 'gold', 'unknown trail falls back');
  // endless personal bests bank points into lifetime total
  Store.reset();
  r = Store.recordEndless(1200, 3);
  eq(r.pointsAwarded, 1200, 'endless best awards aim points');
  ok(r.newOutfits.length === 0, '1200 points not enough for outfit');
  r = Store.recordEndless(5000, 4);
  eq(r.pointsAwarded, 3800, 'new endless best awards only the difference');
  eq(Store.state.points, 5000, 'lifetime points total 5000');
  ok(r.newTrails.some(function (t) { return t.id === 'neon'; }), 'neon trail unlocks from endless best');
  r = Store.recordEndless(4000, 5);
  eq(r.pointsAwarded, 0, 'lower endless score awards no points');
  // campaign full clear (all 40 x 3 stars) can reach 20,000+
  Store.reset();
  let total = 0;
  for (let i = 1; i <= UP.LEVEL_COUNT; i++) total += Store.recordLevel(i, 3).pointsAwarded;
  eq(total, UP.LEVEL_COUNT * 550, '3-starring every level awards 550 per level');
  ok(total >= 22000 && Store.outfitUnlocked('astronaut'), 'campaign play reaches the 20,000-point astronaut outfit');
  // reels mode persistence
  eq(Store.state.reels, false, 'reels mode defaults off');
  Store.setReels(true); Store.load();
  eq(Store.state.reels, true, 'reels mode persisted');
  Store.reset();
})();

/* 7. static HTML/asset wiring */
const html = fs.readFileSync(path.join(WEB, 'index.html'), 'utf8');
['css/styles.css', 'monetization-config.js', 'privacy.html', 'js/config.js', 'js/storage.js', 'js/engine.js', 'js/audio.js', 'js/art-common.js', 'js/art-props.js', 'js/art-character.js', 'js/game.js'].forEach(function (asset) {
  ok(html.indexOf(asset) >= 0, 'index.html references ' + asset);
  ok(fs.existsSync(path.join(WEB, asset)), asset + ' exists');
});
ok(!/(?:src|href)\s*=\s*["']https?:/i.test(html), 'index.html has no external network asset references');
const css = fs.readFileSync(path.join(WEB, 'css/styles.css'), 'utf8');
ok(!/url\(\s*['"]?https?:/i.test(css), 'styles.css has no remote urls');
const game = fs.readFileSync(path.join(WEB, 'js/game.js'), 'utf8');
const engineSrc = fs.readFileSync(path.join(WEB, 'js/engine.js'), 'utf8');
ok(!/TODO|FIXME|placeholder/i.test(game), 'game.js has no TODO/placeholder leftovers');
['gameScreen', 'titleScreen', 'levelSelect', 'pauseScreen', 'resultScreen', 'gameCanvas', 'heroCanvas', 'resultActions', 'globalToast', 'coinChip', 'btnShop', 'shopScreen', 'accountScreen', 'legalScreen', 'consentBanner', 'boostScreen', 'btnOutfits', 'outfitsScreen', 'outfitList', 'trailList', 'btnReels', 'editionBadge', 'statPoints'].forEach(function (id) {
  ok(html.indexOf('id="' + id + '"') >= 0, 'index.html has #' + id);
});
ok(html.indexOf('AMIT EDITION') >= 0, 'index.html carries the AMIT EDITION branding');
ok(html.indexOf('1–40') >= 0, 'index.html level select advertises 1–40');
ok(html.indexOf('0 / 120') >= 0, 'index.html star total defaults to 0 / 120');
ok(!/id === 18|id < 18|<= 18|clamp\([^)]*18\)|cleared \+ '\/18'|\/54/.test(game), 'game.js has no hardcoded 18-level / 54-star caps');
ok(/Store\.LEVEL_COUNT/.test(game) && /Store\.TOTAL_STARS/.test(game), 'game.js reads dynamic level count and star total from Store');
ok(!/checkForUpdate|UPDATE_API|RELEASE_PAGE|updateBanner/.test(game), 'game.js has no in-app APK updater');
ok(!/update-banner/.test(css), 'no update banner styles remain');
ok(/AUTO_BURST/.test(engineSrc) && /autoStopAt/.test(engineSrc) && /fireStop/.test(engineSrc), 'release-to-fire uses finite automatic bursts');
ok(!/\b18\b/.test(fs.readFileSync(path.join(WEB, 'js/storage.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')), 'storage.js has no hardcoded 18 cap');
const artChar = fs.readFileSync(path.join(WEB, 'js/art-character.js'), 'utf8');
['mustache', 'soulPatch', 'rudrakshaNecklace', 'pixelSunglasses', 'sneaker', 'foreheadSweat', 'golden', 'astronaut'].forEach(function (tok) {
  ok(artChar.indexOf(tok) >= 0, 'art-character.js includes ' + tok);
});
['head-idle.png', 'head-aim.png', 'head-win.png', 'head-spill.png'].forEach(function (f) {
  ok(fs.existsSync(path.join(WEB, 'assets/character', f)), 'expression head sprite exists: ' + f);
  ok(artChar.indexOf(f) >= 0, 'art-character.js references ' + f);
});
ok(/A\.headSprites = \{\}/.test(artChar) && /function headSpriteFor\(state\)/.test(artChar) && /function drawHeadSprite\(ctx, img\)/.test(artChar), 'head sprites have a vector fallback path');
['AMIT SNIPER!', 'ARRE BHAI BHAI!', 'MICHAEL PEE JORDAN!'].forEach(function (line) {
  ok(artChar.indexOf(line) >= 0, 'art-character.js win callout: ' + line);
});
const artProps = fs.readFileSync(path.join(WEB, 'js/art-props.js'), 'utf8');
ok(/neon/.test(artProps) && /fire/.test(artProps), 'art-props.js supports neon + fire stream trails');
ok(/reels-mode/.test(css) && /cosmetic-card/.test(css) && /shop-card/.test(css) && /consent-banner/.test(css), 'styles.css has reels mode, outfit/shop cards and consent banner');
ok(/\.consent-banner \{[\s\S]*?position: fixed;[\s\S]*?left: 0; right: 0; bottom: 0;[\s\S]*?padding: 5px 14px calc\(5px \+ var\(--sab\)\)/.test(css), 'consent banner is a slim full-width bar docked at the bottom safe area');
ok(/has-consent/.test(css) && /has-consent/.test(fs.readFileSync(path.join(WEB, 'js/game.js'), 'utf8')), 'consent bar state lifts the hint pill while visible');
const artCommon = fs.readFileSync(path.join(WEB, 'js/art-common.js'), 'utf8');
/* 8. full-screen edge-to-edge layout, drag-release firing, short aim arrow, update banner copy */
ok(!/id="fireBtn"/.test(html) && !/\.fire-btn\b/.test(css) && !/HOLD FIRE/.test(html) && !/el\.fireBtn/.test(game), 'legacy HOLD FIRE button fully removed');
ok(/\.game-screen\s*\{[^}]*width:\s*100vw[^}]*height:\s*100vh/s.test(css) && /\.game-screen\s*\{[^}]*inset:\s*0/s.test(css), 'game screen fills 100vw x 100vh');
ok(/\.stage-wrap\s*\{[^}]*width:\s*100vw[^}]*height:\s*100vh/s.test(css) && /\.stage-wrap\s*\{[^}]*inset:\s*0/s.test(css), 'stage-wrap fills viewport');
ok(/\.stage\s*\{[^}]*border:\s*0/s.test(css) && /#gameCanvas\s*\{[^}]*width:\s*100vw[^}]*height:\s*100vh/s.test(css), 'canvas stage has no borders and fills viewport');
ok(/env\(safe-area-inset-top/.test(css) && /calc\(8px \+ var\(--sat\)\)/.test(css) && /calc\(14px \+ var\(--sab\)\)/.test(css), 'HUD uses safe-area insets');
ok(/function fitCanvas\(\)[\s\S]*?Math\.min\(cw \/ W\.W, ch \/ W\.H\)[\s\S]*?state\.canvasSize = \{[\s\S]*?scale: scale[\s\S]*?ox: ox[\s\S]*?oy: oy/.test(game), 'fitCanvas computes uniform contain scale with extended offsets');
ok(/function renderGame\(\)[\s\S]*?setTransform\(scale \* dpr, 0, 0, scale \* dpr, ox \* dpr, oy \* dpr\)/.test(game), 'renderGame maps canvas with uniform scale and offset');
const upMatch = game.match(/function onCanvasUp\(e\) \{[\s\S]*?\n  \}/);
ok(!!upMatch && /startFiring\('auto'\)/.test(upMatch[0]) && /e\.type === 'pointerup'/.test(upMatch[0]), 'onCanvasUp auto-fires on pointer release');
ok(!/Hold FIRE|hoot FIRE/.test(game) && !/Hold FIRE|hoot FIRE/.test(html), 'no stale hold-FIRE copy remains');
ok(/Drag to Aim • Release to Fire/.test(game) && /id="hintPill">Drag to Aim • Release to Fire</.test(html), 'drag-release hint copy present');
ok(/Only the first ~25% of the launch arc/.test(artProps) && /dotCount = opts.laser \? 8 : 6/.test(artProps) && /#ff6b3d/.test(artProps) && !/outcome reticle/.test(artProps), 'short orange aim arrow replaces the full trajectory (8 dots with Laser Sight)');
ok(/AIM HIGH!/.test(artCommon) && /soap dispenser/.test(artCommon) && /curtain/i.test(artCommon) && /towel/i.test(artCommon), 'cartoon bathroom dressing: poster, soap, curtains, towel');
ok(/A\.getBackdrop = function \(themeName, ext\)/.test(artCommon) && /function drawBackdrop\(ctx, T, theme, bounds\)/.test(artCommon), 'backdrop renders beyond the 1600x900 arena');
ok(/A\.drawVignette = function \(ctx, themeName, ext\)/.test(artProps), 'vignette accepts extended bounds');
ok(html.indexOf('id="levelPager"') >= 0 && /LEVELS_PER_PAGE/.test(game), 'level select is paginated and scales to any level count');
ok(/\.level-card\.is-offpage\s*\{\s*display:\s*none/.test(css), 'off-page level cards hidden');

/* 9. publish-ready compliance: config slots, legal pages, store manifest */
(function () {
  const monoRaw = fs.readFileSync(path.join(WEB, 'monetization-config.js'), 'utf8');
  ['adsEnabled', 'adsensePublisherId', 'admobRewardedUnitId', 'upiId', 'firebaseEnabled', 'firebaseConfig'].forEach(function (tok) {
    ok(monoRaw.indexOf(tok) >= 0, 'monetization-config.js has ' + tok);
  });
  ok(/adsEnabled:\s*true/.test(monoRaw) && /firebaseEnabled:\s*false/.test(monoRaw), 'ads enabled, firebase still unconfigured');
  ok(/admob:\s*admob/.test(monoRaw) && /adsense:\s*adsense/.test(monoRaw), 'monetization config exposes admob + adsense groups');
  ['ca-app-pub-8854269216923512~5531174916', 'ca-app-pub-8854269216923512/2086753929', 'ca-app-pub-8854269216923512/8307538184', 'ca-pub-8854269216923512'].forEach(function (id) {
    ok(monoRaw.indexOf(id) >= 0, 'monetization-config.js has real ad id ' + id);
  });
  ok(/enabled:\s*true/.test(monoRaw) && /testMode:\s*false/.test(monoRaw), 'AdMob is enabled in production (not test) mode');
  const appAds = fs.readFileSync(path.join(WEB, 'app-ads.txt'), 'utf8').trim();
  eq(appAds, 'google.com, pub-8854269216923512, DIRECT, f08c47fec0942fa0', 'app-ads.txt has the AdMob verification line');
  const manifestAds = fs.readFileSync(path.join(ROOT, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  ok(manifestAds.indexOf('com.google.android.gms.ads.APPLICATION_ID') < 0 && manifestAds.indexOf('ca-app-pub-8854269216923512~5531174916') < 0, 'diagnostic manifest has no AdMob APPLICATION_ID');
  ok(manifestAds.indexOf('DELAY_APP_MEASUREMENT_INIT') < 0, 'diagnostic manifest has no ads measurement init');
  const mainActivity = fs.readFileSync(path.join(ROOT, 'android/app/src/main/java/com/urinightpro/game/MainActivity.java'), 'utf8');
  ok(mainActivity.indexOf('AndroidAdsBridge') < 0 && mainActivity.indexOf('MobileAds') < 0 && mainActivity.indexOf('installAdCrashGuard') < 0, 'MainActivity is the v1.3 shell with no ads bridge or SDK calls');
  ok(/doc\.addEventListener\('pointerdown', arm, true\)/.test(game) && /\}, 3000\);/.test(game), 'AdMob initializes 3s after the first user interaction');
  ok(/A\.headFit = \{ w: (\d+), bottom: (\d+) \}/.test(artChar), 'head sprite fit is configurable');
  const fit = artChar.match(/A\.headFit = \{ w: (\d+), bottom: (\d+) \}/);
  if (fit) {
    const fw = parseInt(fit[1], 10), fb = parseInt(fit[2], 10);
    ok(fw >= 110 && fw <= 150, 'head width is in the natural range (' + fw + ')');
    eq(fb, 445, 'head bust is tucked into the collar line');
  }
  ok(/A\.rr\(ctx, 191, neckTop, 42, 466 - neckTop, 12\)/.test(artChar), 'neck is extended up to the head sprite and ends at y=466');
  ok(/function drawSaris/.test(artChar) && /SARIS SNIPER!/.test(artChar), 'Saris character art exists with the SARIS SNIPER! celebration');
  const sarisStart = artChar.indexOf('function drawSaris');
  const sarisSrc = artChar.slice(sarisStart, artChar.indexOf('A.drawCharacter = function', sarisStart));
  ok(sarisSrc.indexOf('sarisNeck(ctx)') < sarisSrc.indexOf('sarisHoodie(ctx') && sarisSrc.indexOf('sarisHoodie(ctx') < sarisSrc.indexOf('sarisHead(ctx'), 'Saris draws neck, hoodie collar, then head last (no clipping)');
  function pngSize(file) { const b = fs.readFileSync(file); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }
  [['head-idle.png', 606, 568], ['head-aim.png', 612, 511], ['head-win.png', 607, 545], ['head-spill.png', 662, 618]].forEach(function (row) {
    const sz = pngSize(path.join(WEB, 'assets/character', row[0]));
    ok(sz.w === row[1] && sz.h === row[2], row[0] + ' is the full untrimmed head (' + sz.w + 'x' + sz.h + ')');
  });
  ok(/ctx\.drawImage\(img, 0, 0, img\.width, img\.height,/.test(artChar), 'head sprite drawImage uses the full PNG source (no cropping)');
  ok(artChar.indexOf('drawHeadSprite(ctx, headImg)') > artChar.indexOf('/* ---------- front arm ---------- */'), 'head sprite is drawn on top of the body');
  ok(artChar.indexOf('Collar lapels back on top') > artChar.indexOf('drawHeadSprite(ctx, headImg)'), 'collar lapels are redrawn over the head PNG cut edge');
  ok(/android\.permission\.INTERNET/.test(manifestAds) && !/android\.permission\.ACCESS_NETWORK_STATE/.test(manifestAds) && !/com\.google\.android\.gms\.permission\.AD_ID/.test(manifestAds), 'manifest keeps INTERNET and has no ads permissions');
  const proguard = fs.readFileSync(path.join(ROOT, 'android/app/proguard-rules.pro'), 'utf8');
  ok(!/com\.google\.android\.gms\.ads|AndroidAdsBridge|com\.getcapacitor\.community\.admob/.test(proguard), 'diagnostic ProGuard has no ads keeps');
  ok((html.match(/\?v=1\.3\.15/g) || []).length >= 10, 'index.html cache-busts scripts and CSS with ?v=1.3.15');
  ok(/head-idle\.png\?v=1\.3\.15/.test(artChar) && /head-spill\.png\?v=1\.3\.15/.test(artChar), 'head PNG URLs are cache-busted with ?v=1.3.15');
  ok(/function initAdMobNow/.test(game), 'AdMob initialization runs through the guarded bridge');
  ok(html.indexOf('monetization-config.js') >= 0 && html.indexOf('monetization-config.js') < html.indexOf('js/config.js'), 'monetization config loads before the game');
  const privacy = fs.readFileSync(path.join(WEB, 'privacy.html'), 'utf8');
  ok(privacy.indexOf('Akash Tyagi') >= 0 && privacy.indexOf('akashtyagioffice@gmail.com') >= 0, 'privacy.html has developer details');
  ok(/localStorage/.test(privacy) && /AdSense|AdMob/.test(privacy) && /13\+/.test(privacy), 'privacy.html covers storage, ads and 13+ rating');
  const store = fs.readFileSync(path.join(WEB, 'js/storage.js'), 'utf8');
  ['coins', 'shop', 'gifts', 'currentLevel', 'privacyAccepted', 'exportSave', 'importSave'].forEach(function (tok) {
    ok(store.indexOf(tok) >= 0, 'storage.js persists ' + tok);
  });
  const vars = fs.readFileSync(path.join(ROOT, 'android/variables.gradle'), 'utf8');
  ok(/targetSdkVersion\s*=\s*36/.test(vars), 'Android targetSdkVersion is 36');
  const manifest = fs.readFileSync(path.join(ROOT, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
  ok(manifest.indexOf('REQUEST_INSTALL_PACKAGES') < 0, 'manifest does not request REQUEST_INSTALL_PACKAGES');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  eq(pkg.version, '1.3.15', 'package.json version is 1.3.15');
  ok(!pkg.dependencies || !pkg.dependencies['@capacitor-community/admob'], 'Next-Gen AdMob Capacitor plugin is removed');
  ok(!/play-services-ads/.test(fs.readFileSync(path.join(ROOT, 'android/app/build.gradle'), 'utf8')), 'diagnostic build packages no ads SDK');
  ok(!/capacitor-community-admob/.test(fs.readFileSync(path.join(ROOT, 'android/capacitor.settings.gradle'), 'utf8')), 'AdMob plugin is gone from Gradle settings');
  ok(!fs.existsSync(path.join(ROOT, 'android/app/src/main/java/com/urinightpro/game/AndroidAdsBridge.java')), 'AndroidAdsBridge.java is not part of the diagnostic build');
  ok(mainActivity.indexOf('addJavascriptInterface') < 0, 'MainActivity registers no JavaScript ads interface');
  const gradle = fs.readFileSync(path.join(ROOT, 'android/app/build.gradle'), 'utf8');
  ok(/versionCode 18/.test(gradle) && /versionName "1.3.15"/.test(gradle), 'Android versionCode 18 / versionName 1.3.12');
  ok(/minifyEnabled false/.test(gradle), 'release build has R8/minify disabled for the diagnostic');
  ok(/targetSdkVersion rootProject.ext.targetSdkVersion/.test(gradle), 'Android app applies targetSdkVersion from variables.gradle');
})();

console.log('Checks: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
