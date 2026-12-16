/* Urinight Pro — expressive cel-shaded cartoon hero */
(function (root) {
  'use strict';
  const UP = (root.UP = root.UP || {});
  const A = (UP.Art = UP.Art || {});
  const INK = '#132130';

  function limb(ctx, pts, color, tau, outline) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = INK; ctx.lineWidth = tau + (outline || 7) * 2; ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = tau; ctx.stroke();
    // soft core highlight
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = tau * 0.28;
    ctx.beginPath(); ctx.moveTo(pts[0][0] - 3, pts[0][1] - 2);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] - 3, pts[i][1] - 2);
    ctx.stroke();
    ctx.restore();
  }

  function cuff(ctx, from, to, color, tau) {
    const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const mx = to[0] - ux * (tau * 0.42), my = to[1] - uy * (tau * 0.42);
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = tau + 4;
    ctx.beginPath(); ctx.moveTo(mx - ux * 4, my - uy * 4); ctx.lineTo(mx + ux * 4, my + uy * 4); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = tau - 3;
    ctx.beginPath(); ctx.moveTo(mx - ux * 4, my - uy * 4); ctx.lineTo(mx + ux * 4, my + uy * 4); ctx.stroke();
    ctx.restore();
  }

  function hand(ctx, x, y, r, fist) {
    A.ell(ctx, x, y, r, r * 0.96, 0);
    ctx.fillStyle = '#ffd3a8'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
    if (fist) {
      ctx.strokeStyle = 'rgba(145,82,50,.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - r * 0.38, y - r * 0.1); ctx.quadraticCurveTo(x - r * 0.1, y + r * 0.2, x + r * 0.32, y - r * 0.02); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - r * 0.08, y - r * 0.1); ctx.quadraticCurveTo(x + r * 0.15, y + r * 0.2, x + r * 0.5, y + r * 0.08); ctx.stroke();
    }
    A.ell(ctx, x - r * 0.25, y - r * 0.3, r * 0.28, r * 0.18, -0.5); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  }

  function sneaker(ctx, cx, topY, scale, accent) {
    ctx.save();
    ctx.translate(cx, topY); ctx.scale(scale, scale);
    // body
    A.rr(ctx, -34, -2, 68, 34, [16, 20, 12, 12]);
    ctx.fillStyle = '#fbfdff'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    // toe cap
    A.ell(ctx, 22, 20, 18, 12, 0); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    // sole
    A.rr(ctx, -36, 25, 78, 13, 7); ctx.fillStyle = '#dfe8ef'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    A.line(ctx, -26, 31, 34, 31, accent, 4.5);
    // tongue + laces
    A.rr(ctx, -6, -10, 22, 18, 7); ctx.fillStyle = accent; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(2, 1); ctx.lineTo(16, 5); ctx.moveTo(0, 7); ctx.lineTo(15, 11); ctx.stroke();
    // heel patch
    A.rr(ctx, -31, 4, 12, 18, 5); ctx.fillStyle = accent; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    // ankle sock
    A.rr(ctx, -14, -22, 30, 22, 8); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    A.line(ctx, -7, -15, 7, -15, accent, 4); A.line(ctx, -7, -8, 7, -8, accent, 4);
    ctx.restore();
  }

  function sweatDrop(ctx, x, y, s, rot, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.globalAlpha = alpha == null ? 1 : alpha;
    A.dropPath(ctx, 0, 0, s); ctx.fillStyle = '#8fe9ff'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, s * 0.3); ctx.lineJoin = 'round'; ctx.stroke();
    A.ell(ctx, -s * 0.3, s * 0.35, s * 0.24, s * 0.4, 0.2); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
    ctx.restore();
  }

  function foreheadSweat(ctx, t, heavy) {
    const n = heavy ? 4 : 3;
    for (let k = 0; k < n; k++) {
      const phase = ((t * 0.62 + k * 0.31) % 1);
      const startX = 181 + k * 17 + (k % 2) * 4;
      const startY = 343 - k * 3;
      const x = startX - phase * 21 - Math.sin(phase * 4) * 4;
      const y = startY + phase * 34 + phase * phase * 8;
      const alpha = phase < 0.12 ? phase / 0.12 : (phase > 0.78 ? (1 - phase) / 0.22 : 1);
      sweatDrop(ctx, x, y, 7.2 - phase * 1.2, -0.55 - phase * 0.3, alpha);
    }
    // flying beads
    for (let k = 0; k < 2; k++) {
      const p = ((t * 0.75 + k * 0.5 + 0.2) % 1);
      const x = 164 - p * 34 - k * 14;
      const y = 330 + k * 14 + Math.sin(p * Math.PI) * -16 + p * 24;
      ctx.save(); ctx.globalAlpha = (1 - p) * 0.9;
      A.ell(ctx, x, y, 5.5, 4, -0.5); ctx.fillStyle = '#8fe9ff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
    }
  }

  function spiral(ctx, cx, cy, r, rot) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot || 0);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 34; i++) {
      const a = i * 0.46, rr = (i / 34) * r;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.restore();
  }

  function sunglasses(ctx, t, stateTime) {
    const prog = Math.min(1, stateTime / 0.8);
    const drop = A.lerp(-238, 0, A.easeOutBounce(prog));
    ctx.save();
    ctx.translate(218, 386 + drop);
    ctx.rotate(A.lerp(-0.28, 0.02, A.easeOutCubic(prog)));
    // temple arms
    ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-48, -8); ctx.quadraticCurveTo(-68, -8, -78, -4); ctx.stroke();
    ctx.strokeStyle = '#2b3448'; ctx.lineWidth = 6.5; ctx.stroke();
    // bridge
    A.rr(ctx, -11, -11, 24, 12, 6); ctx.fillStyle = '#1a2335'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    // lenses
    const lenses = [[-58, -21, 54, 42], [4, -21, 56, 42]];
    for (let i = 0; i < 2; i++) {
      const l = lenses[i];
      A.rr(ctx, l[0], l[1], l[2], l[3], [18, 18, 22, 22]);
      const g = ctx.createLinearGradient(l[0], l[1], l[0] + l[2], l[1] + l[3]);
      g.addColorStop(0, '#2b3754'); g.addColorStop(0.45, '#101828'); g.addColorStop(1, '#070c15');
      ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.72)';
      ctx.beginPath(); ctx.moveTo(l[0] + 10, l[1] - 2); ctx.lineTo(l[0] + 24, l[1] - 2); ctx.lineTo(l[0] + 6, l[1] + l[3] + 2); ctx.lineTo(l[0] - 8, l[1] + l[3] + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.36)';
      ctx.beginPath(); ctx.moveTo(l[0] + 32, l[1] - 2); ctx.lineTo(l[0] + 39, l[1] - 2); ctx.lineTo(l[0] + 21, l[1] + l[3] + 2); ctx.lineTo(l[0] + 14, l[1] + l[3] + 2); ctx.closePath(); ctx.fill();
      ctx.restore();
      A.rr(ctx, l[0], l[1], l[2], l[3], [18, 18, 22, 22]);
      ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
      // gold rim accent
      A.rr(ctx, l[0] + 5, l[1] + 5, l[2] - 10, l[3] - 10, [14, 14, 18, 18]);
      ctx.strokeStyle = 'rgba(255,206,88,.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    // top bar
    A.rr(ctx, -52, -25, 52, 9, 5); ctx.fillStyle = '#1b2436'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    A.rr(ctx, 10, -25, 52, 9, 5); ctx.fillStyle = '#1b2436'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();

    // glint once they land
    if (prog >= 1) {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 3.2));
      ctx.save(); ctx.globalAlpha = tw; ctx.translate(254, 372); ctx.fillStyle = '#fffbe4';
      A.starPath(ctx, 0, 0, 14, 3.4, 4, 0.2); ctx.fill();
      ctx.translate(-86, 22); A.starPath(ctx, 0, 0, 8, 2.2, 4, 0.5); ctx.fill();
      ctx.restore();
    }
  }

  /**
   * Draw the hero. state: idle | aiming | firing | win | lose
   * opts: { pressure, loseReason, wind }
   */
  A.drawCharacter = function (ctx, state, t, stateTime, opts) {
    opts = opts || {};
    const aim = state === 'aiming';
    const firing = state === 'firing';
    const win = state === 'win';
    const lose = state === 'lose';
    const dry = opts.loseReason === 'dry';
    const pressure = opts.pressure != null ? opts.pressure : 0.75;
    const wind = opts.wind || 0;

    // animation offsets
    let bob = 0, lean = 0, shakeX = 0, shakeY = 0, hipTilt = 0;
    if (state === 'idle') { bob = Math.sin(t * 2.1) * 2.2; lean = Math.sin(t * 1.1) * 0.006; }
    if (aim) { bob = 5 + Math.sin(t * 3.1) * 1.4; lean = 0.024; hipTilt = 0.012; }
    if (firing) { bob = 4 + Math.sin(t * 38) * 1.5 * (0.5 + pressure * 0.5); lean = 0.016; shakeX = Math.sin(t * 47) * 1.4; shakeY = Math.cos(t * 53) * 1.0; }
    if (win) { bob = -Math.abs(Math.sin(t * 4.4)) * 5 - 2; lean = -0.03; }
    if (lose) { bob = dry ? 8 + Math.sin(t * 8) * 2 : 6 + Math.sin(t * 10) * 1.4; lean = dry ? 0.035 : -0.015; shakeX = dry ? 0 : Math.sin(t * 48) * (2.6 * Math.max(0.25, 1 - stateTime * 0.25)); hipTilt = dry ? 0.02 : -0.015; }

    ctx.save();
    ctx.translate(0, 0);

    // floor shadow
    A.ell(ctx, 190, 757, 100, 19, 0); ctx.fillStyle = 'rgba(7,20,36,.27)'; ctx.fill();
    ctx.save(); ctx.translate(shakeX, shakeY);

    /* ---------- back arm (viewer's left) ---------- */
    let armBack, armFront;
    if (win) {
      armBack = [[137, 474], [92, 476], [70, 424]];
      armFront = [[238, 474], [286, 458], [300, 398]];
    } else if (lose) {
      armBack = dry ? [[137, 482], [100, 526], [108, 566]] : [[137, 472], [88, 440], [70, 392]];
      armFront = dry ? [[238, 486], [282, 528], [278, 572]] : [[238, 472], [292, 442], [314, 394]];
    } else {
      // both hands on hips / pockets
      armBack = [[138, 474], [104, 512], [134, 540]];
      armFront = [[240, 474], [276, 504], [258, 538]];
    }
    limb(ctx, armBack, '#ff6b4a', 27);
    cuff(ctx, armBack[1], armBack[2], '#ffe7cf', 27);
    if (lose && !dry) hand(ctx, armBack[2][0] - 4, armBack[2][1] - 6, 19, false);
    else if (win) hand(ctx, armBack[2][0], armBack[2][1] - 4, 19, true);
    else if (!dry) hand(ctx, armBack[2][0] + 4, armBack[2][1] + 4, 17, true);
    else hand(ctx, armBack[2][0] + 2, armBack[2][1] + 14, 17, false);

    /* ---------- legs ---------- */
    // back leg
    limb(ctx, [[164, 604], [158, 668], [170, 724]], '#f6bd92', 32);
    // front leg (slight forward)
    limb(ctx, [[214, 606], [224, 670], [222, 722]], '#ffd0a5', 34);
    // leg shading line
    ctx.strokeStyle = 'rgba(190,120,76,.35)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(172, 622); ctx.lineTo(182, 666); ctx.stroke();

    // sneakers
    sneaker(ctx, 160, 714, 0.96, '#ff6b4a');
    sneaker(ctx, 230, 710, 1.04, '#ff6b4a');

    /* ---------- shorts ---------- */
    ctx.save();
    ctx.translate(194, 556); ctx.rotate(hipTilt); ctx.translate(-194, -556);
    // back short leg
    A.rr(ctx, 133, 560, 60, 62, [10, 8, 14, 14]);
    ctx.fillStyle = '#275385'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    // front short leg
    A.rr(ctx, 190, 560, 64, 64, [8, 10, 14, 14]);
    ctx.fillStyle = '#2d5e95'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    // hip part
    A.rr(ctx, 136, 526, 114, 50, [18, 18, 12, 12]);
    const sg = ctx.createLinearGradient(136, 526, 250, 576);
    sg.addColorStop(0, '#3f74ad'); sg.addColorStop(0.55, '#2d5e95'); sg.addColorStop(1, '#234c7c');
    ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    // waistband + drawstring
    A.line(ctx, 148, 536, 238, 536, 'rgba(255,255,255,.3)', 4);
    ctx.strokeStyle = '#ffe7cf'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(202, 538); ctx.quadraticCurveTo(198, 550, 204, 558 + Math.sin(t * 3.4) * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(214, 538); ctx.quadraticCurveTo(218, 548, 214, 555 + Math.cos(t * 3) * 2); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(202, 538); ctx.quadraticCurveTo(198, 550, 204, 558 + Math.sin(t * 3.4) * 2); ctx.stroke();
    // pocket seam + fold highlights
    ctx.strokeStyle = 'rgba(255,255,255,.24)'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(146, 550); ctx.quadraticCurveTo(160, 574, 152, 600); ctx.stroke();
    ctx.strokeStyle = 'rgba(10,28,52,.35)'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(236, 556); ctx.quadraticCurveTo(240, 586, 232, 612); ctx.stroke();
    // cuff folds
    A.line(ctx, 143, 604, 180, 603, 'rgba(255,255,255,.3)', 4.5);
    A.line(ctx, 200, 606, 244, 604, 'rgba(255,255,255,.3)', 4.5);
    ctx.restore();

    /* ---------- upper body group ---------- */
    ctx.save();
    ctx.translate(194, 600); ctx.rotate(lean); ctx.translate(-194, -600 + bob);

    // hood bunched behind neck
    A.ell(ctx, 154, 452, 38, 27, -0.35);
    ctx.fillStyle = '#e04f38'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    A.ell(ctx, 166, 444, 20, 11, -0.3); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();

    // torso hoodie
    const torso = new Path2D();
    torso.moveTo(134, 546); torso.bezierCurveTo(118, 520, 120, 474, 138, 456);
    torso.quadraticCurveTo(160, 438, 198, 440); torso.quadraticCurveTo(234, 438, 252, 462);
    torso.bezierCurveTo(264, 486, 256, 524, 246, 548);
    torso.quadraticCurveTo(224, 558, 194, 552); torso.quadraticCurveTo(160, 556, 134, 546); torso.closePath();
    const tg = ctx.createLinearGradient(128, 440, 256, 552);
    tg.addColorStop(0, '#ff8a63'); tg.addColorStop(0.4, '#ff6b4a'); tg.addColorStop(1, '#de4a35');
    ctx.fillStyle = tg; ctx.fill(torso);
    ctx.save(); ctx.clip(torso);
    // cel shade right
    ctx.fillStyle = 'rgba(170,42,26,.34)';
    ctx.beginPath(); ctx.moveTo(224, 438); ctx.bezierCurveTo(232, 484, 226, 522, 210, 560); ctx.lineTo(270, 560); ctx.lineTo(270, 430); ctx.closePath(); ctx.fill();
    // cel highlight left
    ctx.fillStyle = 'rgba(255,190,150,.4)';
    ctx.beginPath(); ctx.moveTo(142, 460); ctx.bezierCurveTo(132, 482, 136, 504, 148, 516); ctx.lineTo(156, 508); ctx.bezierCurveTo(146, 494, 148, 476, 158, 462); ctx.closePath(); ctx.fill();
    // waistband rib
    ctx.fillStyle = 'rgba(170,42,26,.35)'; ctx.fillRect(128, 538, 130, 18);
    ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 3;
    for (let x = 140; x < 252; x += 12) { ctx.beginPath(); ctx.moveTo(x, 541); ctx.lineTo(x, 551); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.lineJoin = 'round'; ctx.stroke(torso);

    // kangaroo pocket
    const pocket = new Path2D();
    pocket.moveTo(166, 504); pocket.lineTo(236, 504); pocket.lineTo(242, 542);
    pocket.quadraticCurveTo(208, 550, 158, 543); pocket.closePath();
    ctx.fillStyle = 'rgba(190,56,38,.45)'; ctx.fill(pocket);
    ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.lineJoin = 'round'; ctx.stroke(pocket);
    ctx.strokeStyle = 'rgba(255,170,130,.5)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(170, 512); ctx.lineTo(232, 512); ctx.stroke();
    // shoulder seam hints
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(153, 462); ctx.quadraticCurveTo(160, 476, 160, 494); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(244, 470); ctx.quadraticCurveTo(238, 484, 238, 496); ctx.stroke();

    // neck
    A.rr(ctx, 193, 432, 38, 34, 12); ctx.fillStyle = '#f4b688'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = 'rgba(160,90,56,.26)'; A.rr(ctx, 193, 432, 38, 14, 10); ctx.fill();

    // drawstrings
    const sway = Math.sin(t * 3.6) * 5 + A.clamp(wind / 30, -8, 8) + (firing ? Math.sin(t * 34) * 3 : 0);
    ctx.strokeStyle = INK; ctx.lineWidth = 8.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(204, 452); ctx.quadraticCurveTo(200 + sway * 0.4, 478, 198 + sway, 498); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(222, 452); ctx.quadraticCurveTo(224 + sway * 0.3, 476, 228 + sway * 0.9, 492); ctx.stroke();
    ctx.strokeStyle = '#fff0dc'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(204, 452); ctx.quadraticCurveTo(200 + sway * 0.4, 478, 198 + sway, 498); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(222, 452); ctx.quadraticCurveTo(224 + sway * 0.3, 476, 228 + sway * 0.9, 492); ctx.stroke();
    A.ell(ctx, 198 + sway, 501, 5, 7, 0); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    A.ell(ctx, 228 + sway * 0.9, 495, 5, 7, 0); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();

    /* ---------- head ---------- */
    ctx.save();
    const headTilt = win ? -0.035 : (aim || firing ? 0.025 : (lose ? -0.02 : 0.01));
    ctx.translate(206, 440); ctx.rotate(headTilt); ctx.translate(-206, -440);

    // ear (back side)
    A.ell(ctx, 148, 398, 17, 21, -0.15); ctx.fillStyle = '#f6bd92'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    A.ell(ctx, 148, 399, 7, 10, -0.2); ctx.fillStyle = 'rgba(160,86,54,.38)'; ctx.fill();

    // head base
    A.ell(ctx, 208, 393, 65, 68, 0);
    const hg = ctx.createLinearGradient(150, 330, 270, 455);
    hg.addColorStop(0, '#ffe0bc'); hg.addColorStop(0.55, '#ffd0a4'); hg.addColorStop(1, '#efb082');
    ctx.fillStyle = hg; ctx.fill();
    ctx.save(); ctx.clip();
    // jaw cel shade
    ctx.fillStyle = 'rgba(196,118,74,.28)';
    ctx.beginPath(); ctx.moveTo(176, 436); ctx.quadraticCurveTo(220, 470, 274, 420); ctx.lineTo(280, 470); ctx.lineTo(170, 470); ctx.closePath(); ctx.fill();
    // forehead highlight
    ctx.fillStyle = 'rgba(255,255,255,.26)';
    A.ell(ctx, 192, 356, 30, 14, -0.4); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.stroke();

    // nose (3/4 view, poking right)
    A.ell(ctx, 275, 400, 15, 12, 0.1); ctx.fillStyle = '#ffd0a4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
    // cheek blush
    A.ell(ctx, 250, 417, 14, 8, -0.1); ctx.fillStyle = 'rgba(255,120,110,.35)'; ctx.fill();
    A.ell(ctx, 183, 416, 11, 7, -0.1); ctx.fillStyle = 'rgba(255,120,110,.26)'; ctx.fill();

    // freckles
    ctx.fillStyle = 'rgba(160,86,54,.6)';
    for (const p of [[252, 401], [260, 407], [244, 404], [177, 399], [184, 404]]) { A.ell(ctx, p[0], p[1], 2.2, 2.2, 0); ctx.fill(); }

    // hair quiff
    const hair = new Path2D();
    hair.moveTo(147, 389); hair.bezierCurveTo(132, 354, 148, 322, 182, 318);
    hair.lineTo(190, 294); hair.lineTo(210, 314); hair.lineTo(236, 296); hair.lineTo(244, 320);
    hair.bezierCurveTo(266, 322, 280, 342, 274, 368);
    hair.bezierCurveTo(260, 344, 226, 336, 196, 348); hair.bezierCurveTo(174, 356, 160, 370, 156, 394);
    hair.quadraticCurveTo(149, 398, 147, 389); hair.closePath();
    const hairG = ctx.createLinearGradient(150, 300, 270, 380);
    hairG.addColorStop(0, '#7b4b30'); hairG.addColorStop(0.5, '#5c3623'); hairG.addColorStop(1, '#452718');
    ctx.fillStyle = hairG; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.lineJoin = 'round'; ctx.stroke(hair);
    // hair highlights
    ctx.strokeStyle = 'rgba(220,160,105,.55)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(176, 334); ctx.quadraticCurveTo(200, 316, 226, 324); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(240, 326); ctx.quadraticCurveTo(256, 332, 262, 346); ctx.stroke();
    // sideburn
    A.poly(ctx, [[153, 374], [161, 390], [158, 404], [148, 392]]); ctx.fillStyle = '#573321'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
    // eyebrow/lens stickers? no.

    /* ---------- face expressions ---------- */
    if (win) {
      // brows above shades
      ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(173, 360); ctx.quadraticCurveTo(188, 350, 204, 354); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(224, 352); ctx.quadraticCurveTo(240, 344, 257, 352); ctx.stroke();
      // confident smirk with gold tooth glint
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(206, 431); ctx.quadraticCurveTo(228, 440, 248, 426); ctx.quadraticCurveTo(255, 420, 257, 413); ctx.stroke();
      ctx.fillStyle = '#ffffff'; A.rr(ctx, 238, 429, 9, 7, 2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      // subtle lower lip
      ctx.strokeStyle = 'rgba(140,74,48,.6)'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(222, 440); ctx.quadraticCurveTo(234, 443, 244, 439); ctx.stroke();
      // shades
      sunglasses(ctx, t, stateTime);
    } else if (lose) {
      if (dry) {
        // dizzy spiral eyes
        spiral(ctx, 187, 388, 22, t * 4);
        spiral(ctx, 239, 387, 23, -t * 4);
        // droopy brows
        ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(169, 364); ctx.quadraticCurveTo(183, 359, 200, 370); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(222, 370); ctx.quadraticCurveTo(240, 358, 256, 365); ctx.stroke();
        // wobbly mouth
        ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(202, 432); ctx.quadraticCurveTo(214, 422, 224, 432); ctx.quadraticCurveTo(234, 442, 246, 430); ctx.stroke();
        // tired sweat
        foreheadSweat(ctx, t, false);
      } else {
        // wide-eyed shock
        // raised brows
        ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(166, 354); ctx.quadraticCurveTo(182, 342, 202, 352); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(220, 348); ctx.quadraticCurveTo(240, 338, 258, 350); ctx.stroke();
        // huge eyes
        for (const e of [[187, 388, 22, 26, 194, 389, 5.3], [239, 388, 23, 27, 246, 390, 5.6]]) {
          A.ell(ctx, e[0], e[1], e[2], e[3], 0); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
          A.ell(ctx, e[4], e[5], e[6], e[6] * 1.1, 0); ctx.fillStyle = INK; ctx.fill();
          A.ell(ctx, e[4] - 2.2, e[5] - 2.6, 2.2, 2.2, 0); ctx.fillStyle = '#ffffff'; ctx.fill();
        }
        // stress marks under eyes
        ctx.strokeStyle = 'rgba(145,80,52,.65)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(174, 422); ctx.lineTo(184, 419); ctx.moveTo(248, 421); ctx.lineTo(258, 425); ctx.stroke();
        // giant O mouth
        A.ell(ctx, 226, 436, 17, 22, 0.05); ctx.fillStyle = '#5a1e2e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
        ctx.save(); A.ell(ctx, 226, 436, 12, 17, 0.05); ctx.clip();
        A.ell(ctx, 226, 449, 11, 8, 0.05); ctx.fillStyle = '#ff7a8a'; ctx.fill();
        A.ell(ctx, 226, 423, 10, 5, 0.05); ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.restore();
        // shock lines
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(122, 330); ctx.lineTo(108, 312); ctx.moveTo(142, 314); ctx.lineTo(136, 292); ctx.moveTo(274, 320); ctx.lineTo(290, 304); ctx.stroke();
        // flying sweat drops
        for (let k = 0; k < 5; k++) {
          const p = ((t * 0.85 + k * 0.23) % 1);
          const ang = -2.5 + k * 0.65;
          const d = 76 + p * 46;
          sweatDrop(ctx, 208 + Math.cos(ang) * d, 388 + Math.sin(ang) * d - 10, 6.5, ang + 1.3, (1 - p) * 0.95);
        }
      }
    } else {
      // idle / aiming / firing
      const aiming = aim || firing;
      // eyebrows
      ctx.strokeStyle = INK; ctx.lineWidth = aiming ? 8.5 : 7.5; ctx.lineCap = 'round';
      if (aim) {
        ctx.beginPath(); ctx.moveTo(169, 366); ctx.lineTo(198, 375); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(221, 368); ctx.lineTo(254, 377); ctx.stroke();
      } else if (firing) {
        ctx.beginPath(); ctx.moveTo(168, 360); ctx.lineTo(199, 372); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(220, 366); ctx.lineTo(256, 372); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(170, 365); ctx.quadraticCurveTo(184, 357, 201, 363); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(220, 363); ctx.quadraticCurveTo(238, 355, 255, 363); ctx.stroke();
      }

      if (aim) {
        // back eye squeezed shut (focused)
        ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(171, 389); ctx.quadraticCurveTo(186, 392, 199, 382); ctx.stroke();
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(163, 386); ctx.lineTo(171, 389); ctx.moveTo(164, 396); ctx.lineTo(172, 393); ctx.stroke();
        // front eye narrowed, locked on target
        ctx.save();
        ctx.beginPath(); ctx.rect(216, 376, 44, 23); ctx.clip();
        A.ell(ctx, 237, 386, 16, 18, 0); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
        A.ell(ctx, 245, 388, 6.8, 7.6, 0); ctx.fillStyle = '#3a2518'; ctx.fill();
        A.ell(ctx, 243, 385, 2.4, 2.4, 0); ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.restore();
        // heavy concentrating eyelid
        ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(219, 380); ctx.lineTo(256, 385); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(257, 384); ctx.lineTo(263, 388); ctx.moveTo(255, 391); ctx.lineTo(261, 395); ctx.stroke();
        // puffed cheek
        A.ell(ctx, 250, 421, 16, 13, 0.1); ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(250, 421, 10, 3.4, 4.4); ctx.stroke();
        // tight concentrating mouth
        ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(216, 432); ctx.quadraticCurveTo(224, 428, 232, 432); ctx.stroke();
        // brow sweat
        ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(176, 346); ctx.lineTo(184, 349); ctx.stroke();
        foreheadSweat(ctx, t, false);
      } else if (firing) {
        // back eye squinted shut, front eye wide and determined
        ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(171, 390); ctx.quadraticCurveTo(186, 394, 199, 382); ctx.stroke();
        A.ell(ctx, 238, 387, 16.5, 19, 0); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
        A.ell(ctx, 246, 388, 7.4, 8.4, 0); ctx.fillStyle = '#3a2518'; ctx.fill();
        A.ell(ctx, 243.5, 384.5, 2.6, 2.6, 0); ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(220, 378); ctx.lineTo(256, 379); ctx.stroke();
        // determined open mouth with gritted teeth
        A.ell(ctx, 229, 434, 15, 12, 0.05); ctx.fillStyle = '#5a1e2e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
        ctx.save(); A.ell(ctx, 229, 434, 15, 12, 0.05); ctx.clip();
        A.rr(ctx, 214, 423, 31, 9, 3); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
        // cheek puff bump
        A.ell(ctx, 253, 420, 15, 12, 0.1); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
        foreheadSweat(ctx, t, true);
      } else {
        // idle default: relaxed, confident, half-lidded cool eyes
        // back eye
        A.ell(ctx, 187, 387, 14.5, 17.5, 0); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
        A.ell(ctx, 192, 390, 6.8, 7.8, 0); ctx.fillStyle = '#3a2518'; ctx.fill(); A.ell(ctx, 190, 387, 2.3, 2.3, 0); ctx.fillStyle = '#ffffff'; ctx.fill();
        // front eye
        A.ell(ctx, 237, 386, 16, 18.5, 0); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
        A.ell(ctx, 243, 389, 7.3, 8.4, 0); ctx.fillStyle = '#3a2518'; ctx.fill(); A.ell(ctx, 241, 386, 2.5, 2.5, 0); ctx.fillStyle = '#ffffff'; ctx.fill();
        // relaxed upper lids
        ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(173, 380); ctx.lineTo(201, 380); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(221, 378); ctx.lineTo(253, 379); ctx.stroke();
        // little smirk
        ctx.beginPath(); ctx.moveTo(210, 427); ctx.quadraticCurveTo(230, 436, 251, 423); ctx.stroke();
        ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(251, 423); ctx.quadraticCurveTo(257, 421, 258, 416); ctx.stroke();
      }
    }
    ctx.restore(); /* end head tilt */

    /* ---------- front arm ---------- */
    limb(ctx, armFront, '#ff7a57', 28);
    cuff(ctx, armFront[1], armFront[2], '#ffe7cf', 28);
    // sleeve shade
    ctx.strokeStyle = 'rgba(170,42,26,.25)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(armFront[0][0] + 3, armFront[0][1] + 8); ctx.lineTo(armFront[1][0] + 1, armFront[1][1] + 8); ctx.stroke();
    if (win) hand(ctx, armFront[2][0] + 2, armFront[2][1] - 4, 20, true);
    else if (lose && !dry) hand(ctx, armFront[2][0] + 4, armFront[2][1] - 5, 20, false);
    else if (lose) hand(ctx, armFront[2][0] + 2, armFront[2][1] + 14, 18, false);
    else hand(ctx, armFront[2][0] - 1, armFront[2][1] + 5, 18, true);

    ctx.restore(); /* end upper body group */

    ctx.restore();
  };
})(typeof window !== 'undefined' ? window : globalThis);
