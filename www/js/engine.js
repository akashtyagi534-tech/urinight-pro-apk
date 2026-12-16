/* Urinight Pro — deterministic fluid-stream simulation (browser + Node) */
(function (root) {
  'use strict';
  const UP = (root.UP = root.UP || {});
  const W = UP.WORLD;
  const TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashSeed(v) {
    if (typeof v === 'number') return (v * 2654435761 + 0x9e3779b9) >>> 0;
    const s = String(v); let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  class Engine {
    constructor(level, opts) {
      this.level = level;
      this.opts = opts || {};
      this.rng = mulberry32(this.opts.seed != null ? this.opts.seed : hashSeed(level.id));
      this.reset();
    }

    reset() {
      this.time = 0;
      this.phase = 'aiming'; // aiming | firing | finishing | won | lost
      this.fireMode = null; // 'auto' | 'manual'
      this.aimAngle = this.opts.startAngle != null ? this.opts.startAngle : (this.level.startAngle || W.DEFAULT_ANGLE);
      this.aimPower = this.opts.startPower != null ? this.opts.startPower : (this.level.startPower || W.DEFAULT_POWER);
      this.maxBladder = (this.level.bladderMax || W.BLADDER_MAX) * (this.opts.bladderMult || 1);
      this.bladder = this.maxBladder;
      this.fill = 0;
      this.spill = 0;
      this.droplets = [];
      this.events = [];
      this.emitAcc = 0;
      this.shotsFired = 0;
      this.dropCount = 0;
      this.stateTime = 0; // time since win/lose/phase change
      this.loseReason = null;
      this.winTime = null;
      this.perfect = false;
      this._lastPhase = 'aiming';

      const lid = this.level.lid || { mode: 'open' };
      let lidPhase = lid.phase || 0;
      if (lid.mode === 'timed') {
        const period = lid.period || 4.5, openTime = lid.openTime || 2.6;
        const cyc = ((lidPhase % period) + period) % period;
        if (!lid.startOpen && cyc < openTime + 0.25) lidPhase += (openTime + 0.25 - cyc);
        if (lid.startOpen && cyc >= openTime) lidPhase -= (cyc - 0.1);
      }
      this._lidPhase = lidPhase;
      this.lidRatio = lid.mode === 'timed' ? (lid.startOpen ? 1 : 0) : 1;
      this.lidCountdown = 0;
      this.lidTargetOpen = this.lidRatio > 0.5;

      // output snapshot for renderer
      this.toilet = this._computeToilet();
      this.wind = this.windAt(0);
      this.fanStates = this._computeFans();
      this.wheelRot = 0;
    }

    /* ---------- environment ---------- */
    _windComponent(w, t) {
      if (!w) return 0;
      if (!w.amp) return w.base || 0;
      const p = w.phase || 0, sp = w.speed || 1;
      return (w.base || 0) + w.amp * (Math.sin(t * sp + p) + 0.3 * Math.sin(t * sp * 1.87 + p * 1.7 + 0.6));
    }

    /* Total crosswind: primary wind + optional secondary crosswind ("wind2"). */
    windAt(t) {
      return this._windComponent(this.level.wind, t) + this._windComponent(this.level.wind2, t);
    }

    windMps(t) { return this.windAt(t == null ? this.time : t) / 30; }

    pressureFactor() {
      const max = this.maxBladder || this.level.bladderMax || W.BLADDER_MAX;
      return W.PRESSURE_FLOOR + (W.PRESSURE_FULL - W.PRESSURE_FLOOR) * clamp(this.bladder / max, 0, 1);
    }

    effectivePressure() { return clamp(this.aimPower * this.pressureFactor(), 0, 1); }

    launchSpeed() { return lerp(W.SPEED_MIN, W.SPEED_MAX, this.effectivePressure()); }

    _computeToilet() {
      const lvl = this.level;
      const wheels = !!lvl.move;
      const lift = wheels ? W.WHEEL_LIFT : 0;
      const baseY = W.FLOOR_Y - (lvl.elevation || 0) - lift;
      let off = 0;
      if (lvl.move) off = Math.sin(this.time * lvl.move.speed + lvl.move.phase) * lvl.move.amp;
      const x = lvl.toiletX + off;
      const mouthY = baseY + W.MOUTH_DY;
      const openingHalf = lvl.proBowl ? W.PRO_OPENING : W.NORMAL_OPENING;
      const lidLen = openingHalf * 2 + 20;
      const hingeX = x + openingHalf + 16;
      const hingeY = mouthY + 2;
      const angle = (lvl.lid && lvl.lid.mode === 'timed') ? this.lidRatio * W.LID_OPEN_ANGLE : W.LID_OPEN_ANGLE;
      const lidEndX = hingeX - Math.cos(angle) * lidLen;
      const lidEndY = hingeY - Math.sin(angle) * lidLen;
      return {
        x: x, baseY: baseY, mouthY: mouthY, openingHalf: openingHalf,
        entryY: mouthY + 2, hingeX: hingeX, hingeY: hingeY,
        lidLen: lidLen, lidAngle: angle, lidRatio: this.lidRatio,
        lidEndX: lidEndX, lidEndY: lidEndY,
        wheels: wheels, offset: off, proBowl: !!lvl.proBowl,
        bowlCx: x, bowlCy: mouthY + W.BOWL_CENTER_DY
      };
    }

    _computeFans() {
      const list = [];
      const fans = this.level.fans || [];
      for (let i = 0; i < fans.length; i++) {
        const f = fans[i];
        const angle = f.baseAngle + Math.sin(this.time * f.oscSpeed + (f.phase || 0)) * f.oscAmp;
        list.push({
          id: f.id || ('fan' + i), type: f.type || 'pedestal', x: f.x, y: f.y,
          angle: angle, dx: Math.cos(angle), dy: Math.sin(angle),
          strength: f.strength, range: f.range || 700, halfAngle: f.halfAngle || 0.45,
          cosHalf: Math.cos(f.halfAngle || 0.45), poleToFloor: !!f.poleToFloor,
          source: f
        });
      }
      return list;
    }

    _groundYAt(x) {
      const p = this.level.platform;
      if (p && x >= p.x && x <= p.x + p.w) return W.FLOOR_Y - p.h;
      return W.FLOOR_Y;
    }

    /* ---------- aiming / firing ---------- */
    setAim(angleDeg, power) {
      if (this.phase !== 'aiming') return;
      if (angleDeg != null) this.aimAngle = clamp(angleDeg, W.MIN_ANGLE, W.MAX_ANGLE);
      if (power != null) this.aimPower = clamp(power, 0.12, 1);
    }

    setAngle(angleDeg) {
      if (this.phase !== 'aiming' && this.phase !== 'firing') return;
      this.aimAngle = clamp(angleDeg, W.MIN_ANGLE, W.MAX_ANGLE);
    }

    nudgeAngle(delta) {
      this.setAngle(this.aimAngle + delta);
    }

    startFiring(mode) {
      if (this.phase !== 'aiming') return false;
      if (this.bladder <= 0.001) return false;
      this.phase = 'firing';
      this.fireMode = mode || 'auto';
      this.autoStopAt = this.fireMode === 'auto' ? this.time + (W.AUTO_BURST || 1.1) : Infinity;
      this.shotsFired++;
      this.events.push({ type: 'fireStart', mode: this.fireMode });
      return true;
    }

    stopFiring() {
      if (this.phase === 'firing' && this.fireMode === 'manual') {
        this.fireMode = null;
        this.phase = 'aiming';
        this.events.push({ type: 'fireStop' });
        return true;
      }
      return false;
    }

    /* ---------- simulation ---------- */
    _spawnDrop() {
      const angle = -this.aimAngle * Math.PI / 180 + (this.rng() - 0.5) * 0.015;
      const speed = this.launchSpeed() * (1 + (this.rng() - 0.5) * 0.024);
      const r = 3.4 + 2.2 * this.effectivePressure();
      const drop = {
        id: ++this.dropCount,
        x: W.ORIGIN_X + (this.rng() - 0.5) * 5,
        y: W.ORIGIN_Y + (this.rng() - 0.5) * 4,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        r: r,
        value: (this.level.drainRate || W.DRAIN_RATE) / W.EMIT_RATE,
        age: 0, bounces: 0, bounceCd: 0, bounced: false
      };
      drop.prevX = drop.x; drop.prevY = drop.y;
      this.droplets.push(drop);
    }

    _forces(x, y, env) {
      let ax = env.wind;
      let ay = 0;
      for (let i = 0; i < env.fans.length; i++) {
        const f = env.fans[i];
        const dx = x - f.x, dy = y - f.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 8 && dist < f.range) {
          const proj = (dx * f.dx + dy * f.dy) / dist;
          if (proj > f.cosHalf) {
            const fall = 0.62 + 0.38 * ((proj - f.cosHalf) / (1 - f.cosHalf));
            ax += f.dx * f.strength * fall;
            ay += f.dy * f.strength * fall;
          }
        }
      }
      return { ax: ax, ay: ay };
    }

    _buildEnv() {
      const t = this.toilet;
      const segs = [];
      for (let i = 0; i < (this.level.bouncers || []).length; i++) {
        const b = this.level.bouncers[i]; segs.push(b);
      }
      for (let i = 0; i < (this.level.mirrors || []).length; i++) {
        const m = this.level.mirrors[i]; segs.push(m);
      }
      return {
        wind: this.wind, fans: this.fanStates, segs: segs,
        basket: this.level.obstacles || [], toilet: t,
        gravity: this.level.gravity || W.GRAVITY
      };
    }

    _bounceSegment(p, seg, preview, tau) {
      const dx = seg.x2 - seg.x1, dy = seg.y2 - seg.y1;
      const len2 = dx * dx + dy * dy || 1;
      let t = ((p.x - seg.x1) * dx + (p.y - seg.y1) * dy) / len2;
      t = clamp(t, 0, 1);
      const cx = seg.x1 + dx * t, cy = seg.y1 + dy * t;
      let nx = p.x - cx, ny = p.y - cy;
      let dist = Math.hypot(nx, ny);
      const minD = (seg.thickness || 20) / 2 + p.r;
      if (dist >= minD) return false;
      if (dist < 0.0001) {
        const len = Math.sqrt(len2); nx = -dy / len; ny = dx / len; dist = 1;
        if (ny > 0) { nx = -nx; ny = -ny; }
      } else { nx /= dist; ny /= dist; }
      p.x = cx + nx * minD; p.y = cy + ny * minD;
      const vn = p.vx * nx + p.vy * ny;
      const cd = preview ? (tau - (p.lastBounce || -1) < 0.045) : (p.bounceCd > 0);
      if (vn < 0 && !cd) {
        const rest = seg.rest != null ? seg.rest : 0.9;
        const j = -(1 + rest) * vn;
        p.vx = (p.vx + j * nx) * 0.988;
        p.vy = (p.vy + j * ny) * 0.988;
        const sp = Math.hypot(p.vx, p.vy);
        if (sp > 1700) { p.vx *= 1700 / sp; p.vy *= 1700 / sp; }
        p.bounces++; p.bounced = true;
        if (preview) p.lastBounce = tau; else { p.bounceCd = 0.06; this.events.push({ type: 'bounce', kind: seg.kind, x: cx, y: cy, vx: p.vx, vy: p.vy, impact: -vn }); }
      }
      return true;
    }

    _bounceAABB(p, ax, ay, aw, ah, rest, preview, label) {
      if (p.x + p.r <= ax || p.x - p.r >= ax + aw || p.y + p.r <= ay || p.y - p.r >= ay + ah) return false;
      const ol = (p.x + p.r) - ax, or = (ax + aw) - (p.x - p.r);
      const ot = (p.y + p.r) - ay, ob = (ay + ah) - (p.y - p.r);
      const m = Math.min(ol, or, ot, ob);
      let nx = 0, ny = 0, cx = p.x, cy = p.y;
      if (m === ol) { nx = -1; cx = ax; p.x = ax - p.r; }
      else if (m === or) { nx = 1; cx = ax + aw; p.x = ax + aw + p.r; }
      else if (m === ot) { ny = -1; cy = ay; p.y = ay - p.r; }
      else { ny = 1; cy = ay + ah; p.y = ay + ah + p.r; }
      const vn = p.vx * nx + p.vy * ny;
      if (vn < 0 && (!preview && p.bounceCd <= 0 || preview)) {
        const j = -(1 + (rest != null ? rest : 0.45)) * vn;
        p.vx += j * nx; p.vy += j * ny;
        p.bounces++;
        if (preview) p.lastBounce = p.age; else { p.bounceCd = 0.06; this.events.push({ type: 'bounce', kind: label, x: cx, y: cy, vx: p.vx, vy: p.vy, impact: -vn }); }
      }
      return true;
    }

    /**
     * Integrate one droplet. Returns null (still flying) or outcome string.
     * In preview mode no state is mutated; the return is the end reason.
     */
    _stepDrop(p, dt, env, preview, tau) {
      p.prevX = p.x; p.prevY = p.y; p.age += dt;
      if (p.bounceCd > 0) p.bounceCd -= dt;
      const f = this._forces(p.x, p.y, env);
      p.vx += f.ax * dt;
      p.vy += (env.gravity + f.ay) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;

      const t = env.toilet;

      // bouncy signs / mats / mirrors / trays
      for (let i = 0; i < env.segs.length; i++) this._bounceSegment(p, env.segs[i], preview, tau);

      // laundry baskets
      for (let i = 0; i < env.basket.length; i++) {
        const b = env.basket[i];
        this._bounceAABB(p, b.x, b.y, b.w, b.h, b.rest != null ? b.rest : 0.5, preview, b.type || 'basket');
      }

      // tank
      const tx = t.x + W.TANK_OFFSET_X, ty = t.mouthY + W.TANK_TOP;
      this._bounceAABB(p, tx, ty, W.TANK_W, (t.mouthY + W.TANK_BOTTOM_DY) - ty, 0.42, preview, 'tank');

      // hinged lid capsule
      const lidSeg = { x1: t.hingeX, y1: t.hingeY, x2: t.lidEndX, y2: t.lidEndY, thickness: 26, rest: W.LID_CLOSED_REST, kind: 'lid' };
      this._bounceSegment(p, lidSeg, preview, tau);

      // rim / opening
      const entryY = t.entryY;
      if (p.vy > 0 && p.prevY <= entryY && p.y >= entryY) {
        const span = p.y - p.prevY || 1;
        const xAt = p.prevX + (p.x - p.prevX) * ((entryY - p.prevY) / span);
        const dxr = xAt - t.x;
        const ad = Math.abs(dxr);
        if (ad <= t.openingHalf) {
          if (t.lidRatio >= 0.8) {
            if (preview) return 'bowl';
            const val = p.value;
            this.fill = Math.min(100, this.fill + val * (this.level.fillMult || W.FILL_MULT));
            this.events.push({ type: 'bowl', x: xAt, y: entryY + 8, value: val, vx: p.vx, vy: p.vy });
            return 'bowl';
          }
          // closed / closing lid blocks the opening
          p.y = entryY - p.r - 1; p.vy = -Math.abs(p.vy) * 0.42; p.vx *= 0.88;
          if (!preview) this.events.push({ type: 'lid', x: xAt, y: entryY, value: 0 });
        } else if (ad <= 118) {
          p.y = entryY - p.r - 1;
          p.vy = -Math.abs(p.vy) * 0.44;
          p.vx = p.vx * 0.86 + (dxr >= 0 ? 46 : -46);
          if (!preview) this.events.push({ type: 'rim', x: xAt, y: entryY, value: 0 });
        }
      }

      // outer ceramic bowl body (ellipse)
      const nx0 = (p.x - t.x) / W.BOWL_RX, ny0 = (p.y - t.bowlCy) / W.BOWL_RY;
      const q = nx0 * nx0 + ny0 * ny0;
      if (q < 1) {
        let qx = nx0, qy = ny0, ql = Math.sqrt(q);
        if (ql < 0.001) { qy = -1; ql = 1; }
        qx /= ql; qy /= ql;
        let nx = qx / W.BOWL_RX, ny = qy / W.BOWL_RY;
        const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
        // push out to ellipse boundary along approximate radial normal
        let lo = 0, hi = 1.6;
        for (let k = 0; k < 8; k++) {
          const mid = (lo + hi) / 2;
          const ex = nx0 + nx * mid * p.r / W.BOWL_RX, ey = ny0 + ny * mid * p.r / W.BOWL_RY;
          if (ex * ex + ey * ey < 1.03) lo = mid; else hi = mid;
        }
        p.x += nx * hi * p.r; p.y += ny * hi * p.r;
        const vn = p.vx * nx + p.vy * ny;
        const cd = preview ? (tau - (p.lastBounce || -1) < 0.045) : (p.bounceCd > 0);
        if (vn < 0 && !cd) {
          const j = -(1 + 0.4) * vn;
          p.vx += j * nx; p.vy += j * ny;
          p.bounces++; p.bounced = true;
          if (preview) p.lastBounce = tau; else { p.bounceCd = 0.06; this.events.push({ type: 'rim', x: p.x, y: p.y, value: 0 }); }
        }
      }

      // floor / platform top
      const gy = this._groundYAt(p.x);
      if (p.y + p.r >= gy && p.vy > 0) {
        if (preview) return 'floor';
        this._floorHit(p, gy, xAtOr(p.x));
        return 'floor';
      }

      // out of bounds
      if (p.x < -90 || p.x > 1710 || p.y > 1120 || p.age > 9) return preview ? 'gone' : 'gone';
      return null;
    }

    _floorHit(p, gy, x) {
      const val = p.value;
      this.spill = Math.min(999, this.spill + val * (this.level.spillMult || W.SPILL_MULT));
      this.events.push({ type: 'spill', x: x, y: gy, value: val, vx: p.vx, vy: p.vy, splash: true });
    }

    step(dt) {
      // clamp dt for stability
      dt = Math.min(dt, 1 / 20);
      this.time += dt;
      this.stateTime += dt;

      /* One drag-release = one controlled burst. Auto fire stops on its own so the
         player can re-aim and release again; manual fire is unaffected. */
      if (this.phase === 'firing' && this.fireMode === 'auto' && this.time >= this.autoStopAt) {
        this.fireMode = null;
        this.phase = 'aiming';
        this.events.push({ type: 'fireStop', auto: true });
      }

      // lid animation
      const lid = this.level.lid || { mode: 'open' };
      if (lid.mode === 'timed') {
        const period = lid.period || 4.5, openTime = lid.openTime || 2.6;
        const cyc = (((this.time + this._lidPhase) % period) + period) % period;
        const target = cyc < openTime ? 1 : 0;
        const speed = 1 / 0.4;
        if (this.lidRatio < target) this.lidRatio = Math.min(target, this.lidRatio + speed * dt);
        else if (this.lidRatio > target) this.lidRatio = Math.max(target, this.lidRatio - speed * dt);
        this.lidTargetOpen = target === 1;
        this.lidCountdown = target ? (openTime - cyc) : (period - cyc);
      } else {
        this.lidRatio = 1; this.lidCountdown = 0; this.lidTargetOpen = true;
      }

      if (this.level.move) {
        const v = Math.cos(this.time * this.level.move.speed + this.level.move.phase) * this.level.move.amp * this.level.move.speed;
        this.wheelRot += v * dt / 22;
      }

      this.wind = this.windAt(this.time);
      this.toilet = this._computeToilet();
      this.fanStates = this._computeFans();
      const env = this._buildEnv();

      // pressure drop + emission
      if (this.phase === 'firing') {
        const drain = this.level.drainRate || W.DRAIN_RATE;
        this.bladder -= drain * dt;
        if (this.bladder <= 0) {
          this.bladder = 0;
          this.phase = 'finishing';
          this.fireMode = null;
          this.events.push({ type: 'empty' });
        }
      }
      if (this.phase === 'firing' && this.bladder > 0) {
        this.emitAcc += W.EMIT_RATE * dt;
        let guard = 0;
        while (this.emitAcc >= 1 && guard++ < 10) {
          this.emitAcc -= 1;
          this._spawnDrop();
          if (this.droplets.length > 420) break;
        }
      } else {
        this.emitAcc = Math.min(this.emitAcc, 0.99);
      }

      // integrate droplets (even after win/loss so they fall naturally)
      for (let i = this.droplets.length - 1; i >= 0; i--) {
        const p = this.droplets[i];
        const out = this._stepDrop(p, dt, env, false, 0);
        if (out) this.droplets.splice(i, 1);
      }

      // win / lose checks
      if (this.phase !== 'won' && this.phase !== 'lost') {
        if (this.fill >= 100) {
          this._win();
        } else if (this.spill >= this.level.spillLimit) {
          this._lose('spill');
        } else if (this.phase === 'finishing' && this.droplets.length === 0) {
          this._lose('dry');
        } else if (this.phase === 'aiming' && this.spill >= this.level.spillLimit) {
          this._lose('spill');
        }
      }
    }

    _win() {
      if (this.phase === 'won') return;
      this.fill = 100;
      this.phase = 'won'; this.fireMode = null; this.stateTime = 0; this.winTime = this.time;
      this.events.push({ type: 'win' });
    }

    _lose(reason) {
      if (this.phase === 'lost') return;
      this.phase = 'lost'; this.fireMode = null; this.stateTime = 0; this.loseReason = reason;
      this.events.push({ type: 'lose', reason: reason });
    }

    drainEvents() {
      const e = this.events; this.events = []; return e;
    }

    /* ---------- prediction for aim preview ---------- */
    predictTrajectory(angleDeg, power, opts) {
      opts = opts || {};
      const env = this._buildEnv();
      const ang = -clamp(angleDeg != null ? angleDeg : this.aimAngle, W.MIN_ANGLE, W.MAX_ANGLE) * Math.PI / 180;
      const pressure = clamp((power != null ? power : this.aimPower) * this.pressureFactor(), 0, 1);
      const speed = lerp(W.SPEED_MIN, W.SPEED_MAX, pressure);
      const p = {
        x: W.ORIGIN_X, y: W.ORIGIN_Y, prevX: W.ORIGIN_X, prevY: W.ORIGIN_Y,
        vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
        r: 5, value: 0, age: 0, bounces: 0, bounceCd: 0, lastBounce: -1
      };
      const points = [{ x: p.x, y: p.y, bounce: 0 }];
      const dt = 1 / 60;
      const maxT = opts.maxTime || 3.6;
      const maxBounces = opts.maxBounces || 5;
      let outcome = 'time';
      let steps = Math.ceil(maxT / dt);
      for (let i = 0; i < steps; i++) {
        const before = p.bounces;
        const out = this._stepDrop(p, dt, env, true, i * dt);
        if (p.bounces !== before || i % 2 === 0) points.push({ x: p.x, y: p.y, bounce: p.bounces });
        if (out) { outcome = out; break; }
        if (p.bounces >= maxBounces) { outcome = 'maxBounce'; break; }
        if (p.age > 0 && (p.y > 950 || p.x > 1700 || p.x < -60)) { outcome = 'gone'; break; }
      }
      if (points.length < 2) points.push({ x: p.x, y: p.y, bounce: p.bounces });
      return { points: points, outcome: outcome, speed: speed, pressure: pressure };
    }
  }

  function xAtOr(v) { return v; }

  UP.Engine = Engine;
  if (typeof module !== 'undefined' && module.exports) module.exports = { Engine: Engine };
})(typeof window !== 'undefined' ? window : globalThis);
