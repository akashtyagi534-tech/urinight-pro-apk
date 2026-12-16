/* Targeted balance probes: node tools/probe.js */
const path = require('path');
globalThis.UP = {};
require(path.join(__dirname, '../www/js/config.js'));
const { Engine } = require(path.join(__dirname, '../www/js/engine.js'));
const UP = globalThis.UP;

function sim(level, angle, power, mode, opts = {}) {
  const eng = new Engine(level, { startAngle: angle, startPower: power, seed: opts.seed });
  const maxT = opts.maxTime || 22;
  const startDelay = opts.startDelay || 0;
  let started = false, stopped = false, peakBounces = 0;
  for (let i = 0; i < maxT * 60; i++) {
    const t = i / 60;
    if (mode === 'auto') {
      if (!started && t >= startDelay) { eng.startFiring('auto'); started = true; }
    } else if (mode === 'smartlid') {
      if (eng.phase === 'aiming' && eng.lidTargetOpen && eng.lidRatio >= 0.999) eng.startFiring('manual');
      else if (eng.phase === 'firing' && eng.fireMode === 'manual' && !eng.lidTargetOpen) eng.stopFiring();
    } else if (mode === 'smartlid2') {
      if (eng.phase === 'aiming' && eng.lidTargetOpen && eng.lidRatio >= 0.97) eng.startFiring('manual');
      else if (eng.phase === 'firing' && eng.fireMode === 'manual' && eng.lidRatio < 0.9) eng.stopFiring();
    }
    eng.step(1 / 60);
    for (const d of eng.droplets) if (d.bounces > peakBounces) peakBounces = d.bounces;
    eng.drainEvents();
    if (eng.phase === 'won' || eng.phase === 'lost') break;
  }
  return { phase: eng.phase, reason: eng.loseReason, fill: eng.fill, spill: eng.spill, bladder: eng.bladder, time: eng.time, bounces: peakBounces };
}

function search(id, mode, steps = { a: 1.5, p: 0.04 }) {
  const level = UP.getLevel(id);
  const wins = [];
  for (let power = 0.42; power <= 1.001; power += steps.p) {
    for (let angle = 15; angle <= 85.001; angle += steps.a) {
      const r = sim(level, angle, power, mode);
      if (r.phase === 'won') wins.push(Object.assign({ angle, power }, r));
    }
  }
  wins.sort((a, b) => a.spill - b.spill || b.bladder - a.bladder);
  console.log(`L${id} ${level.name} [${mode}]: ${wins.length} wins` + (wins.length ? ` | best a=${wins[0].angle} p=${wins[0].power.toFixed(2)} spill=${wins[0].spill.toFixed(1)}/${level.spillLimit} bladder=${wins[0].bladder.toFixed(1)} t=${wins[0].time.toFixed(1)} bounces=${wins[0].bounces}; 3star=${wins.filter(w => w.spill <= level.spillLimit * level.star3).length}` : ''));
  return wins;
}

const args = process.argv.slice(2);
if (args.length) {
  const mode = args[0] || 'smartlid';
  const ids = args.slice(1).length ? args.slice(1).map(Number) : UP.LEVELS.map(l => l.id);
  for (const id of ids) search(id, mode);
} else {
  for (const id of [4, 6, 8, 9, 17, 18]) search(id, 'smartlid');
}
module.exports = { sim, search };
