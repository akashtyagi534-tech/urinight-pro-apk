/* Urinight Pro — toilets, obstacles, mirrors, fans, puddles, fluid stream and particles */
(function (root) {
  'use strict';
  const UP = (root.UP = root.UP || {});
  const A = (UP.Art = UP.Art || {});
  const W = UP.WORLD;
  const INK = '#132130';
  const FONT = A.FONT;

  function gradient(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (let i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  /* =========================================================
     TOILET
     ========================================================= */
  A.drawToilet = function (ctx, engine, t, themeName) {
    const T = A.THEMES[themeName] || A.THEMES.day;
    const th = engine.toilet;
    const level = engine.level;
    const baseRel = th.baseY - th.mouthY;
    const fillAmt = engine.fill;
    const fill01 = Math.min(1, fillAmt / 100);
    const flush = (engine.phase === 'won') ? engine.stateTime : 0;
    const flushing = flush > 0;

    ctx.save();
    // floor contact shadow
    A.ell(ctx, th.x + 10, th.baseY + 8, 146, 24, 0);
    ctx.fillStyle = engine.phase === 'won' ? 'rgba(255,205,80,.24)' : 'rgba(8,24,42,.25)'; ctx.fill();

    if (th.proBowl) {
      const gl = ctx.createRadialGradient(th.x, th.mouthY - 20, 20, th.x, th.mouthY - 20, 210);
      gl.addColorStop(0, 'rgba(255,214,90,' + (0.24 + 0.08 * Math.sin(t * 3)) + ')');
      gl.addColorStop(1, 'rgba(255,214,90,0)');
      ctx.fillStyle = gl; ctx.fillRect(th.x - 230, th.mouthY - 230, 460, 460);
    }

    ctx.translate(th.x, th.mouthY);
    const IN = '#132130';

    /* wheels (rolling toilet) */
    if (th.wheels) {
      const wy = baseRel + 2;
      for (const wx of [-64, 62]) {
        // caster fork
        A.rr(ctx, wx - 12, baseRel - 16, 24, 24, 6); A.paint(ctx, '#b7c8d6', IN, 5);
        ctx.save(); ctx.translate(wx, wy); ctx.rotate(engine.wheelRot);
        A.ell(ctx, 0, 0, 23, 23, 0); A.paint(ctx, '#26384a', IN, 6);
        A.ell(ctx, 0, 0, 13, 13, 0); A.paint(ctx, '#e6eef5', IN, 4);
        ctx.strokeStyle = '#6b8194'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); ctx.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); ctx.stroke(); }
        A.ell(ctx, -5, -6, 5, 4, -0.5); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill();
        ctx.restore();
      }
    }

    /* cistern / tank */
    ctx.save();
    A.rr(ctx, 36, -174, 132, 228, 24);
    const tg = gradient(ctx, 36, -174, 168, 54, [[0, '#ffffff'], [0.55, '#f2f8fd'], [1, '#c6dcec']]);
    ctx.fillStyle = tg; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(99,140,178,.24)'; ctx.fillRect(132, -180, 44, 240);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; A.rr(ctx, 50, -150, 12, 150, 6); ctx.fill();
    A.ell(ctx, 110, -142, 26, 9, -0.3); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
    ctx.restore();
    A.rr(ctx, 36, -174, 132, 228, 24); A.paint(ctx, null, IN, 7);
    // tank lid cap
    A.rr(ctx, 24, -194, 156, 30, 14); A.paint(ctx, gradient(ctx, 0, -194, 0, -164, [[0, '#ffffff'], [1, '#d7e6f2']]), IN, 7);
    A.line(ctx, 40, -186, 150, -186, 'rgba(255,255,255,.9)', 5);
    // inset panel line
    A.rr(ctx, 56, -154, 92, 196, 16); ctx.strokeStyle = 'rgba(115,152,186,.38)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();

    /* flush handle on the cistern */
    (function () {
      const hx = 142, hy = -112;
      let rot = -0.35;
      if (flushing) {
        const p = Math.min(1, flush / 0.95);
        rot = -0.35 - 0.95 * Math.sin(p * Math.PI) * (p < 0.8 ? 1 : 0.4);
      }
      A.ell(ctx, hx, hy, 17, 17, 0); A.paint(ctx, '#c7d9e6', IN, 5);
      A.ell(ctx, hx, hy, 7, 7, 0); A.paint(ctx, '#ffffff', IN, 3.5);
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(rot);
      A.rr(ctx, -6, -58, 15, 62, 7.5); A.paint(ctx, th.proBowl ? '#ffd35c' : '#eef5fa', IN, 5.5);
      A.ell(ctx, 1.5, -58, 14, 14, 0); A.paint(ctx, th.proBowl ? '#ffd35c' : '#eef5fa', IN, 5.5);
      A.line(ctx, 0, -48, 0, -10, 'rgba(255,255,255,.8)', 3.5);
      ctx.restore();
    })();

    /* pedestal */
    const ped = new Path2D();
    ped.moveTo(-58, 112); ped.bezierCurveTo(-52, 146, -42, 174, -68, baseRel - 8);
    ped.quadraticCurveTo(-74, baseRel, -58, baseRel); ped.lineTo(60, baseRel);
    ped.quadraticCurveTo(76, baseRel, 70, baseRel - 8);
    ped.bezierCurveTo(42, 174, 52, 146, 58, 112); ped.closePath();
    ctx.fillStyle = gradient(ctx, -70, 112, 74, baseRel, [[0, '#ffffff'], [0.5, '#eef6fb'], [1, '#c1d8e9']]); ctx.fill(ped);
    ctx.save(); ctx.clip(ped);
    ctx.fillStyle = 'rgba(92,134,172,.28)';
    ctx.beginPath(); ctx.moveTo(22, 110); ctx.bezierCurveTo(30, 170, 24, baseRel - 20, 10, baseRel + 4); ctx.lineTo(90, baseRel + 4); ctx.lineTo(90, 100); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34, 136); ctx.quadraticCurveTo(-28, 168, -44, baseRel - 22); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = IN; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(ped);
    A.rr(ctx, -72, baseRel - 13, 144, 17, 8); A.paint(ctx, gradient(ctx, 0, baseRel - 13, 0, baseRel + 4, [[0, '#ffffff'], [1, '#c9dfee']]), IN, 6.5);

    /* bowl body */
    const bowl = new Path2D();
    bowl.moveTo(-113, 6); bowl.bezierCurveTo(-112, 64, -86, 124, 0, 133);
    bowl.bezierCurveTo(86, 124, 112, 64, 113, 6); bowl.closePath();
    const bg = ctx.createLinearGradient(-100, 10, 100, 130);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.42, '#f4f9fd'); bg.addColorStop(0.78, '#d4e6f3'); bg.addColorStop(1, '#b6d0e5');
    ctx.fillStyle = bg; ctx.fill(bowl);
    ctx.save(); ctx.clip(bowl);
    // cel shadow crescent
    ctx.fillStyle = 'rgba(85,126,166,.28)';
    ctx.beginPath(); ctx.moveTo(28, -10); ctx.bezierCurveTo(66, 46, 66, 110, 22, 146); ctx.lineTo(130, 146); ctx.lineTo(130, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(72,112,150,.18)';
    A.ell(ctx, 0, 134, 70, 22, 0); ctx.fill();
    // glossy highlight
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-82, 34); ctx.quadraticCurveTo(-74, 78, -42, 106); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-62, 32); ctx.quadraticCurveTo(-57, 60, -45, 78); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = IN; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(bowl);

    /* interior opening + rim */
    const holeRx = th.openingHalf + 11;
    const holeRy = th.proBowl ? 26 : 25;
    if (th.proBowl) {
      // chunky golden rim
      A.ell(ctx, 0, 10, 124, 39, 0); A.paint(ctx, IN, null);
      A.ell(ctx, 0, 10, 124, 39, 0); ctx.fillStyle = gradient(ctx, -120, -28, 120, 50, [[0, '#fff0a0'], [0.28, '#ffd044'], [0.58, '#f2a51c'], [0.8, '#ffdf6b'], [1, '#c9820e']]); ctx.fill();
      A.ell(ctx, 0, 10, 116, 33, 0); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 4; ctx.stroke();
      A.ell(ctx, 0, 10, holeRx + 9, holeRy + 7, 0); A.paint(ctx, '#7a4a08', IN, 5.5);
      // rim sparkle glints
      for (let k = 0; k < 3; k++) {
        const a = t * 0.9 + k * 2.1, gx = Math.cos(a) * 104, gy = 10 + Math.sin(a) * 29 - 3;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 3 + k * 1.7));
        ctx.save(); ctx.globalAlpha = tw; ctx.fillStyle = '#fffbe6'; ctx.translate(gx, gy); A.starPath(ctx, 0, 0, 10, 2.4, 4, a); ctx.fill(); ctx.restore();
      }
    } else {
      A.ell(ctx, 0, 10, 123, 38, 0); ctx.fillStyle = IN; ctx.fill();
      A.ell(ctx, 0, 9, 116, 32, 0);
      ctx.fillStyle = gradient(ctx, 0, -24, 0, 44, [[0, '#ffffff'], [0.55, '#f5fafd'], [1, '#c9e0ef']]); ctx.fill();
      A.ell(ctx, 0, 9, 105, 25, 0); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4; ctx.stroke();
      A.ell(ctx, 0, 10, holeRx + 6, holeRy + 4, 0); A.paint(ctx, '#5d7f99', IN, 5.5);
    }
    // dark interior hole
    A.ell(ctx, 0, 10, holeRx, holeRy, 0); A.paint(ctx, '#0b3147', IN, 5.5);

    ctx.save();
    A.ell(ctx, 0, 10, holeRx - 3, holeRy - 3, 0); ctx.clip();
    const waterY = 18 - fill01 * 9;
    A.ell(ctx, 0, waterY, holeRx + 12, holeRy + 12, 0);
    ctx.fillStyle = gradient(ctx, 0, waterY - 26, 0, waterY + 30, [[0, '#9bf3ff'], [0.4, '#38cdec'], [1, '#0a7da4']]); ctx.fill();
    // water caustic highlight
    A.ell(ctx, -holeRx * 0.25, waterY - 5, holeRx * 0.38, 7, -0.12); ctx.fillStyle = 'rgba(255,255,255,.38)'; ctx.fill();
    // ripples
    const ripK = 0.45 + fill01 * 0.55 + (flushing ? 0.8 : 0);
    for (let k = 0; k < 3; k++) {
      const rr = ((t * (0.55 + k * 0.12) + k * 0.37) % 1);
      ctx.strokeStyle = 'rgba(255,255,255,' + ((1 - rr) * 0.6 * ripK) + ')';
      ctx.lineWidth = 3.5;
      A.ell(ctx, Math.sin(k * 2.4) * 8, waterY, 10 + rr * (holeRx - 8), 4 + rr * (holeRy - 7), 0); ctx.stroke();
    }
    if (flushing) {
      // swirling flush vortex
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const a0 = t * 6.5 + k * 2.1, rx = holeRx * 0.72, ry = holeRy * 0.62;
        ctx.beginPath(); ctx.ellipse(0, waterY + 2, rx, ry, 0, a0, a0 + 0.9); ctx.stroke();
      }
      for (let k = 0; k < 5; k++) {
        const a = t * 4 + k * 1.6, bx = Math.cos(a) * (holeRx * 0.55), by = waterY + Math.sin(a) * (holeRy * 0.45) - ((t * 40 + k * 17) % 26);
        A.ell(ctx, bx, by, 4 + (k % 3) * 2, 4 + (k % 3) * 2, 0); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
      }
    } else if (fill01 > 0.35) {
      // foam bubbles
      const n = Math.floor(3 + fill01 * 7);
      for (let k = 0; k < n; k++) {
        const a = k * 2.1 + t * 0.4, rad = 0.45 + 0.42 * ((k * 0.37 + 0.2) % 1);
        const bx = Math.cos(a) * (holeRx - 18) * rad, by = waterY + Math.sin(a) * (holeRy - 9) * rad;
        A.ell(ctx, bx, by, 5 + (k % 3) * 2.2, 4 + (k % 3) * 1.6, 0);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.25 * fill01) + ')'; ctx.fill();
      }
    }
    ctx.restore();

    /* hinge bracket + lid */
    const hx = th.hingeX - th.x, hy = th.hingeY - th.mouthY;
    A.rr(ctx, hx - 13, hy - 12, 26, 22, 8); A.paint(ctx, '#bfd3e2', IN, 5);
    ctx.save();
    ctx.translate(hx, hy); ctx.rotate(th.lidAngle);
    const L = th.lidLen;
    A.rr(ctx, -L, -23, L, 46, 23);
    const lg = gradient(ctx, 0, -23, 0, 23, [[0, '#ffffff'], [0.5, '#f1f8fd'], [1, '#c4dbeb']]);
    ctx.fillStyle = lg; ctx.fill();
    ctx.save(); ctx.clip();
    A.rr(ctx, -L + 8, 8, L - 16, 20, 10); ctx.fillStyle = 'rgba(88,130,170,.22)'; ctx.fill();
    A.line(ctx, -L + 26, -14, -28, -14, 'rgba(255,255,255,.95)', 5);
    ctx.restore();
    A.rr(ctx, -L, -23, L, 46, 23); A.paint(ctx, null, IN, 6.5);
    A.ell(ctx, -L / 2, -1, L / 2 - 18, 11, 0); ctx.strokeStyle = 'rgba(105,144,178,.5)'; ctx.lineWidth = 4; ctx.stroke();
    A.ell(ctx, 0, 0, 15, 15, 0); A.paint(ctx, '#e8f1f8', IN, 5);
    A.ell(ctx, -3, -4, 5, 4, -0.4, 0); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
    ctx.restore();

    ctx.restore();
  };

  /* timer + fill indicators inside the world */
  A.drawToiletHud = function (ctx, engine, t, themeName) {
    const th = engine.toilet, lvl = engine.level;
    const IN = '#0c1c30';
    // fill tag
    const text = (th.proBowl ? 'PRO BOWL ' : 'BOWL ') + Math.round(engine.fill) + '%';
    const w = 154, h = 46;
    const bob = Math.sin(t * 2.6) * 3;
    const px = th.x - w / 2, py = th.mouthY - 276 + bob;
    ctx.save();
    A.rr(ctx, px, py + 4, w, h, 16); ctx.fillStyle = 'rgba(4,12,24,.35)'; ctx.fill();
    A.rr(ctx, px, py, w, h, 16); ctx.fillStyle = 'rgba(8,22,38,.9)'; ctx.fill();
    ctx.strokeStyle = th.proBowl ? '#ffd35c' : '#8fe8f2'; ctx.lineWidth = 3; ctx.stroke();
    A.poly(ctx, [[th.x - 9, py + h - 2], [th.x + 9, py + h - 2], [th.x, py + h + 11]]); ctx.fillStyle = 'rgba(8,22,38,.9)'; ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '800 17px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, th.x, py + 17);
    // mini fill bar
    A.rr(ctx, px + 22, py + 30, w - 44, 8, 4); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
    const bw = Math.max(0, (w - 44) * Math.min(1, engine.fill / 100));
    if (bw > 0.5) { A.rr(ctx, px + 22, py + 30, bw, 8, 4); ctx.fillStyle = th.proBowl ? '#ffd35c' : '#58e6ff'; ctx.fill(); }
    ctx.restore();

    // timed lid countdown bubble
    if (lvl.lid && lvl.lid.mode === 'timed') {
      const isOpen = engine.lidTargetOpen;
      const remain = Math.max(0, engine.lidCountdown);
      const label = (isOpen ? 'OPEN ' : 'SHUT ') + remain.toFixed(1) + 's';
      const bwid = 116, bh = 34;
      const bx = th.x + 104 - bwid / 2, by = th.mouthY - 228;
      ctx.save();
      A.rr(ctx, bx, by + 3, bwid, bh, 14); ctx.fillStyle = 'rgba(4,12,24,.3)'; ctx.fill();
      A.rr(ctx, bx, by, bwid, bh, 14); ctx.fillStyle = 'rgba(8,22,38,.9)'; ctx.fill();
      ctx.strokeStyle = isOpen ? '#4fe39a' : '#ff6b6b'; ctx.lineWidth = 3; ctx.stroke();
      // clock ring
      const cx = bx + 20, cy = by + bh / 2;
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 4; A.ell(ctx, cx, cy, 9, 9, 0); ctx.stroke();
      const total = isOpen ? (lvl.lid.openTime - 0.4) : ((lvl.lid.period - lvl.lid.openTime) - 0.4);
      const frac = Math.max(0, Math.min(1, remain / Math.max(0.4, total)));
      ctx.strokeStyle = isOpen ? '#4fe39a' : '#ff6b6b'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy, 9, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '800 15px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + 35, by + bh / 2 + 1);
      ctx.restore();
    }

    // hidden-bowl marker on shower curtain
    if (lvl.hidden && engine.phase !== 'won') {
      const pulse = 0.55 + 0.45 * Math.sin(t * 3.4);
      ctx.save();
      ctx.setLineDash([10, 9]); ctx.lineDashOffset = -t * 24;
      ctx.strokeStyle = 'rgba(255,224,110,' + (0.45 + 0.35 * pulse) + ')'; ctx.lineWidth = 4.5;
      A.ell(ctx, th.x, th.mouthY + 10, th.openingHalf + 18, 30, 0); ctx.stroke();
      ctx.setLineDash([]);
      // bouncing chevrons
      for (let k = 0; k < 2; k++) {
        const yy = th.mouthY - 44 - k * 18 + Math.sin(t * 4 + k) * 4;
        ctx.strokeStyle = 'rgba(255,224,110,' + (0.85 - k * 0.3) + ')'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(th.x - 14, yy - 8); ctx.lineTo(th.x, yy + 4); ctx.lineTo(th.x + 14, yy - 8); ctx.stroke();
      }
      ctx.restore();
    }
  };

  /* =========================================================
     PLATFORM / STEP
     ========================================================= */
  A.drawPlatform = function (ctx, level, themeName) {
    const p = level.platform; if (!p) return;
    const T = A.THEMES[themeName] || A.THEMES.day;
    const y = W.FLOOR_Y - p.h, IN = '#132130';
    const gold = /PRO/.test(p.label || '');
    ctx.save();
    // shadow
    A.ell(ctx, p.x + p.w / 2 + 8, W.FLOOR_Y + 8, p.w * 0.52, 18, 0); ctx.fillStyle = 'rgba(6,18,32,.28)'; ctx.fill();
    // body
    A.rr(ctx, p.x, y, p.w, p.h + 14, [16, 16, 8, 8]);
    ctx.fillStyle = gradient(ctx, p.x, y, p.x, y + p.h, themeName === 'night' ? [[0, '#315a86'], [1, '#1a395c']] : [[0, '#48a9b0'], [1, '#23727b']]);
    ctx.fill();
    ctx.save(); ctx.clip();
    // tiles front
    ctx.strokeStyle = themeName === 'night' ? 'rgba(6,18,38,.55)' : 'rgba(10,64,72,.4)'; ctx.lineWidth = 4;
    for (let gx = p.x + 74; gx < p.x + p.w; gx += 76) { ctx.beginPath(); ctx.moveTo(gx, y + 16); ctx.lineTo(gx, y + p.h); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(p.x, y + p.h * 0.56); ctx.lineTo(p.x + p.w, y + p.h * 0.56); ctx.stroke();
    // gloss tiles
    ctx.fillStyle = 'rgba(255,255,255,.09)';
    for (let gx = p.x + 8; gx < p.x + p.w - 20; gx += 76) ctx.fillRect(gx, y + 22, 46, 10);
    // right side shade
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(p.x + p.w - 46, y, 52, p.h + 10);
    ctx.restore();
    // top cap
    A.rr(ctx, p.x - 8, y - 8, p.w + 16, 26, 12); A.paint(ctx, gold ? gradient(ctx, 0, y - 8, 0, y + 18, [[0, '#fff4c2'], [1, '#e6ad3a']]) : gradient(ctx, 0, y - 8, 0, y + 18, [[0, '#ffffff'], [1, '#c7e2e8']]), IN, 7);
    A.line(ctx, p.x + 8, y - 1, p.x + p.w - 8, y - 1, 'rgba(255,255,255,.85)', 4);
    A.rr(ctx, p.x, y + 12, p.w, p.h + 2, [0, 0, 8, 8]); A.paint(ctx, null, IN, 7);
    // label plaque
    if (p.label) {
      const lw = 100, lx = p.x + p.w / 2 - lw / 2, ly = y + p.h * 0.5 + 16;
      A.rr(ctx, lx, ly, lw, 30, 10); A.paint(ctx, gold ? '#7a4a08' : '#0c2c3e', IN, 4);
      ctx.fillStyle = gold ? '#ffe28a' : '#bff3f6'; ctx.font = '800 15px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.label, p.x + p.w / 2, ly + 16);
    }
    ctx.restore();
  };

  /* =========================================================
     LAUNDRY BASKET
     ========================================================= */
  A.drawBasket = function (ctx, o, t) {
    const x = o.x, y = o.y, w = o.w, h = o.h, IN = '#132130';
    ctx.save();
    A.ell(ctx, x + w / 2 + 6, y + h + 6, w * 0.55, 15, 0); ctx.fillStyle = 'rgba(6,18,32,.25)'; ctx.fill();
    // body
    A.rr(ctx, x, y, w, h + 4, [18, 18, 26, 26]);
    ctx.fillStyle = gradient(ctx, x, y, x + w, y + h, [[0, '#f7dfb2'], [0.5, '#eac386'], [1, '#c99350']]); ctx.fill();
    ctx.save(); ctx.clip();
    // woven pattern
    for (let row = 0; row < Math.ceil(h / 26); row++) {
      const yy = y + 10 + row * 26;
      ctx.fillStyle = row % 2 === 0 ? 'rgba(255,255,255,.22)' : 'rgba(120,75,25,.14)';
      ctx.fillRect(x, yy, w, 13);
      ctx.strokeStyle = 'rgba(105,65,25,.4)'; ctx.lineWidth = 3;
      for (let k = 0; k < Math.ceil(w / 26) + 1; k++) {
        const xx = x + ((k * 26 + (row % 2) * 13) % (w + 26)) - 8;
        ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 15); ctx.stroke();
      }
    }
    // side shade + highlight
    ctx.fillStyle = 'rgba(92,55,20,.24)'; ctx.fillRect(x + w - 34, y, 38, h + 10);
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x + 14, y + 8, 14, h);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x, y + 10, w, 16);
    // towel peeking inside (below rim)
    A.rr(ctx, x + 26, y + 8, 44, 30, 14); A.paint(ctx, '#7fd7ec', IN, 4.5);
    A.rr(ctx, x + 76, y + 10, 40, 28, 13); A.paint(ctx, '#ff9b85', IN, 4.5);
    ctx.restore();
    A.rr(ctx, x, y, w, h + 4, [18, 18, 26, 26]); A.paint(ctx, null, IN, 7);
    // rim
    A.rr(ctx, x - 8, y - 8, w + 16, 22, 11); A.paint(ctx, gradient(ctx, 0, y - 8, 0, y + 14, [[0, '#fff6e2'], [1, '#e8c187']]), IN, 6.5);
    A.line(ctx, x + 8, y - 1, x + w - 8, y - 1, 'rgba(255,255,255,.8)', 4);
    // side rope handles
    ctx.strokeStyle = IN; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(x + 4, y + h * 0.38, 12, 20, 0, 0.9, 5.4); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + w - 4, y + h * 0.38, 12, 20, 0, -2.25, 2.25); ctx.stroke();
    ctx.strokeStyle = '#d9a760'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(x + 4, y + h * 0.38, 12, 20, 0, 0.9, 5.4); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + w - 4, y + h * 0.38, 12, 20, 0, -2.25, 2.25); ctx.stroke();
    ctx.restore();
  };

  /* helpers for thick capsule boards */
  function capsule(ctx, x1, y1, x2, y2, width, fill, stroke, lw) {
    ctx.lineCap = 'round';
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width + lw * 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    ctx.strokeStyle = fill; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  function lerpP(x1, y1, x2, y2, t) { return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]; }

  /* =========================================================
     BOUNCY WET-FLOOR SIGNS & SPRINGY MATS
     ========================================================= */
  A.drawBouncers = function (ctx, engine, t, themeName) {
    const list = engine.level.bouncers || [];
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      const x1 = b.x1, y1 = b.y1, x2 = b.x2, y2 = b.y2, th = (b.thickness || 22) + 8, IN = '#132130';
      const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len; // normal
      const ux = dx / len, uy = dy / len;
      const gy = (function () { const p = engine.level.platform; return (p && cx >= p.x && cx <= p.x + p.w) ? W.FLOOR_Y - p.h : W.FLOOR_Y; })();
      const bob = Math.sin(t * 6.2 + i * 1.7) * 2;

      ctx.save();
      // floor shadow
      if (gy - cy < 220) { A.ell(ctx, cx + 6, gy + 4, len * 0.46, 12, 0); ctx.fillStyle = 'rgba(6,18,32,.2)'; ctx.fill(); }

      // springs to floor
      const springAnchors = [0.24, 0.5, 0.76];
      for (let k = 0; k < springAnchors.length; k++) {
        const p = lerpP(x1, y1, x2, y2, springAnchors[k]);
        const bottom = p[1] + th / 2 + ny * 0 + 4;
        if (gy - bottom > 8) {
          ctx.strokeStyle = IN; ctx.lineWidth = 6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p[0] + nx * th * 0.28, p[1] + ny * th * 0.28 + 4);
          const coils = 4, seg = (gy - p[1] - th * 0.3) / coils;
          for (let c = 0; c < coils; c++) { ctx.lineTo(p[0] + (c % 2 === 0 ? -11 : 11), p[1] + th * 0.3 + (c + 0.5) * seg); }
          ctx.lineTo(p[0], gy); ctx.stroke();
          ctx.strokeStyle = '#cfdbe5'; ctx.lineWidth = 2.5; ctx.stroke();
        }
      }

      // board body
      const lift = bob;
      const ax1 = x1, ay1 = y1 + lift, ax2 = x2, ay2 = y2 + lift;
      ctx.save();
      ctx.translate(0, lift);
      capsule(ctx, x1, y1, x2, y2, th, b.kind === 'sign' ? '#ffd23f' : '#ffe066', IN, 6.5);
      // inner gloss
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,.62)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x1 + ux * 18 + nx * -th * 0.24, y1 + uy * 18 + ny * -th * 0.24); ctx.lineTo(x2 - ux * 18 + nx * -th * 0.24, y2 - uy * 18 + ny * -th * 0.24); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,95,5,.35)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(x1 + ux * 16 + nx * th * 0.26, y1 + uy * 16 + ny * th * 0.26); ctx.lineTo(x2 - ux * 16 + nx * th * 0.26, y2 - uy * 16 + ny * th * 0.26); ctx.stroke();

      // chevrons or warning icon along the board
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.atan2(dy, dx));
      if (b.kind === 'sign') {
        // warning triangle
        A.poly(ctx, [[-len * 0.32, 0], [-len * 0.24, -11], [-len * 0.16, 0]]); A.paint(ctx, '#132130', null);
        A.poly(ctx, [[-len * 0.32 + 7, -3], [-len * 0.24, -8], [-len * 0.16 - 7, -3]]); A.paint(ctx, '#ffd23f', null);
        ctx.fillStyle = '#132130'; ctx.font = '900 15px ' + FONT; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText('CAUTION', -len * 0.11, 1);
      } else {
        // hazard chevrons
        ctx.strokeStyle = '#132130'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let k = -2; k <= 2; k++) {
          const xx = k * 28;
          ctx.beginPath(); ctx.moveTo(xx - 8, -8); ctx.lineTo(xx + 5, 0); ctx.lineTo(xx - 8, 8); ctx.stroke();
        }
      }
      ctx.restore();

      // bouncy glints
      const tw = 0.5 + 0.5 * Math.sin(t * 4 + i * 2);
      ctx.globalAlpha = 0.35 + tw * 0.5; ctx.fillStyle = '#fffbe2';
      for (let k = 0; k < 2; k++) {
        const [sx, sy] = lerpP(ax1, ay1, ax2, ay2, 0.18 + k * 0.64);
        ctx.save(); ctx.translate(sx + nx * -th * 0.3, sy + ny * -th * 0.3); A.starPath(ctx, 0, 0, 10 + k * 3, 2.5, 4, 0.3); ctx.fill(); ctx.restore();
      }
      ctx.restore();
      ctx.restore();
    }
  };

  /* =========================================================
     HANGING MIRRORS & METAL TRAYS
     ========================================================= */
  A.drawMirrors = function (ctx, engine, t, themeName) {
    const list = engine.level.mirrors || [];
    const T = A.THEMES[themeName] || A.THEMES.day;
    for (let i = 0; i < list.length; i++) {
      const m = list[i]; const IN = '#132130';
      const x1 = m.x1, y1 = m.y1, x2 = m.x2, y2 = m.y2;
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      let nx = -dy / len, ny = dx / len;
      // point normal upward-ish for highlights
      if (ny > 0) { nx = -nx; ny = -ny; }
      const th = (m.thickness || 20) + 8;
      const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;

      ctx.save();
      // suspension or legs
      const nearFloor = cy > 520;
      if (!nearFloor) {
        for (const p of [[x1, y1], [x2, y2]]) {
          const ex = p[0] + (p[0] < cx ? -6 : 6), ey = p[1] + 4;
          A.line(ctx, ex, 62, ex, ey, IN, 9);
          A.line(ctx, ex, 66, ex, ey, '#cfdae4', 4);
          ctx.setLineDash([5, 7]); A.line(ctx, ex, 70, ex, ey - 2, 'rgba(15,32,48,.55)', 3); ctx.setLineDash([]);
        }
      } else {
        for (const p of [[x1 + 22, y1 + 8], [x2 - 22, y2 + 8]]) {
          A.line(ctx, p[0], p[1], p[0] + 6, W.FLOOR_Y - 4, IN, 10);
          A.line(ctx, p[0], p[1], p[0] + 6, W.FLOOR_Y - 4, '#d4dee8', 5);
          A.rr(ctx, p[0] - 10, W.FLOOR_Y - 12, 38, 14, 7); A.paint(ctx, '#ffd23f', IN, 4.5);
        }
      }
      // glow behind
      ctx.save(); ctx.globalAlpha = 0.22 + 0.08 * Math.sin(t * 2.4 + i);
      capsule(ctx, x1, y1, x2, y2, th + 14, m.kind === 'tray' ? '#d7f3ff' : '#fff3c4', null, 0);
      ctx.restore();

      if (m.kind === 'tray') {
        // silver serving tray
        capsule(ctx, x1, y1, x2, y2, th, '#cfdbe6', IN, 6.5);
        capsule(ctx, x1 + ux * 6, y1 + uy * 6, x2 - ux * 6, y2 - uy * 6, th - 10, gradient(ctx, x1 + nx * 20, y1 + ny * 20, x2 - nx * 20, y2 - ny * 20, [[0, '#fbfdff'], [0.35, '#b8c9d8'], [0.55, '#ffffff'], [0.8, '#9fb4c6'], [1, '#e9f1f7']]), null, 0);
        // rim lines
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x1 + ux * 16 + nx * th * 0.24, y1 + uy * 16 + ny * th * 0.24); ctx.lineTo(x2 - ux * 16 + nx * th * 0.24, y2 - uy * 16 + ny * th * 0.24); ctx.stroke();
        ctx.strokeStyle = 'rgba(40,65,90,.35)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x1 + ux * 16 - nx * th * 0.26, y1 + uy * 16 - ny * th * 0.26); ctx.lineTo(x2 - ux * 16 - nx * th * 0.26, y2 - uy * 16 - ny * th * 0.26); ctx.stroke();
        // handles at ends
        A.ell(ctx, x1 - ux * 8, y1 - uy * 8, 13, 13, 0); A.paint(ctx, '#e9f1f7', IN, 5);
        A.ell(ctx, x2 + ux * 8, y2 + uy * 8, 13, 13, 0); A.paint(ctx, '#e9f1f7', IN, 5);
      } else {
        // framed mirror
        capsule(ctx, x1, y1, x2, y2, th + 12, T.frame, IN, 6.5);
        capsule(ctx, x1, y1, x2, y2, th - 2, gradient(ctx, x1, y1 - 30, x2, y2 + 30, [[0, '#dff7ff'], [0.35, '#7fd0ec'], [0.55, '#e9fbff'], [0.8, '#5db7db'], [1, '#bcecff']]), IN, 4.5);
        // diagonal glints
        ctx.save();
        ctx.lineCap = 'butt';
        for (let k = 0; k < 3; k++) {
          const p = 0.2 + k * 0.28, base = lerpP(x1, y1, x2, y2, p);
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.62 - k * 0.13) + ')'; ctx.lineWidth = 6 - k;
          ctx.beginPath(); ctx.moveTo(base[0] - ux * 22 + nx * th * 0.32, base[1] - uy * 22 + ny * th * 0.32); ctx.lineTo(base[0] + ux * 8 - nx * th * 0.32, base[1] + uy * 8 - ny * th * 0.32); ctx.stroke();
        }
        ctx.restore();
      }
      // corner bolts
      for (const p of [[x1, y1], [x2, y2]]) {
        A.ell(ctx, p[0], p[1], 12, 12, 0); A.paint(ctx, T.frame, IN, 5);
        A.ell(ctx, p[0] - 3, p[1] - 3, 3.5, 3.5, 0); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
      }
      // sparkle
      const twk = 0.5 + 0.5 * Math.sin(t * 3.1 + i * 1.3);
      if (twk > 0.25) {
        ctx.save(); ctx.globalAlpha = (twk - 0.25) * 1.1; ctx.fillStyle = '#fffbe4';
        const [sx, sy] = lerpP(x1, y1, x2, y2, 0.72);
        ctx.translate(sx + nx * -th * 0.42, sy + ny * -th * 0.42); A.starPath(ctx, 0, 0, 13, 3.2, 4, 0.25); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  };

  /* =========================================================
     FANS: airflow + pedestal / exhaust bodies
     ========================================================= */
  A.drawFans = function (ctx, engine, t, themeName) {
    const fans = engine.fanStates || [];
    const T = A.THEMES[themeName] || A.THEMES.day;
    const night = themeName === 'night';
    for (let fi = 0; fi < fans.length; fi++) {
      const f = fans[fi], IN = '#132130';
      const airColor = night ? 'rgba(170,210,255,' : 'rgba(255,255,255,';
      // airflow streams
      ctx.save();
      ctx.lineCap = 'round';
      const nStreams = 4;
      for (let s = 0; s < nStreams; s++) {
        const off = (s - (nStreams - 1) / 2) / ((nStreams - 1) / 2) * f.halfAngle * 0.72;
        const a = f.angle + off;
        const dx = Math.cos(a), dy = Math.sin(a);
        const px = -dy, py = dx;
        for (let k = 0; k < 4; k++) {
          const phase = ((t * 0.82 + k * 0.25 + s * 0.13 + fi * 0.31) % 1);
          const dist = 96 + phase * (f.range * 0.64);
          const segLen = 48 + 26 * Math.sin(s * 1.7 + k);
          const wave = Math.sin(t * 5 + k * 2.1 + s * 1.3) * 10 * phase;
          const x1 = f.x + dx * dist + px * wave, y1 = f.y + dy * dist + py * wave;
          const x2 = f.x + dx * (dist + segLen) + px * (wave + 4), y2 = f.y + dy * (dist + segLen) + py * (wave + 4);
          const alpha = Math.sin(phase * Math.PI) * 0.5;
          ctx.strokeStyle = airColor + alpha.toFixed(3) + ')'; ctx.lineWidth = 5.5;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          if (k === 0) {
            // little arrowhead in the airflow
            ctx.fillStyle = airColor + (alpha * 0.9).toFixed(3) + ')';
            A.poly(ctx, [[x2, y2], [x2 - dx * 20 - px * 11, y2 - dy * 20 - py * 11], [x2 - dx * 20 + px * 11, y2 - dy * 20 + py * 11]]); ctx.fill();
          }
        }
      }
      ctx.restore();

      // body
      if (f.type === 'exhaust') {
        const x = f.x, y = f.y, IN2 = '#132130';
        A.rr(ctx, x - 102, y - 102, 204, 204, 26); ctx.fillStyle = 'rgba(6,18,32,.25)'; ctx.fill();
        A.rr(ctx, x - 96, y - 96, 192, 192, 24); A.paint(ctx, gradient(ctx, x - 96, y - 96, x + 96, y + 96, [[0, '#f5f9fc'], [1, '#b8cbd9']]), IN2, 7);
        A.rr(ctx, x - 82, y - 82, 164, 164, 18); A.paint(ctx, night ? '#243a5a' : '#dce8f0', IN2, 5);
        // vent hole
        A.ell(ctx, x, y, 72, 72, 0); A.paint(ctx, night ? '#08182c' : '#173a50', IN2, 6);
        // blades clipped
        ctx.save(); A.ell(ctx, x, y, 67, 67, 0); ctx.clip();
        ctx.fillStyle = night ? '#3b5d8a' : '#9bd9ec';
        ctx.translate(x, y); ctx.rotate(t * 12 * (fi % 2 === 0 ? 1 : -1));
        for (let b = 0; b < 5; b++) {
          ctx.save(); ctx.rotate(b * Math.PI * 2 / 5);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(34, -34, 66, -16); ctx.quadraticCurveTo(58, 10, 0, 0); ctx.closePath();
          ctx.fillStyle = night ? (b % 2 ? '#4c71a8' : '#36578b') : (b % 2 ? '#a9e1f2' : '#7cc9e2'); ctx.fill();
          ctx.strokeStyle = IN2; ctx.lineWidth = 4; ctx.stroke();
          ctx.restore();
        }
        A.ell(ctx, 0, 0, 16, 16, 0); A.paint(ctx, T.frame, IN2, 4.5);
        ctx.restore();
        // grille rings + bars
        ctx.strokeStyle = night ? '#9db7d9' : '#eef5fa'; ctx.lineWidth = 4.5;
        for (const r of [24, 45, 67]) { A.ell(ctx, x, y, r, r, 0); ctx.stroke(); }
        A.line(ctx, x - 70, y, x + 70, y, night ? '#9db7d9' : '#eef5fa', 4);
        A.line(ctx, x, y - 70, x, y + 70, night ? '#9db7d9' : '#eef5fa', 4);
        // corner bolts
        for (const p of [[x - 76, y - 76], [x + 76, y - 76], [x - 76, y + 76], [x + 76, y + 76]]) { A.ell(ctx, p[0], p[1], 7, 7, 0); A.paint(ctx, '#9eb2c4', IN2, 3.5); }
        // direction chevron badge
        ctx.save(); ctx.translate(x, y + 112); ctx.rotate(f.angle);
        A.poly(ctx, [[20, 0], [-4, -11], [-4, 11]]); A.paint(ctx, T.frame, IN2, 4);
        ctx.restore();
      } else {
        // pedestal fan
        const x = f.x, y = f.y, floor = W.FLOOR_Y;
        A.ell(ctx, x + 6, floor - 4, 62, 16, 0); A.fillStyle = 'rgba(6,18,32,.25)'; ctx.fill();
        // base + pole
        A.rr(ctx, x - 16, y + 66, 32, floor - 8 - (y + 66), 12); A.paint(ctx, gradient(ctx, x - 16, 0, x + 16, 0, [[0, '#e9f1f7'], [0.5, '#b9ccdb'], [1, '#8ba4b8']]), IN, 6.5);
        A.ell(ctx, x, floor - 8, 62, 17, 0); A.paint(ctx, gradient(ctx, 0, floor - 25, 0, floor + 9, [[0, '#ffffff'], [1, '#b7cbd9']]), IN, 7);
        A.ell(ctx, x, floor - 12, 38, 8, 0); A.paint(ctx, T.frame, IN, 4.5);
        // tilt joint
        A.ell(ctx, x, y + 66, 20, 20, 0); A.paint(ctx, '#c6d7e4', IN, 6);
        // rotating head
        ctx.save(); ctx.translate(x, y); ctx.rotate(f.angle - Math.PI);
        // motor housing at back (right)
        A.rr(ctx, 34, -34, 64, 68, 22); A.paint(ctx, gradient(ctx, 34, -34, 98, 34, [[0, '#ffffff'], [1, '#b9ccdb']]), IN, 7);
        A.rr(ctx, 78, -20, 24, 40, 10); A.paint(ctx, T.frame, IN, 5.5);
        // back cage disc
        A.ell(ctx, 0, 0, 82, 82, 0); A.paint(ctx, night ? '#1a3354' : '#cbdfea', IN, 8);
        // blades
        ctx.save(); A.ell(ctx, 0, 0, 76, 76, 0); ctx.clip();
        ctx.fillStyle = night ? '#4f78b3' : '#58c0df';
        ctx.rotate(t * 13);
        for (let b = 0; b < 5; b++) {
          ctx.save(); ctx.rotate(b * Math.PI * 2 / 5);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(34, -38, 74, -20); ctx.quadraticCurveTo(68, 12, 0, 0); ctx.closePath();
          ctx.fillStyle = night ? (b % 2 ? '#6189c4' : '#4b70a8') : (b % 2 ? '#7bd2eb' : '#48b3d8'); ctx.fill();
          ctx.strokeStyle = IN; ctx.lineWidth = 4.5; ctx.stroke();
          ctx.restore();
        }
        A.ell(ctx, 0, 0, 19, 19, 0); A.paint(ctx, T.frame, IN, 5.5);
        A.ell(ctx, -5, -6, 5, 4, -0.5); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
        ctx.restore();
        // front grille
        ctx.strokeStyle = T.frame; ctx.lineWidth = 7; A.ell(ctx, 0, 0, 82, 82, 0); ctx.stroke();
        ctx.strokeStyle = IN; ctx.lineWidth = 3; A.ell(ctx, 0, 0, 86, 86, 0); ctx.stroke(); A.ell(ctx, 0, 0, 78, 78, 0); ctx.stroke();
        ctx.strokeStyle = night ? 'rgba(220,236,255,.8)' : 'rgba(255,255,255,.92)'; ctx.lineWidth = 4;
        for (const r of [58, 36, 17]) { A.ell(ctx, 0, 0, r, r, 0); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(-76, 0); ctx.lineTo(76, 0); ctx.moveTo(0, -76); ctx.lineTo(0, 76); ctx.stroke();
        // highlight arc
        ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, 70, -2.5, -1.5); ctx.stroke();
        ctx.restore();
      }
    }
  };

  /* =========================================================
     SHOWER CURTAIN hiding the bowl
     ========================================================= */
  A.drawShowerCurtain = function (ctx, engine, t, themeName) {
    const s = engine.level.shower; if (!s) return;
    const T = A.THEMES[themeName] || A.THEMES.day;
    const IN = '#132130';
    const x = s.x, w = s.w, top = s.top, bottom = W.FLOOR_Y + 26;
    const win = engine.phase === 'won';
    const open = win ? A.easeOutCubic(Math.min(1, engine.stateTime / 0.85)) : 0;
    const norm = (engine.wind || 0) / 150;

    // rod
    A.line(ctx, x - 26, top - 10, x + w + 26, top - 10, IN, 14);
    A.line(ctx, x - 26, top - 10, x + w + 26, top - 10, '#d5e0e8', 6);
    A.ell(ctx, x - 32, top - 10, 12, 12, 0); A.paint(ctx, T.frame, IN, 4.5);
    A.ell(ctx, x + w + 32, top - 10, 12, 12, 0); A.paint(ctx, T.frame, IN, 4.5);

    const cA = themeName === 'night' ? '#5b83d2' : (themeName === 'dusk' ? '#b9b3f2' : '#8bd9ee');
    const cB = themeName === 'night' ? '#35559e' : (themeName === 'dusk' ? '#837bd4' : '#3fa9cb');
    const cL = themeName === 'night' ? '#86a7ea' : (themeName === 'dusk' ? '#d9d4ff' : '#c4f1fb');

    function panel(px, pw, flip) {
      if (pw <= 2) return;
      const sway = flip * open * 26 + norm * 12 + Math.sin(t * 1.7 + flip) * 5 * (1 - open * 0.6);
      const wave = Math.sin(t * 2.2 + flip * 1.2) * 5;
      const p = new Path2D();
      p.moveTo(px, top); p.lineTo(px + pw, top);
      p.bezierCurveTo(px + pw + sway * 0.25, top + 150, px + pw + sway * 0.7, top + 330, px + pw + sway, bottom + wave);
      p.quadraticCurveTo(px + pw * 0.5 + sway, bottom + 12, px + sway, bottom - wave * 0.5);
      p.bezierCurveTo(px + sway * 0.5, top + 330, px + sway * 0.12, top + 150, px, top);
      p.closePath();
      const g = ctx.createLinearGradient(px, 0, px + pw, 0);
      g.addColorStop(0, cB); g.addColorStop(0.24, cA); g.addColorStop(0.52, cL); g.addColorStop(0.76, cA); g.addColorStop(1, cB);
      ctx.save(); ctx.globalAlpha = 0.93; ctx.fillStyle = g; ctx.fill(p);
      ctx.strokeStyle = IN; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(p);
      ctx.save(); ctx.clip(p);
      ctx.globalAlpha = 0.93;
      // folds
      for (let k = 1; k <= 4; k++) {
        const fx = px + pw * k / 5, sft = sway * (0.55 + k * 0.09);
        ctx.strokeStyle = k % 2 === 0 ? A.rgba(cB, 0.72) : A.rgba(cL, 0.78);
        ctx.lineWidth = k % 2 === 0 ? 9 : 6;
        ctx.beginPath(); ctx.moveTo(fx, top + 6); ctx.bezierCurveTo(fx + sft * 0.22, top + 150, fx + sft * 0.68, top + 330, fx + sft, bottom + 8); ctx.stroke();
      }
      // pattern: bubbles and little fish
      for (let k = 0; k < 10; k++) {
        const bx = px + 20 + ((k * 47 + 23) % Math.max(30, pw - 34));
        const by = top + 64 + ((k * 89 + 17) % 470);
        if (k % 3 === 0) {
          // fish
          ctx.save(); ctx.translate(bx, by); ctx.globalAlpha = 0.3; ctx.fillStyle = '#ffffff';
          A.ell(ctx, 0, 0, 14, 8, 0); ctx.fill();
          A.poly(ctx, [[-12, 0], [-25, -9], [-25, 9]]); ctx.fill();
          ctx.restore();
        } else {
          ctx.strokeStyle = 'rgba(255,255,255,.32)'; ctx.lineWidth = 4;
          A.ell(ctx, bx, by, 10 + (k % 3) * 4, 10 + (k % 3) * 4, 0); ctx.stroke();
        }
      }
      // bottom border
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(px + sway - 10, bottom - 24); ctx.quadraticCurveTo(px + pw * 0.5 + sway, bottom - 8 + wave, px + pw + sway + 10, bottom - 24); ctx.stroke();
      ctx.restore();
      // rings
      const rings = Math.max(3, Math.round(pw / 42));
      for (let r = 0; r <= rings; r++) {
        const rx = px + 6 + (pw - 12) * (r / rings);
        A.rr(ctx, rx - 6, top - 21, 12, 26, 6); A.paint(ctx, T.frame, IN, 4);
      }
      ctx.restore();
    }

    // split into two halves so the curtain can sweep open
    const half = w / 2;
    const shift = open * (w * 0.24);
    panel(x - shift, half, -1);
    panel(x + half + shift, half, 1);
  };

  /* =========================================================
     PUDDLE ON THE FLOOR
     ========================================================= */
  A.drawPuddle = function (ctx, px, amount, limit, t, themeName, splashes) {
    const ratio = Math.max(0, Math.min(1.15, amount / Math.max(1, limit)));
    if (ratio < 0.006) return;
    const baseX = px, baseY = W.FLOOR_Y + 22;
    const rx = 46 + 200 * Math.sqrt(ratio), ry = 9 + 25 * Math.sqrt(ratio);
    ctx.save();
    // blob shape
    const pts = 26;
    ctx.beginPath();
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const wob = 1 + 0.12 * Math.sin(a * 3 + 1.2) + 0.07 * Math.sin(a * 5 + t * 0.6) + 0.04 * Math.sin(a * 7 + 0.4);
      const x = baseX + Math.cos(a) * rx * wob * (1 + 0.18 * Math.cos(a * 2));
      const y = baseY + Math.sin(a) * ry * wob;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    const glow = 0.55 + 0.15 * ratio;
    ctx.fillStyle = 'rgba(255,210,63,' + glow + ')'; ctx.fill();
    ctx.strokeStyle = 'rgba(19,33,48,.75)'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.clip();
    const g = ctx.createLinearGradient(baseX, baseY - ry, baseX, baseY + ry);
    g.addColorStop(0, 'rgba(255,244,160,.85)'); g.addColorStop(1, 'rgba(240,158,20,.55)');
    ctx.fillStyle = g; ctx.fillRect(baseX - rx * 1.5, baseY - ry * 1.5, rx * 3, ry * 3);
    // side lobes that grow
    A.ell(ctx, baseX - rx * 0.72, baseY + 2, rx * 0.34, ry * 0.62, 0.1); ctx.fillStyle = 'rgba(255,210,63,.85)'; ctx.fill();
    A.ell(ctx, baseX + rx * 0.8, baseY + 3, rx * 0.26, ry * 0.52, -0.08); ctx.fill();
    // specular highlights
    ctx.fillStyle = 'rgba(255,255,255,.62)';
    A.ell(ctx, baseX - rx * 0.32, baseY - ry * 0.38, rx * 0.28, ry * 0.2, -0.08); ctx.fill();
    A.ell(ctx, baseX + rx * 0.28, baseY - ry * 0.1, rx * 0.09, ry * 0.11, 0.2); ctx.fill();
    ctx.restore();
    // ripple rings from recent splashes
    if (splashes) {
      for (let i = 0; i < splashes.length; i++) {
        const sp = splashes[i], age = t - sp.t;
        if (age < 0 || age > 0.6) continue;
        const k = age / 0.6;
        ctx.strokeStyle = 'rgba(255,255,255,' + ((1 - k) * 0.65) + ')'; ctx.lineWidth = 3.5;
        A.ell(ctx, sp.x, baseY, 12 + k * 46, 4 + k * 12, 0); ctx.stroke();
      }
    }
    ctx.restore();
  };

  /* =========================================================
     STREAM DROPLETS — unlockable trail styles (gold / neon / fire)
     ========================================================= */
  const TRAIL_STYLES = {
    gold: {
      glow: 'rgba(255,176,32,.18)', glowW: 2.5, main: '#ffbe2a', bounced: '#ffd95a',
      hi: 'rgba(255,246,180,.9)', hiW: 0.5, bead: '#fff2a6', halo: 'rgba(255,255,255,.55)'
    },
    neon: {
      glow: 'rgba(57,245,255,.22)', glowW: 3.0, main: '#39f5ff', bounced: '#ff6df2',
      hi: 'rgba(255,255,255,.95)', hiW: 0.52, bead: '#eafcff', halo: 'rgba(255,109,242,.75)',
      under: 'rgba(255,77,242,.62)', underW: 1.15
    },
    fire: {
      glow: 'rgba(255,110,20,.26)', glowW: 3.2, main: '#ff5a1f', bounced: '#ffb02e',
      hi: 'rgba(255,243,160,.95)', hiW: 0.55, bead: '#fff7c2', halo: 'rgba(255,176,46,.7)',
      inner: '#ff9a1f'
    }
  };
  A.drawDroplets = function (ctx, droplets, t, trail) {
    trail = trail || (UP.Store && UP.Store.state && UP.Store.state.trail) || 'gold';
    const st = TRAIL_STYLES[trail] || TRAIL_STYLES.gold;
    ctx.save();
    ctx.lineCap = 'round';
    // soft glow pass
    for (let i = 0; i < droplets.length; i++) {
      const p = droplets[i];
      const tl = Math.min(0.028, 0.013 + p.r * 0.0024);
      ctx.strokeStyle = st.glow; ctx.lineWidth = p.r * st.glowW;
      ctx.beginPath(); ctx.moveTo(p.x - p.vx * tl, p.y - p.vy * tl); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    // neon: extra magenta ghost pass under the cyan core
    if (st.under) {
      for (let i = 0; i < droplets.length; i++) {
        const p = droplets[i];
        const tl = Math.min(0.034, 0.016 + p.r * 0.003);
        ctx.strokeStyle = st.under; ctx.lineWidth = p.r * st.underW;
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * tl, p.y - p.vy * tl + p.r * 0.38);
        ctx.lineTo(p.x + p.r * 0.2, p.y + p.r * 0.38);
        ctx.stroke();
      }
    }
    // main pass
    for (let i = 0; i < droplets.length; i++) {
      const p = droplets[i];
      const tl = Math.min(0.03, 0.014 + p.r * 0.0026);
      const tx = p.x - p.vx * tl, ty = p.y - p.vy * tl;
      ctx.strokeStyle = p.bounced ? st.bounced : st.main; ctx.lineWidth = p.r * 1.55;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x, p.y); ctx.stroke();
      if (st.inner) {
        ctx.strokeStyle = st.inner; ctx.lineWidth = p.r * 0.85;
        ctx.beginPath(); ctx.moveTo(tx + p.vx * tl * 0.3, ty + p.vy * tl * 0.3); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      if (i % 2 === 0 || p.r > 5) {
        ctx.strokeStyle = st.hi; ctx.lineWidth = Math.max(1.4, p.r * st.hiW);
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(p.x - p.vx * 0.004, p.y - p.vy * 0.004); ctx.stroke();
      }
      // head bead
      ctx.fillStyle = st.bead;
      A.ell(ctx, p.x, p.y, p.r * 0.62, p.r * 0.62, 0); ctx.fill();
      // fire embers
      if (trail === 'fire' && i % 3 === 0) {
        const ph = (t * 9 + i * 1.7) % 1;
        ctx.save(); ctx.globalAlpha = (1 - ph) * 0.85;
        ctx.fillStyle = '#ffe27a';
        A.ell(ctx, p.x - p.vx * 0.012 + Math.sin(i + t * 6) * 5, p.y - p.vy * 0.012 - ph * 16, p.r * 0.24, p.r * 0.24, 0); ctx.fill();
        ctx.restore();
      }
      if (p.bounced) {
        ctx.strokeStyle = st.halo; ctx.lineWidth = 2;
        A.ell(ctx, p.x, p.y, p.r * 1.35, p.r * 1.35, 0); ctx.stroke();
      }
    }
    ctx.restore();
  };

  /* =========================================================
     TRAJECTORY PREVIEW
     ========================================================= */
  A.drawPreview = function (ctx, engine, t, opts) {
    opts = opts || {};
    if (engine.phase === 'won' || engine.phase === 'lost') return null;
    const firing = engine.phase === 'firing' || engine.phase === 'finishing';
    const tr = engine.predictTrajectory(engine.aimAngle, engine.aimPower);
    const eff = engine.effectivePressure();
    const color = '#ff6b3d';
    const hot = '#ffd7a8';
    const pts = tr.points || [];
    if (pts.length < 2) return null;

    /* Only the first ~25% of the launch arc is shown (a bit more with the
       Laser Precision Sight): glowing orange-red dots and a neat arrowhead.
       The landing spot stays a mystery so every level is a genuine skill shot.
       The preview rotates with angle and scales with pressure. */
    const endIdx = Math.max(2, Math.floor((pts.length - 1) * (opts.laser ? 0.38 : 0.25)));
    const dotCount = opts.laser ? 8 : 6;
    const pScale = 0.9 + 0.2 * ((eff - 0.42) / 0.58);
    const alpha = firing ? 0.4 : 1;
    const dots = [];
    for (let i = 1; i <= dotCount; i++) {
      const idx = Math.max(1, Math.min(endIdx, Math.round(i * endIdx / dotCount)));
      const p = pts[idx];
      if (p) dots.push(p);
    }
    if (!dots.length) return null;

    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // small orange nozzle ring at Amit's aim point
    const pulse = 1 + Math.sin(t * 5) * 0.06;
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = color; ctx.lineWidth = 4;
    A.ell(ctx, W.ORIGIN_X, W.ORIGIN_Y, 15 * pulse, 15 * pulse, 0); ctx.stroke();
    ctx.globalAlpha = alpha * 0.22; ctx.fillStyle = color;
    A.ell(ctx, W.ORIGIN_X, W.ORIGIN_Y, 11 * pulse, 11 * pulse, 0); ctx.fill();

    // six compact glowing launch dots
    for (let i = 0; i < dots.length; i++) {
      const p = dots[i];
      const k = (i + 1) / dots.length;
      const rad = (6.8 - i * 0.36) * pScale * (1 + Math.sin(t * 7 - i * 0.7) * 0.06);
      ctx.globalAlpha = alpha * (0.16 + k * 0.14);
      ctx.fillStyle = color;
      A.ell(ctx, p.x, p.y, rad * 2.2, rad * 2.2, 0); ctx.fill();
      ctx.globalAlpha = alpha * 0.98;
      A.ell(ctx, p.x, p.y, rad, rad, 0); ctx.fill();
      ctx.globalAlpha = alpha * 0.9; ctx.fillStyle = hot;
      A.ell(ctx, p.x - rad * 0.2, p.y - rad * 0.24, rad * 0.36, rad * 0.3, 0); ctx.fill();
      ctx.fillStyle = color;
    }

    // neat, small arrowhead at the end of the short arc
    const last = dots[dots.length - 1];
    const prev = dots[Math.max(0, dots.length - 2)];
    let ax = last.x - prev.x, ay = last.y - prev.y;
    const al = Math.hypot(ax, ay);
    if (al > 0.1) {
      ax /= al; ay /= al;
      const px = -ay, py = ax;
      const size = 15 * pScale;
      const tipX = last.x + ax * size * 0.3, tipY = last.y + ay * size * 0.3;
      ctx.globalAlpha = alpha * 0.22; ctx.fillStyle = color;
      A.poly(ctx, [[tipX + ax * 4, tipY + ay * 4], [tipX - ax * size * 1.7 + px * size * 1.3, tipY - ay * size * 1.7 + py * size * 1.3], [tipX - ax * size * 1.7 - px * size * 1.3, tipY - ay * size * 1.7 - py * size * 1.3]]); ctx.fill();
      ctx.globalAlpha = alpha; ctx.fillStyle = color;
      A.poly(ctx, [[tipX, tipY], [tipX - ax * size + px * size * 0.72, tipY - ay * size + py * size * 0.72], [tipX - ax * size - px * size * 0.72, tipY - ay * size - py * size * 0.72]]); ctx.fill();
      ctx.strokeStyle = 'rgba(90,24,8,.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    }

    ctx.restore();
    return { color: color, short: true, pressure: eff, speed: tr.speed };
  };

  /* =========================================================
     WIND ARROWS + VIGNETTE
     ========================================================= */
  A.drawWindArrows = function (ctx, engine, t, themeName) {
    const wind = engine.wind || 0;
    if (Math.abs(wind) < 35) return;
    const dir = wind > 0 ? 1 : -1;
    const night = themeName === 'night';
    const strength = Math.min(1, Math.abs(wind) / 170);
    const span = 1960;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 5; i++) {
      const y = 196 + i * 92 + Math.sin(i * 2.1) * 22;
      let x = ((t * (dir > 0 ? 1 : -1) * (190 + Math.abs(wind) * 1.25) + i * 423 + 160) % span + span) % span - 180;
      if (dir < 0) x = W.W - x;
      const len = 96 + (i % 3) * 38 + strength * 42;
      const a = (night ? 0.26 : 0.3) * (0.55 + strength * 0.45);
      ctx.strokeStyle = (night ? 'rgba(180,215,255,' : 'rgba(255,255,255,') + a.toFixed(3) + ')';
      ctx.lineWidth = 8;
      // curly gust: curved tail + arrow
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + dir * len * 0.33, y - 20, x + dir * len * 0.6, y + 18, x + dir * len, y);
      ctx.stroke();
      const ex = x + dir * len, ey = y;
      ctx.beginPath(); ctx.moveTo(ex - dir * 24, ey - 18); ctx.lineTo(ex, ey); ctx.lineTo(ex - dir * 24, ey + 18); ctx.stroke();
      // small spiral at tail
      ctx.beginPath();
      ctx.arc(x - dir * 6, y - 8, 11, Math.PI * 0.1, Math.PI * 1.45); ctx.stroke();
    }
    ctx.restore();
  };

  A.drawVignette = function (ctx, themeName, ext) {
    const night = themeName === 'night';
    const X0 = ext ? ext.x0 : 0, Y0 = ext ? ext.y0 : 0;
    const X1 = ext ? ext.x1 : W.W, Y1 = ext ? ext.y1 : W.H;
    const g = ctx.createRadialGradient(W.W / 2, W.H * 0.48, W.H * 0.34, W.W / 2, W.H * 0.52, Math.max(W.W * 0.66, (X1 - X0) * 0.52));
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, night ? 'rgba(2,6,22,.46)' : 'rgba(6,22,38,.22)');
    ctx.fillStyle = g; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  };

  /* =========================================================
     PARTICLES
     ========================================================= */
  A.drawParticles = function (ctx, particles) {
    ctx.save();
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.life <= 0) continue;
      const k = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, (p.alpha != null ? p.alpha : 1) * (p.fade === false ? 1 : Math.min(1, k * 2.2))));
      if (p.kind === 'drop') {
        ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx));
        A.ell(ctx, 0, 0, p.size * (0.6 + 0.4 * k), p.size * 0.62, 0);
        ctx.fillStyle = p.color || '#ffd23f'; ctx.fill();
        if (p.stroke !== false) { ctx.strokeStyle = p.strokeColor || 'rgba(19,33,48,.7)'; ctx.lineWidth = 2.4; ctx.stroke(); }
        A.ell(ctx, -p.size * 0.2, -p.size * 0.22, p.size * 0.24, p.size * 0.14, 0); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
      } else if (p.kind === 'ring') {
        ctx.strokeStyle = p.color || 'rgba(255,255,255,.8)'; ctx.lineWidth = (p.lineWidth || 4) * k;
        A.ell(ctx, p.x, p.y, p.size * (1.7 - 0.7 * k), p.size * (1.7 - 0.7 * k) * (p.squash || 1), p.rot || 0); ctx.stroke();
      } else if (p.kind === 'spark' || p.kind === 'star') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.color || '#ffe66d'; ctx.strokeStyle = p.strokeColor || 'rgba(19,33,48,.65)'; ctx.lineWidth = p.kind === 'star' ? 3.5 : 0;
        const s = p.size * (0.5 + 0.5 * k);
        if (p.kind === 'spark') { A.starPath(ctx, 0, 0, s, s * 0.3, 4, 0); ctx.fill(); }
        else { A.starPath(ctx, 0, 0, s, s * 0.48, 5, 0); ctx.fill(); if (ctx.lineWidth > 0) ctx.stroke(); }
      } else if (p.kind === 'confetti') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.color || '#ffd23f';
        A.rr(ctx, -p.size, -p.size * 0.45, p.size * 2, p.size * 0.9, 2); ctx.fill();
      } else if (p.kind === 'plus') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
        ctx.strokeStyle = p.color || '#fff'; ctx.lineWidth = p.size * 0.38; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-p.size, 0); ctx.lineTo(p.size, 0); ctx.moveTo(0, -p.size); ctx.lineTo(0, p.size); ctx.stroke();
      } else if (p.kind === 'text') {
        ctx.translate(p.x, p.y); ctx.scale(p.scale || 1, p.scale || 1);
        ctx.font = '900 ' + (p.size || 30) + 'px ' + A.FONT_DISPLAY; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(12,24,40,.85)'; ctx.lineJoin = 'round'; ctx.strokeText(p.text || '', 0, 0);
        ctx.fillStyle = p.color || '#ffe66d'; ctx.fillText(p.text || '', 0, 0);
      }
      ctx.restore();
    }
    ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
