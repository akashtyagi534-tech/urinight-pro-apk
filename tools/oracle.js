/* Skilled-player oracle: predicts trajectory each burst, holds FIRE inside open-lid windows.
   node tools/oracle.js [leadOffset] [ids...] */
const path = require('path');
globalThis.UP = {};
require(path.join(__dirname, '../www/js/config.js'));
const { Engine } = require(path.join(__dirname, '../www/js/engine.js'));
const UP = globalThis.UP;

function predict(eng, angle, power, maxT) {
  const env = eng._buildEnv();
  const ang = -angle * Math.PI / 180;
  const pressure = Math.max(0, Math.min(1, power * eng.pressureFactor()));
  const speed = 430 + (990 - 430) * pressure;
  const p = {
    x: UP.WORLD.ORIGIN_X, y: UP.WORLD.ORIGIN_Y, prevX: UP.WORLD.ORIGIN_X, prevY: UP.WORLD.ORIGIN_Y,
    vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, r: 5, value: 0, age: 0, bounces: 0, bounceCd: 0, lastBounce: -1
  };
  const dt = 1 / 60;
  const steps = Math.ceil((maxT || 4) / dt);
  for (let i = 0; i < steps; i++) {
    const out = eng._stepDrop(p, dt, env, true, i * dt);
    if (out) return { outcome: out, t: (i + 1) * dt, x: p.x, y: p.y, bounces: p.bounces };
    if (p.bounces > 6) return { outcome: 'maxBounce', t: (i + 1) * dt, x: p.x, y: p.y, bounces: p.bounces };
    if (p.y > 950 || p.x > 1720 || p.x < -70) return { outcome: 'gone', t: (i + 1) * dt, x: p.x, y: p.y, bounces: p.bounces };
  }
  return { outcome: 'time', t: maxT || 4, x: p.x, y: p.y, bounces: p.bounces };
}

/* find the most robust bowl shot: for each power, collect angles that land; pick middle angle of widest run, prefer high pressure */
function findShot(eng, opts) {
  const minP = opts.minPower != null ? opts.minPower : 0.3;
  let best = null;
  for (let power = 1.0; power >= minP - 1e-6; power -= 0.05) {
    let runStart = null, prevA = null, runs = [];
    for (let angle = 8; angle <= 86.001; angle += 1) {
      const r = predict(eng, angle, power, 4.2);
      if (r.outcome === 'bowl') {
        if (runStart == null) runStart = angle;
        prevA = angle;
      } else if (runStart != null) { runs.push([runStart, prevA]); runStart = null; }
    }
    if (runStart != null) runs.push([runStart, prevA]);
    if (!runs.length) continue;
    runs.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
    const run = runs[0], width = run[1] - run[0];
    const angle = (run[0] + run[1]) / 2;
    const score = Math.min(width, 14) + power * 4 - opts.distPenalty(eng, angle, power);
    if (!best || score > best.score) best = { angle, power, width, score, flight: predict(eng, angle, power, 4.2).t };
    if (width >= 12 && power >= 0.8) break;
  }
  return best;
}

function simulateOracle(level, opts) {
  opts = opts || {};
  const eng = new Engine(level, { seed: opts.seed });
  const leadOffset = opts.leadOffset != null ? opts.leadOffset : 0.15;
  const startDelay = opts.startDelay || 0;
  const maxT = opts.maxTime || 24;
  let shot = null, firingFlight = 0, bestAngle = null, log = [];
  for (let i = 0; i < maxT * 60; i++) {
    const t = i / 60;
    const timed = level.lid && level.lid.mode === 'timed';
    const lidOpen = !timed || (eng.lidTargetOpen && eng.lidRatio >= 0.999);
    if (t >= startDelay) {
      if (eng.phase === 'aiming') {
        if (lidOpen && (!timed || eng.lidCountdown > 0.9)) {
          if (!shot || !timed || opts.recompute !== false) shot = findShot(eng, { minPower: opts.minPower || 0.35, distPenalty: (e, a, p) => Math.abs(p - 0.8) * 0.4 + Math.abs(a - 45) * 0.006 });
          if (shot) {
            eng.setAim(shot.angle, shot.power);
            firingFlight = predict(eng, shot.angle, shot.power, 4.2).t;
            eng.startFiring('manual');
            log.push({ t: +t.toFixed(2), start: true, a: +shot.angle.toFixed(1), p: +shot.power.toFixed(2), flight: +firingFlight.toFixed(2), bladder: +eng.bladder.toFixed(1) });
          }
        }
      } else if (eng.phase === 'firing') {
        // steer mid-flight using live bladder (power is locked)
        const tr = predict(eng, eng.aimAngle, shot.power, 4.2);
        if (tr.outcome !== 'bowl') {
          let found = null;
          for (let da = 0; da <= 24 && !found; da += 1) {
            for (const s of [-da, da]) {
              const a = eng.aimAngle + s;
              if (a < 6 || a > 86) continue;
              if (predict(eng, a, shot.power, 4.2).outcome === 'bowl') { found = a; break; }
            }
          }
          if (found != null) eng.setAngle(found);
          else if ((timed || opts.stopOnLost) && eng.stopFiring()) { log.push({ t: +t.toFixed(2), stop: 'lost-lock', bladder: +eng.bladder.toFixed(1), spill: +eng.spill.toFixed(1) }); shot = null; }
        }
        const need = firingFlight + leadOffset;
        if (timed && eng.phase === 'firing' && (!eng.lidTargetOpen || eng.lidCountdown <= need)) {
          eng.stopFiring();
          log.push({ t: +t.toFixed(2), stop: 'lid', bladder: +eng.bladder.toFixed(1), spill: +eng.spill.toFixed(1) });
          shot = null;
        }
      }
    }
    eng.step(1 / 60);
    eng.drainEvents();
    if (eng.phase === 'won' || eng.phase === 'lost') break;
  }
  return { phase: eng.phase, reason: eng.loseReason, fill: +eng.fill.toFixed(1), spill: +eng.spill.toFixed(1), bladder: +eng.bladder.toFixed(1), time: +eng.time.toFixed(2), log };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const leadOffset = args.length ? Number(args[0]) : 0.15;
  const ids = args.length > 1 ? args.slice(1).map(Number) : UP.LEVELS.map(l => l.id);
  for (const id of ids) {
    const lvl = UP.getLevel(id);
    const r = simulateOracle(lvl, { leadOffset });
    const tag = r.phase === 'won' ? 'WIN ' : 'FAIL(' + r.reason + ')';
    console.log(`L${id} ${lvl.name}: ${tag} fill=${r.fill} spill=${r.spill}/${lvl.spillLimit} bladder=${r.bladder} t=${r.time} shots=${r.log.filter(x => x.start).length}` + (r.phase !== 'won' || r.fill < 100 ? ' log=' + JSON.stringify(r.log.slice(-4)) : ''));
  }
}
module.exports = { predict, findShot, simulateOracle };
