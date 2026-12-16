/* Headless level solver / balance checker: node tools/solve.js [levelId] */
const path = require('path');
globalThis.UP = {};
require(path.join(__dirname, '../www/js/config.js'));
const { Engine } = require(path.join(__dirname, '../www/js/engine.js'));
const UP = globalThis.UP;

function simulate(level, angle, power, opts = {}) {
  const eng = new Engine(level, { startAngle: angle, startPower: power, seed: opts.seed });
  const maxT = opts.maxTime || 14;
  let wonAt = null, peakBounces = 0;
  for (let i = 0; i < maxT * 60; i++) {
    if (eng.phase === 'aiming' && eng.bladder > 0.001) eng.startFiring('auto');
    eng.step(1 / 60);
    for (const d of eng.droplets) if (d.bounces > peakBounces) peakBounces = d.bounces;
    eng.drainEvents();
    if (eng.phase === 'won' || eng.phase === 'lost') break;
  }
  return {
    phase: eng.phase, reason: eng.loseReason, fill: eng.fill, spill: eng.spill,
    bladder: eng.bladder, time: eng.time, bounces: peakBounces
  };
}

function solveLevel(level, opts = {}) {
  const angleStep = opts.angleStep || 2, powerStep = opts.powerStep || 0.05;
  const wins = [];
  for (let power = 0.40; power <= 1.001; power += powerStep) {
    for (let angle = 10; angle <= 86.001; angle += angleStep) {
      const r = simulate(level, angle, power, opts);
      if (r.phase === 'won') wins.push(Object.assign({ angle, power }, r));
    }
  }
  wins.sort((a, b) => a.spill - b.spill || b.bladder - a.bladder);
  return wins;
}

if (require.main === module) {
  const arg = process.argv[2];
  const ids = arg ? [Number(arg)] : UP.LEVELS.map(l => l.id);
  for (const id of ids) {
    const level = UP.getLevel(id);
    const wins = solveLevel(level);
    const t0 = Date.now();
    if (!wins.length) {
      // show best near-miss using max fill
      let best = { fill: 0 };
      for (let p = 0.5; p <= 1; p += 0.05) for (let a = 15; a <= 85; a += 2.5) {
        const r = simulate(level, a, p); if (r.fill > best.fill) best = Object.assign({ angle: a, power: p }, r);
      }
      console.log(`L${id} ${level.name}: NO WIN. best near-miss fill=${best.fill.toFixed(1)} spill=${best.spill.toFixed(1)} bladder=${best.bladder.toFixed(1)} a=${best.angle} p=${best.power.toFixed(2)} ${best.phase}/${best.reason}`);
    } else {
      const w = wins[0];
      const three = wins.filter(x => x.spill <= level.spillLimit * (level.star3 != null ? level.star3 : 0.25));
      console.log(`L${id} ${level.name}: ${wins.length} wins. Best spill=${w.spill.toFixed(1)}/${level.spillLimit} bladder=${w.bladder.toFixed(1)} angle=${w.angle} power=${w.power.toFixed(2)} time=${w.time.toFixed(2)} bounces=${w.bounces} | 3star wins=${three.length}${three.length ? ' (e.g. a=' + three[three.length - 1].angle + ' p=' + three[three.length - 1].power.toFixed(2) + ' spill=' + three[three.length - 1].spill.toFixed(1) + ')' : ''}`);
    }
  }
}
module.exports = { simulate, solveLevel };
