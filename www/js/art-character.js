/* Urinight Pro — "Amit Edition" hero: caricature of Amit with unlockable outfits */
(function (root) {
  'use strict';
  const UP = (root.UP = root.UP || {});
  const A = (UP.Art = UP.Art || {});
  const INK = '#132130';

  const SKIN = {
    base: '#c98d5f', light: '#e4b183', shade: '#9d6841', deep: '#7c4e2e',
    line: 'rgba(112,62,34,.62)', blush: 'rgba(214,96,74,.32)'
  };
  const HAIR_DARK = '#111319';
  const HAIR_MID = '#232733';
  const HAIR_HI = 'rgba(126,140,174,.52)';

  function limb(ctx, pts, color, tau, outline) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = INK; ctx.lineWidth = tau + (outline || 7) * 2; ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = tau; ctx.stroke();
    // soft core highlight
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = tau * 0.26;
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

  function hand(ctx, x, y, r, fist, thumbUp) {
    ctx.save();
    if (thumbUp) {
      // raised thumb for the winning fist-pump
      A.rr(ctx, x - r * 0.72, y - r * 1.62, r * 0.58, r * 1.2, r * 0.28);
      ctx.fillStyle = SKIN.base; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
      A.ell(ctx, x - r * 0.58, y - r * 1.45, r * 0.16, r * 0.2, -0.2);
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill();
    }
    A.ell(ctx, x, y, r, r * 0.96, 0);
    const hg = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    hg.addColorStop(0, SKIN.light); hg.addColorStop(0.55, SKIN.base); hg.addColorStop(1, SKIN.shade);
    ctx.fillStyle = hg; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
    if (fist) {
      ctx.strokeStyle = SKIN.line; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - r * 0.38, y - r * 0.1); ctx.quadraticCurveTo(x - r * 0.1, y + r * 0.2, x + r * 0.32, y - r * 0.02); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - r * 0.08, y - r * 0.1); ctx.quadraticCurveTo(x + r * 0.15, y + r * 0.2, x + r * 0.5, y + r * 0.08); ctx.stroke();
    }
    A.ell(ctx, x - r * 0.25, y - r * 0.3, r * 0.28, r * 0.18, -0.5); ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.fill();
    ctx.restore();
  }

  /* red-and-white sneakers */
  function sneaker(ctx, cx, topY, scale) {
    ctx.save();
    ctx.translate(cx, topY); ctx.scale(scale, scale);
    // body
    A.rr(ctx, -34, -2, 68, 34, [16, 20, 12, 12]);
    ctx.fillStyle = '#fbfdff'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    // red toe cap
    A.ell(ctx, 22, 18, 18, 13, 0); ctx.fillStyle = '#e93a2c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    A.ell(ctx, 26, 13, 7, 4, -0.3); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
    // sole
    A.rr(ctx, -36, 25, 78, 13, 7); ctx.fillStyle = '#e8eef4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    A.line(ctx, -26, 31, 34, 31, '#e93a2c', 4.5);
    // tongue
    A.rr(ctx, -6, -10, 22, 18, 7); ctx.fillStyle = '#e93a2c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    // laces
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(2, 1); ctx.lineTo(16, 5); ctx.moveTo(0, 7); ctx.lineTo(15, 11); ctx.stroke();
    // heel patch
    A.rr(ctx, -31, 4, 12, 18, 5); ctx.fillStyle = '#e93a2c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    // ankle sock
    A.rr(ctx, -14, -22, 30, 22, 8); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    A.line(ctx, -7, -15, 7, -15, '#e93a2c', 4); A.line(ctx, -7, -8, 7, -8, '#e93a2c', 4);
    ctx.restore();
  }

  /* baseball cap for the Champion outfit */
  function drawCap(ctx, cx, cy, sc, col) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
    ctx.beginPath();
    ctx.moveTo(-34, 8); ctx.quadraticCurveTo(-38, -22, -6, -28);
    ctx.quadraticCurveTo(24, -34, 34, -6); ctx.quadraticCurveTo(36, 4, 30, 8);
    ctx.closePath();
    const g = ctx.createLinearGradient(-30, -28, 30, 8);
    g.addColorStop(0, col[0]); g.addColorStop(0.6, col[1]); g.addColorStop(1, col[2]);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
    /* brim */
    ctx.beginPath(); ctx.moveTo(-30, 4); ctx.quadraticCurveTo(0, 16, 44, 2);
    ctx.quadraticCurveTo(46, 12, 38, 14); ctx.quadraticCurveTo(-2, 26, -34, 12);
    ctx.closePath(); ctx.fillStyle = col[2]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    /* button + seam */
    A.ell(ctx, 0, -28, 4, 4, 0); ctx.fillStyle = col[2]; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(-2, -8, 0, 6); ctx.stroke();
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
    const n = heavy ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const phase = ((t * 0.62 + k * 0.27) % 1);
      const startX = 168 + k * 15 + (k % 2) * 4;
      const startY = 342 + (k % 2) * 4;
      const x = startX - phase * 20 - Math.sin(phase * 4) * 4;
      const y = startY + phase * 32 + phase * phase * 8;
      const alpha = phase < 0.12 ? phase / 0.12 : (phase > 0.78 ? (1 - phase) / 0.22 : 1);
      sweatDrop(ctx, x, y, 7 - phase * 1.2, -0.55 - phase * 0.3, alpha);
    }
    for (let k = 0; k < 2; k++) {
      const p = ((t * 0.75 + k * 0.5 + 0.2) % 1);
      const x = 154 - p * 34 - k * 14;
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

  /* ---------- black pixel "deal with it" sunglasses ---------- */
  function pixelSunglasses(ctx, t, stateTime) {
    const prog = Math.min(1, stateTime / 0.72);
    const drop = A.lerp(-212, 0, A.easeOutBounce(prog));
    ctx.save();
    ctx.translate(212, 388 + drop);
    ctx.rotate(A.lerp(-0.24, 0.015, A.easeOutCubic(prog)));

    function px(x, y, w, h, color) {
      ctx.fillStyle = color || '#0a0c12';
      ctx.fillRect(x, y, w, h);
    }
    // stepped pixel lenses (left / right)
    const lens = function (ox) {
      px(ox, -14, 4, 34, '#0a0c12');
      px(ox + 4, -20, 36, 42, '#0a0c12');
      px(ox + 40, -14, 4, 32, '#0a0c12');
      px(ox + 6, -16, 14, 6, '#2b3140');
      px(ox + 6, -10, 6, 10, '#3b4457');
      // bright pixel glint
      px(ox + 10, 0, 8, 8, '#e8f4ff');
      px(ox + 18, -8, 6, 6, 'rgba(232,244,255,.75)');
    };
    lens(-52);
    lens(8);
    // bridge + temples
    px(-8, -18, 16, 10, '#0a0c12');
    px(-64, -16, 12, 8, '#0a0c12');
    px(52, -16, 12, 8, '#0a0c12');
    // subtle rim highlight row
    ctx.fillStyle = 'rgba(255,255,255,.14)';
    ctx.fillRect(-46, -22, 36, 3); ctx.fillRect(14, -22, 36, 3);
    ctx.restore();

    // glint once they land
    if (prog >= 1) {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 3.2));
      ctx.save(); ctx.globalAlpha = tw; ctx.translate(250, 374); ctx.fillStyle = '#fffbe4';
      A.starPath(ctx, 0, 0, 14, 3.4, 4, 0.2); ctx.fill();
      ctx.translate(-86, 20); A.starPath(ctx, 0, 0, 8, 2.2, 4, 0.5); ctx.fill();
      ctx.restore();
    }
  }

  /* ---------- outfit palettes ---------- */
  function outfitPalette(id) {
    if (id === 'golden') {
      return {
        id: 'golden', crown: true, bubble: false, suit: false,
        jacket: ['#fff0a0', '#ffcb2f', '#dc9312'], jacketShade: 'rgba(150,88,0,.34)',
        jacketLight: 'rgba(255,252,214,.58)', jacketStroke: INK,
        tee: '#fff6e8', teeShade: 'rgba(150,110,30,.22)', sleeve: '#f2b21f',
        cuffCol: '#ffe27a', joggers: ['#3a2f55', '#2a2142', '#1d1730'], jogLight: 'rgba(255,220,140,.25)'
      };
    }
    if (id === 'astronaut') {
      return {
        id: 'astronaut', crown: false, bubble: true, suit: true,
        jacket: ['#ffffff', '#e6eef7', '#b4c5d8'], jacketShade: 'rgba(66,100,134,.3)',
        jacketLight: 'rgba(255,255,255,.75)', jacketStroke: INK,
        tee: '#ff7a3c', teeShade: 'rgba(160,60,10,.25)', sleeve: '#eef4fa',
        cuffCol: '#ffb02e', joggers: ['#dfe8f2', '#bccbdc', '#94a7bd'], jogLight: 'rgba(255,255,255,.5)'
      };
    }
    if (id === 'champion') {
      return {
        id: 'champion', crown: false, bubble: false, suit: false, cap: true,
        jacket: ['#ffb3a8', '#e8402a', '#a31f12'], jacketShade: 'rgba(90,10,0,.35)',
        jacketLight: 'rgba(255,214,180,.5)', jacketStroke: INK,
        tee: '#ffe9c2', teeShade: 'rgba(150,90,20,.22)', sleeve: '#d63a24',
        cuffCol: '#ffd23f', joggers: ['#2c2f3a', '#22242e', '#161820'], jogLight: 'rgba(255,220,140,.22)'
      };
    }
    return {
      id: 'olive', crown: false, bubble: false, suit: false,
      jacket: ['#aebd5e', '#7f8f3f', '#56642a'], jacketShade: 'rgba(38,50,10,.38)',
      jacketLight: 'rgba(219,238,146,.45)', jacketStroke: INK,
      tee: '#ef4a35', teeShade: 'rgba(136,22,14,.32)', sleeve: '#7f8f3f',
      cuffCol: '#9aaa52', joggers: ['#343d4d', '#242c3a', '#171d28'], jogLight: 'rgba(180,205,235,.22)'
    };
  }

  /* ---------- rudraksha bead necklace ---------- */
  function rudrakshaNecklace(ctx) {
    const beads = [[169, 461], [178, 467], [189, 471], [201, 473], [213, 471], [223, 466], [231, 459]];
    ctx.save();
    // thread
    ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(beads[0][0], beads[0][1]);
    for (let i = 1; i < beads.length; i++) ctx.lineTo(beads[i][0], beads[i][1]);
    ctx.stroke();
    for (let i = 0; i < beads.length; i++) {
      const b = beads[i];
      A.ell(ctx, b[0], b[1], 6.2, 6.6, 0.2 * (i - 3));
      ctx.fillStyle = '#7d4c23'; ctx.fill();
      ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2.6; ctx.stroke();
      // carved ridges
      ctx.strokeStyle = 'rgba(42,22,8,.65)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(b[0] - 2, b[1] - 4); ctx.lineTo(b[0] - 2, b[1] + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b[0] + 2, b[1] - 4); ctx.lineTo(b[0] + 2, b[1] + 4); ctx.stroke();
      A.ell(ctx, b[0] - 2, b[1] - 2.4, 1.6, 1.4, -0.4); ctx.fillStyle = 'rgba(255,214,150,.55)'; ctx.fill();
    }
    ctx.restore();
  }

  /* ---------- crown for Golden King Amit ---------- */
  function crown(ctx, t, stateTime) {
    const wob = Math.sin((t || 0) * 2.4) * 0.02;
    ctx.save();
    ctx.translate(214, 276); ctx.rotate(-0.12 + wob); ctx.translate(-214, -276);
    A.poly(ctx, [[160, 306], [166, 252], [188, 274], [210, 238], [232, 274], [256, 250], [262, 306]]);
    const g = ctx.createLinearGradient(160, 240, 262, 306);
    g.addColorStop(0, '#fff6b0'); g.addColorStop(0.45, '#ffd23f'); g.addColorStop(1, '#f09a0a');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke();
    // band
    A.rr(ctx, 158, 294, 106, 18, 8); ctx.fillStyle = '#ffb81f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    // jewels
    const gems = [[178, 302, '#ff5d6c'], [210, 303, '#39f5ff'], [242, 302, '#7dff9e']];
    gems.forEach(function (gm) {
      A.ell(ctx, gm[0], gm[1], 6, 6, 0); ctx.fillStyle = gm[2]; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      A.ell(ctx, gm[0] - 1.8, gm[1] - 2, 1.8, 1.6, 0); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
    });
    // ball tips
    [[166, 250], [210, 236], [256, 248]].forEach(function (tp) {
      A.ell(ctx, tp[0], tp[1], 7, 7, 0); ctx.fillStyle = '#ffe27a'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
    });
    ctx.restore();
  }

  /* ---------- hair (voluminous wavy black top, faded sides) ---------- */
  function drawHair(ctx, back) {
    if (back) {
      // back volume peeking behind the crown of the head
      A.ell(ctx, 198, 312, 84, 58, -0.08);
      ctx.fillStyle = '#0c0e13'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.stroke();
      return;
    }
    const hair = new Path2D();
    hair.moveTo(147, 364);
    hair.bezierCurveTo(130, 344, 140, 318, 160, 308);
    hair.bezierCurveTo(146, 288, 164, 262, 192, 268);
    hair.bezierCurveTo(196, 244, 230, 238, 250, 256);
    hair.bezierCurveTo(266, 240, 292, 254, 294, 278);
    hair.bezierCurveTo(308, 292, 300, 318, 282, 328);
    hair.bezierCurveTo(288, 344, 278, 360, 264, 366);
    hair.bezierCurveTo(256, 346, 240, 334, 214, 334);
    hair.bezierCurveTo(190, 334, 172, 344, 162, 364);
    // messy tuft at the front-left temple
    hair.quadraticCurveTo(154, 372, 147, 364);
    hair.closePath();
    const hg = ctx.createLinearGradient(146, 250, 296, 366);
    hg.addColorStop(0, '#2b3040'); hg.addColorStop(0.45, '#151821'); hg.addColorStop(1, '#08090e');
    ctx.fillStyle = hg; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.lineJoin = 'round'; ctx.stroke(hair);

    // sweeping wavy highlights
    ctx.save();
    ctx.strokeStyle = HAIR_HI; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(174, 302); ctx.bezierCurveTo(188, 276, 218, 262, 246, 276); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(252, 272); ctx.bezierCurveTo(272, 274, 284, 288, 286, 306); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(162, 322); ctx.bezierCurveTo(172, 308, 190, 304, 206, 312); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,176,214,.3)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(200, 286); ctx.bezierCurveTo(222, 276, 242, 286, 252, 304); ctx.stroke();
    // extra wavy lock lines
    ctx.strokeStyle = 'rgba(4,5,9,.6)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(190, 290); ctx.quadraticCurveTo(206, 268, 230, 272); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(250, 292); ctx.quadraticCurveTo(270, 284, 282, 300); ctx.stroke();
    ctx.restore();

    // short faded sides (cropped taper) + sideburn
    ctx.save();
    ctx.fillStyle = 'rgba(20,18,22,.5)';
    A.poly(ctx, [[146, 344], [154, 352], [156, 372], [149, 378], [143, 362]]); ctx.fill();
    A.poly(ctx, [[268, 348], [279, 344], [281, 364], [274, 376], [266, 368]]); ctx.fill();
    // little messy spike on top
    A.poly(ctx, [[214, 256], [224, 230], [236, 256]]); ctx.fillStyle = '#12141b'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }

  /* ---------- face: brows with slit, mustache, soul patch ---------- */
  function drawBrows(ctx, mode) {
    // viewer-left brow is Amit's right brow and carries the stylised slit/notch
    ctx.save();
    ctx.fillStyle = '#15171f'; ctx.strokeStyle = '#15171f'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    let lPts, rPts;
    if (mode === 'win') {
      lPts = [[164, 359], [192, 350], [202, 354], [196, 363], [168, 367]];
      rPts = [[222, 352], [236, 345], [254, 348], [258, 356], [238, 355], [226, 361]];
    } else if (mode === 'furrow') {
      lPts = [[163, 356], [186, 359], [203, 371], [199, 378], [182, 367], [165, 365]];
      rPts = [[221, 370], [238, 358], [258, 354], [260, 363], [242, 365], [228, 377]];
    } else if (mode === 'shock') {
      lPts = [[164, 351], [184, 340], [202, 345], [199, 355], [184, 350], [169, 360]];
      rPts = [[222, 343], [240, 336], [258, 344], [255, 353], [240, 345], [226, 352]];
    } else if (mode === 'dizzy') {
      lPts = [[164, 356], [182, 352], [200, 362], [196, 369], [180, 361], [167, 365]];
      rPts = [[222, 361], [240, 350], [257, 354], [255, 362], [240, 359], [227, 369]];
    } else {
      lPts = [[163, 360], [182, 351], [201, 355], [199, 364], [182, 359], [166, 367]];
      rPts = [[221, 353], [238, 346], [256, 351], [256, 360], [238, 354], [223, 362]];
    }
    // his right brow (with notch cut out of the middle)
    A.poly(ctx, lPts); ctx.fill(); ctx.strokeStyle = '#15171f'; ctx.lineWidth = 4; ctx.stroke();
    // notch slit on right brow
    ctx.save();
    ctx.strokeStyle = SKIN.light; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(182, 354); ctx.lineTo(187, 365); ctx.stroke();
    ctx.strokeStyle = SKIN.base; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(182, 354); ctx.lineTo(187, 365); ctx.stroke();
    ctx.restore();
    A.poly(ctx, rPts); ctx.fillStyle = '#15171f'; ctx.fill(); ctx.strokeStyle = '#15171f'; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }

  function hazelEye(ctx, cx, cy, rx, ry, lookX, lookY, lid, squint) {
    ctx.save();
    if (squint) {
      // closed / squeezed eye
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - rx, cy + 1); ctx.quadraticCurveTo(cx, cy - ry * 0.55, cx + rx, cy + 1); ctx.stroke();
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(cx - rx - 7, cy - 3); ctx.lineTo(cx - rx + 1, cy + 1); ctx.moveTo(cx - rx - 6, cy + 8); ctx.lineTo(cx - rx + 2, cy + 4); ctx.stroke();
      ctx.restore(); return;
    }
    // white
    A.ell(ctx, cx, cy, rx, ry, 0);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.save();
    A.ell(ctx, cx, cy, rx, ry, 0); ctx.clip();
    // iris: warm hazel-brown
    const ix = cx + lookX, iy = cy + lookY;
    const ig = ctx.createLinearGradient(ix, iy - ry * 0.6, ix, iy + ry * 0.6);
    ig.addColorStop(0, '#b08a4c'); ig.addColorStop(0.55, '#8a6432'); ig.addColorStop(1, '#5b3d1b');
    A.ell(ctx, ix, iy, rx * 0.44, ry * 0.48, 0); ctx.fillStyle = ig; ctx.fill();
    ctx.strokeStyle = '#3a2512'; ctx.lineWidth = 2.4; ctx.stroke();
    A.ell(ctx, ix, iy, rx * 0.2, ry * 0.22, 0); ctx.fillStyle = '#16100a'; ctx.fill();
    A.ell(ctx, ix - rx * 0.14, iy - ry * 0.18, rx * 0.11, ry * 0.11, 0); ctx.fillStyle = '#ffffff'; ctx.fill();
    // eyelid
    if (lid > 0) {
      ctx.fillStyle = SKIN.base;
      ctx.fillRect(cx - rx - 2, cy - ry - 2, rx * 2 + 4, ry * lid);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - rx - 2, cy - ry + ry * lid); ctx.lineTo(cx + rx + 2, cy - ry + ry * lid); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  function mustache(ctx, style) {
    ctx.save();
    ctx.fillStyle = '#15171f'; ctx.strokeStyle = '#15171f'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const lift = style === 'smirk' ? -2 : (style === 'shock' ? -6 : 0);
    const spread = style === 'shock' ? 1.08 : 1;
    // left wing
    A.poly(ctx, [[224, 424 + lift], [214, 419 + lift], [200, 419 + lift], [192, 424 + lift], [200, 427 + lift], [214, 425 + lift], [224, 427 + lift]]);
    ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();
    // right wing curling up slightly
    A.poly(ctx, [[224, 424 + lift], [232, 419 + lift], [246, 418 + lift], [246 + 8 * spread, 421 + lift], [246, 425 + lift], [234, 425 + lift], [224, 427 + lift]]);
    ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();
    // sheen
    ctx.strokeStyle = 'rgba(120,132,160,.34)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(198, 421 + lift); ctx.quadraticCurveTo(210, 420 + lift, 220, 422 + lift); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(228, 422 + lift); ctx.quadraticCurveTo(238, 420 + lift, 248, 421 + lift); ctx.stroke();
    ctx.restore();
  }

  function soulPatch(ctx, lift) {
    ctx.save();
    ctx.fillStyle = '#15171f'; ctx.strokeStyle = '#0b0d12'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
    const y = 444 + (lift || 0);
    A.poly(ctx, [[221, y], [229, y], [232, y + 6], [227, y + 15], [222, y + 15], [218, y + 6]]);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,132,160,.3)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(223, y + 2); ctx.lineTo(224, y + 10); ctx.stroke();
    ctx.restore();
  }

  /**
   * Draw Amit. state: idle | aiming | firing | win | lose
   * opts: { pressure, loseReason, wind, outfit }
   */
  /* ---------- expression head sprites (assets/character/head-*.png) ---------- */
  const HEAD_SRC = {
    idle: 'assets/character/head-idle.png?v=1.3.16',
    aim: 'assets/character/head-aim.png?v=1.3.16',
    win: 'assets/character/head-win.png?v=1.3.16',
    spill: 'assets/character/head-spill.png?v=1.3.16'
  };
  A.headSprites = {};
  (function loadHeadSprites() {
    if (typeof root.Image !== 'function') return;
    Object.keys(HEAD_SRC).forEach(function (k) {
      const img = new root.Image();
      img.onload = function () { A.headSprites[k] = img; };
      img.onerror = function () {};
      img.src = HEAD_SRC[k];
    });
  })();
  function headSpriteKey(state) {
    if (state === 'win') return 'win';
    if (state === 'lose') return 'spill';
    if (state === 'aiming' || state === 'firing') return 'aim';
    return 'idle';
  }
  function headSpriteFor(state) {
    const img = A.headSprites[headSpriteKey(state)];
    return img && (img.width || img.naturalWidth) ? img : null;
  }
  /* The bust sprite is drawn at its natural aspect ratio with the bottom of
     the PNG tucked just under the collar line (445): the mouth and chin stay
     above the red tee, and the collar lapels are redrawn over the cut edge so
     the head sits flush in the jacket instead of floating above it. */
  A.headFit = { w: 150, bottom: 445 };
  function drawHeadSprite(ctx, img) {
    const w = A.headFit.w, bottom = A.headFit.bottom;
    const h = w * (img.height / img.width);
    /* Full source rect: the whole PNG, no horizontal or vertical cropping. */
    ctx.drawImage(img, 0, 0, img.width, img.height, 208 - w / 2, bottom - h, w, h);
  }

  /* ---------- Saris: the munda sniper (bald, winking, olive zip hoodie) ---------- */
  const SARIS = {
    skin: '#d99a63', light: '#f2c08d', shade: '#a86a3c', deep: '#7c4e2e',
    line: 'rgba(120,66,32,.6)', blush: 'rgba(214,96,74,.3)',
    hood: ['#93a356', '#6f7d3c', '#4b5626'], hoodLight: 'rgba(219,238,146,.45)',
    hoodShade: 'rgba(30,40,10,.4)', tee: '#e8402a', teeShade: 'rgba(140,40,10,.35)',
    pants: ['#3d4655', '#2b313d', '#1b202a'], pantsLight: 'rgba(190,210,235,.22)',
    wrist: '#ef7a2e', bead: '#7d4c23'
  };

  function sarisNeck(ctx) {
    /* Neck reaches from behind the chin down into the collar: no gap, no clip. */
    A.rr(ctx, 190, 422, 38, 58, 12);
    const g = ctx.createLinearGradient(190, 422, 228, 480);
    g.addColorStop(0, SARIS.skin); g.addColorStop(1, SARIS.shade);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
    ctx.fillStyle = 'rgba(84,44,22,.26)'; A.rr(ctx, 190, 422, 38, 16, 10); ctx.fill();
  }

  function sarisEyeOpen(ctx, x, y, rx, ry, lookX, lookY) {
    A.ell(ctx, x, y, rx, ry, 0); ctx.fillStyle = '#fffdf6'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.stroke();
    const ix = x + (lookX || 0), iy = y + (lookY || 0);
    A.ell(ctx, ix, iy, rx * 0.54, ry * 0.58, 0); ctx.fillStyle = '#6b4423'; ctx.fill();
    A.ell(ctx, ix, iy + ry * 0.08, rx * 0.26, ry * 0.3, 0); ctx.fillStyle = '#1a1208'; ctx.fill();
    A.ell(ctx, ix - rx * 0.26, iy - ry * 0.3, rx * 0.18, ry * 0.2, 0); ctx.fillStyle = '#ffffff'; ctx.fill();
    A.ell(ctx, ix + rx * 0.2, iy + ry * 0.26, rx * 0.09, ry * 0.1, 0); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  }

  function sarisHair(ctx, profile) {
    ctx.beginPath();
    if (profile) {
      ctx.moveTo(-54, -14);
      ctx.bezierCurveTo(-64, -54, -32, -74, 4, -66);
      ctx.bezierCurveTo(32, -60, 46, -40, 48, -24);
      ctx.bezierCurveTo(30, -36, 10, -38, -8, -30);
      ctx.bezierCurveTo(-26, -22, -40, -8, -44, 4);
      ctx.bezierCurveTo(-50, -2, -54, -8, -54, -14);
    } else {
      ctx.moveTo(-62, -10);
      ctx.bezierCurveTo(-72, -42, -58, -66, -34, -74);
      ctx.bezierCurveTo(-22, -90, 2, -92, 16, -80);
      ctx.bezierCurveTo(42, -82, 60, -58, 60, -28);
      ctx.bezierCurveTo(62, -14, 57, -4, 50, 2);
      ctx.bezierCurveTo(45, -24, 30, -35, 13, -33);
      ctx.bezierCurveTo(-3, -43, -27, -39, -39, -22);
      ctx.bezierCurveTo(-47, -10, -54, -4, -62, -10);
    }
    ctx.closePath();
    const hg = ctx.createLinearGradient(0, -84, 0, 0);
    hg.addColorStop(0, '#3a4150'); hg.addColorStop(0.45, '#1a1d26'); hg.addColorStop(1, '#0b0d12');
    ctx.fillStyle = hg; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
    /* swept-up wavy locks */
    ctx.fillStyle = '#0d0f15';
    ctx.beginPath(); ctx.moveTo(-40, -58); ctx.bezierCurveTo(-18, -84, 10, -86, 32, -70);
    ctx.bezierCurveTo(10, -70, -12, -60, -26, -44); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-20, -74); ctx.bezierCurveTo(0, -88, 22, -82, 34, -66);
    ctx.bezierCurveTo(14, -72, -2, -62, -14, -50); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,160,190,.5)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34, -62); ctx.quadraticCurveTo(-6, -80, 26, -64); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-42, -44); ctx.quadraticCurveTo(-16, -62, 18, -48); ctx.stroke();
    ctx.strokeStyle = 'rgba(110,120,150,.4)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-52, -26); ctx.quadraticCurveTo(-28, -40, -8, -34); ctx.stroke();
  }

  function sarisHead(ctx, expr, opts) {
    opts = opts || {};
    const profile = !!opts.profile;
    ctx.save();
    ctx.translate(opts.x || 208, opts.y || 388);
    if (opts.tilt) ctx.rotate(opts.tilt);
    const skinG = ctx.createLinearGradient(-58, -62, 58, 62);
    skinG.addColorStop(0, SARIS.light); skinG.addColorStop(0.55, SARIS.skin); skinG.addColorStop(1, SARIS.shade);

    if (profile) {
      /* side profile facing right */
      ctx.beginPath();
      ctx.moveTo(-54, -6);
      ctx.bezierCurveTo(-60, -52, -22, -68, 8, -60);
      ctx.bezierCurveTo(42, -50, 56, -20, 52, 8);
      ctx.bezierCurveTo(50, 22, 44, 30, 36, 36);
      ctx.quadraticCurveTo(28, 54, 6, 58);
      ctx.bezierCurveTo(-28, 62, -54, 34, -54, -6);
      ctx.closePath();
      ctx.fillStyle = skinG; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
      /* nose + brow ridge */
      ctx.beginPath(); ctx.moveTo(50, -8); ctx.quadraticCurveTo(72, 4, 64, 18); ctx.quadraticCurveTo(58, 28, 46, 24);
      ctx.fillStyle = SARIS.light; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
      /* ear */
      A.ell(ctx, -24, 6, 14, 18, -0.12); ctx.fillStyle = SARIS.shade; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
      A.ell(ctx, -23, 7, 6, 9, -0.2); ctx.fillStyle = SARIS.line; ctx.fill();
      if (!opts.bald) sarisHair(ctx, true);
      /* one determined eye + brow */
      sarisEyeOpen(ctx, 22, -6, 15, 12, 6, 0);
      ctx.strokeStyle = '#241a12'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(2, -28); ctx.lineTo(40, -22); ctx.stroke();
      /* mouth */
      ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(30, 32); ctx.quadraticCurveTo(40, 34, 46, 28); ctx.stroke();
      /* mustache */
      ctx.fillStyle = '#241a18';
      ctx.beginPath(); ctx.moveTo(20, 26); ctx.quadraticCurveTo(32, 21, 44, 25);
      ctx.quadraticCurveTo(33, 32, 20, 26); ctx.fill();
      /* goatee stubble */
      ctx.fillStyle = 'rgba(40,26,16,.22)';
      A.ell(ctx, 26, 46, 18, 8, 0.1); ctx.fill();
    } else {
      /* back hair volume behind the skull (reuses the hero's own wavy hair art) */
      if (!opts.bald) { ctx.save(); ctx.translate(-208, -393); drawHair(ctx, true); ctx.restore(); }
      A.ell(ctx, 0, 0, 60, 64, 0); ctx.fillStyle = skinG; ctx.fill();
      ctx.save(); A.ell(ctx, 0, 0, 60, 64, 0); ctx.clip();
      A.ell(ctx, 2, 56, 46, 20, 0); ctx.fillStyle = 'rgba(120,64,30,.16)'; ctx.fill();
      A.ell(ctx, -16, -44, 20, 9, -0.4); ctx.fillStyle = 'rgba(255,244,220,.22)'; ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
      /* ears */
      A.ell(ctx, -59, 8, 12, 17, -0.16); ctx.fillStyle = SARIS.shade; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
      A.ell(ctx, 59, 8, 12, 17, 0.16); ctx.fillStyle = SARIS.shade; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
      /* front hair: the same big swept-up wavy locks as the hero */
      if (!opts.bald) { ctx.save(); ctx.translate(-208, -393); drawHair(ctx, false); ctx.restore(); }
      if (opts.bald) {
        /* shaved head shine + gold hoop earring */
        A.ell(ctx, -18, -42, 22, 9, -0.5); ctx.fillStyle = 'rgba(255,240,220,.35)'; ctx.fill();
        A.ell(ctx, 20, -46, 12, 6, -0.3); ctx.fillStyle = 'rgba(255,240,220,.25)'; ctx.fill();
        ctx.beginPath(); ctx.arc(-61, 28, 9, 0, Math.PI * 2); ctx.strokeStyle = '#e8b23a'; ctx.lineWidth = 4; ctx.stroke();
      }
      /* stud earring on top of the hair */
      A.ell(ctx, -61, 20, 5, 5, 0); ctx.fillStyle = '#20242e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
      /* brows */
      ctx.strokeStyle = '#241a12'; ctx.lineWidth = 8.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-42, -22); ctx.quadraticCurveTo(-28, -30, -10, -24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, -26); ctx.quadraticCurveTo(30, -32, 44, -22); ctx.stroke();
      /* both eyes open like the photo; wink only on the celebration */
      if (expr === 'shock') {
        sarisEyeOpen(ctx, -26, -2, 16, 19, -2, 0);
        sarisEyeOpen(ctx, 26, -2, 16, 19, 2, 0);
      } else if (expr === 'grin') {
        sarisEyeOpen(ctx, -26, -2, 15, 13, -4, 1);
        ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(12, -2); ctx.quadraticCurveTo(26, -10, 40, -1); ctx.stroke();
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(38, 0); ctx.lineTo(45, 4); ctx.stroke();
      } else {
        sarisEyeOpen(ctx, -26, -2, 15, 13, -4, 1);
        sarisEyeOpen(ctx, 26, -2, 15, 13, 3, 1);
      }
      /* nose */
      ctx.strokeStyle = SARIS.line; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(2, 10); ctx.quadraticCurveTo(-4, 22, 4, 25); ctx.quadraticCurveTo(10, 27, 14, 23); ctx.stroke();
      A.ell(ctx, 4, 22, 11, 7, 0.1); ctx.fillStyle = SARIS.light; ctx.fill();
      /* mouth */
      if (expr === 'grin') {
        ctx.beginPath(); ctx.moveTo(-20, 30); ctx.quadraticCurveTo(0, 54, 24, 28); ctx.quadraticCurveTo(2, 44, -20, 30);
        ctx.fillStyle = '#4e1724'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.moveTo(-20, 30); ctx.quadraticCurveTo(0, 54, 24, 28); ctx.quadraticCurveTo(2, 44, -20, 30); ctx.clip();
        A.rr(ctx, -18, 28, 42, 8, 3); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
      } else if (expr === 'shock') {
        A.ell(ctx, 2, 36, 12, 15, 0.05); ctx.fillStyle = '#4e1724'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
      } else {
        ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-18, 32); ctx.quadraticCurveTo(0, 40, 22, 28); ctx.stroke();
        ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(22, 28); ctx.quadraticCurveTo(27, 26, 28, 21); ctx.stroke();
      }
      if (opts.bald) {
        /* neat full beard framing the mouth */
        ctx.beginPath();
        ctx.moveTo(-48, 16);
        ctx.quadraticCurveTo(-46, 54, 0, 62);
        ctx.quadraticCurveTo(46, 54, 48, 14);
        ctx.quadraticCurveTo(42, 40, 20, 45);
        ctx.quadraticCurveTo(0, 51, -20, 45);
        ctx.quadraticCurveTo(-42, 40, -48, 16);
        ctx.closePath();
        const bg2 = ctx.createLinearGradient(0, 20, 0, 64);
        bg2.addColorStop(0, '#3a2a1e'); bg2.addColorStop(1, '#1e140d');
        ctx.fillStyle = bg2; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(120,90,60,.5)'; ctx.lineWidth = 1.6;
        for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 11, 48); ctx.lineTo(i * 11 + 2, 58); ctx.stroke(); }
      }
      /* mustache + goatee like the photo */
      ctx.fillStyle = '#241a18';
      const mw = opts.bald ? 1.35 : 1, my = opts.bald ? 2 : 0;
      ctx.beginPath();
      ctx.moveTo(-18 * mw, 27 + my); ctx.quadraticCurveTo(-9 * mw, 20 + my, 0, 24 + my);
      ctx.quadraticCurveTo(9 * mw, 20 + my, 18 * mw, 27 + my);
      ctx.quadraticCurveTo(8 * mw, 34 + my, 0, 29 + my);
      ctx.quadraticCurveTo(-8 * mw, 34 + my, -18 * mw, 27 + my);
      ctx.closePath(); ctx.fill();
      /* stubble goatee + soul patch */
      ctx.fillStyle = 'rgba(40,26,16,.2)';
      A.ell(ctx, 2, 46, 22, 9, 0); ctx.fill();
      A.rr(ctx, -4, 40, 12, 8, 3); ctx.fillStyle = 'rgba(30,20,12,.45)'; ctx.fill();
      /* blush */
      A.ell(ctx, -42, 20, 12, 6, -0.1); ctx.fillStyle = SARIS.blush; ctx.fill();
      A.ell(ctx, 44, 20, 12, 6, 0.1); ctx.fillStyle = SARIS.blush; ctx.fill();
    }
    ctx.restore();
  }

  function sarisLegs(ctx, mode) {
    if (mode === 'lunge') {
      limb(ctx, [[196, 590], [172, 652], [150, 698]], SARIS.pants[1], 34);
      limb(ctx, [[224, 590], [248, 646], [260, 690]], SARIS.pants[0], 36);
      A.rr(ctx, 136, 690, 28, 14, 6); ctx.fillStyle = SARIS.pants[2]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
      A.rr(ctx, 247, 682, 28, 14, 6); ctx.fillStyle = SARIS.pants[2]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
      sneaker(ctx, 150, 702, 0.98);
      sneaker(ctx, 262, 694, 1.03);
      return;
    }
    limb(ctx, [[196, 590], [186, 654], [180, 700]], SARIS.pants[1], 34);
    limb(ctx, [[224, 590], [232, 652], [230, 698]], SARIS.pants[0], 36);
    /* cargo pockets + rolled cuffs */
    A.rr(ctx, 162, 636, 24, 26, 5); ctx.fillStyle = SARIS.pants[0]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
    A.rr(ctx, 216, 632, 24, 26, 5); ctx.fillStyle = SARIS.pants[0]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
    A.line(ctx, 164, 642, 184, 642, 'rgba(0,0,0,.35)', 3);
    A.line(ctx, 218, 638, 238, 638, 'rgba(0,0,0,.35)', 3);
    A.rr(ctx, 168, 692, 26, 14, 6); ctx.fillStyle = SARIS.pants[2]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
    A.rr(ctx, 217, 690, 28, 14, 6); ctx.fillStyle = SARIS.pants[2]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
    sneaker(ctx, 180, 702, 1);
    sneaker(ctx, 232, 700, 1.04);
  }

  function sarisHoodie(ctx, opts) {
    opts = opts || {};
    /* hood bunched behind the neck */
    ctx.beginPath();
    ctx.moveTo(142, 500);
    ctx.bezierCurveTo(126, 470, 140, 440, 172, 432);
    ctx.quadraticCurveTo(208, 420, 244, 432);
    ctx.bezierCurveTo(276, 440, 290, 470, 274, 500);
    ctx.quadraticCurveTo(246, 486, 208, 486);
    ctx.quadraticCurveTo(170, 486, 142, 500);
    ctx.closePath();
    const hg = ctx.createLinearGradient(140, 424, 276, 500);
    hg.addColorStop(0, SARIS.hood[0]); hg.addColorStop(0.55, SARIS.hood[1]); hg.addColorStop(1, SARIS.hood[2]);
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke();
    /* hood inner shadow */
    ctx.beginPath(); ctx.moveTo(168, 452); ctx.quadraticCurveTo(208, 438, 248, 452); ctx.quadraticCurveTo(228, 476, 208, 478); ctx.quadraticCurveTo(188, 476, 168, 452);
    ctx.fillStyle = 'rgba(20,28,10,.35)'; ctx.fill();

    /* orange tee at the neckline */
    ctx.beginPath(); ctx.moveTo(180, 452); ctx.quadraticCurveTo(208, 486, 236, 452);
    ctx.lineTo(236, 468); ctx.quadraticCurveTo(208, 500, 180, 468); ctx.closePath();
    ctx.fillStyle = SARIS.tee; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    /* beaded necklace resting on the tee */
    for (let i = 0; i < 9; i++) {
      const bx = 182 + i * 6.6, by = 468 + Math.sin((i / 8) * Math.PI) * 10;
      A.ell(ctx, bx, by, 3.2, 3.2, 0); ctx.fillStyle = i % 2 ? '#d9b07a' : '#b9854e'; ctx.fill();
      ctx.strokeStyle = '#553415'; ctx.lineWidth = 1.4; ctx.stroke();
    }

    /* zip-up hoodie body */
    const body = new Path2D();
    body.moveTo(138, 566);
    body.bezierCurveTo(126, 528, 130, 484, 148, 464);
    body.quadraticCurveTo(172, 446, 200, 446);
    body.quadraticCurveTo(236, 446, 258, 466);
    body.bezierCurveTo(272, 492, 272, 532, 258, 566);
    body.quadraticCurveTo(228, 578, 198, 574);
    body.quadraticCurveTo(164, 578, 138, 566);
    body.closePath();
    const bg = ctx.createLinearGradient(126, 446, 274, 576);
    bg.addColorStop(0, SARIS.hood[0]); bg.addColorStop(0.55, SARIS.hood[1]); bg.addColorStop(1, SARIS.hood[2]);
    ctx.fillStyle = bg; ctx.fill();
    ctx.save(); ctx.clip(body);
    ctx.fillStyle = SARIS.hoodLight;
    ctx.beginPath(); ctx.moveTo(150, 470); ctx.bezierCurveTo(142, 500, 144, 534, 152, 560); ctx.lineTo(162, 556); ctx.bezierCurveTo(154, 530, 154, 500, 162, 474); ctx.closePath(); ctx.fill();
    ctx.fillStyle = SARIS.hoodShade;
    ctx.beginPath(); ctx.moveTo(244, 470); ctx.bezierCurveTo(258, 500, 258, 540, 246, 568); ctx.lineTo(262, 568); ctx.lineTo(262, 462); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(body);

    /* zip line + pull */
    A.line(ctx, 208, 462, 208, 572, 'rgba(20,28,10,.65)', 3.5);
    ctx.strokeStyle = '#d8e2b0'; ctx.lineWidth = 2;
    for (let zy = 468; zy <= 568; zy += 7) { ctx.beginPath(); ctx.moveTo(205, zy); ctx.lineTo(211, zy + 3); ctx.stroke(); }
    A.rr(ctx, 204, 480, 9, 16, 3); ctx.fillStyle = '#c9d4a4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();

    /* drawstrings */
    ctx.strokeStyle = '#e9efcf'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(190, 474); ctx.quadraticCurveTo(186, 496, 190, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(226, 474); ctx.quadraticCurveTo(230, 496, 226, 512); ctx.stroke();
    A.rr(ctx, 187, 510, 6, 10, 3); ctx.fillStyle = '#c9d4a4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    A.rr(ctx, 223, 510, 6, 10, 3); ctx.fillStyle = '#c9d4a4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();

    /* kangaroo pocket seams */
    ctx.strokeStyle = 'rgba(20,28,10,.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(168, 536); ctx.lineTo(204, 548); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(248, 536); ctx.lineTo(212, 548); ctx.stroke();

    /* ribbed hem */
    A.rr(ctx, 140, 560, 116, 14, 7); ctx.fillStyle = SARIS.hood[2]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(233,239,207,.35)'; ctx.lineWidth = 2.5;
    for (let rx = 148; rx < 252; rx += 9) { ctx.beginPath(); ctx.moveTo(rx, 562); ctx.lineTo(rx, 572); ctx.stroke(); }
  }

  function sarisPoint(ctx, x, y) {
    A.ell(ctx, x, y, 12, 11, 0); ctx.fillStyle = SARIS.skin; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.stroke();
    A.rr(ctx, x + 6, y - 5, 20, 9, 4.5); ctx.fillStyle = SARIS.skin; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    A.rr(ctx, x + 20, y - 4, 10, 8, 4); ctx.fillStyle = SARIS.light; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  }

  const SARIS_WIN_LINE = 'SARIS SNIPER!';
  const MUNDA_WIN_LINE = 'MUNDA SNIPER!';
  function sarisCelebrationText(ctx, stateTime, line) {
    const pop = A.easeOutBack(Math.min(1, stateTime / 0.3));
    ctx.save();
    ctx.translate(344, 244); ctx.rotate(-0.07); ctx.scale(pop, pop);
    A.starPath(ctx, 0, 0, 86, 62, 14, -Math.PI / 2);
    const sg = ctx.createLinearGradient(0, -60, 0, 60);
    sg.addColorStop(0, '#fff3a8'); sg.addColorStop(0.6, '#ffd23f'); sg.addColorStop(1, '#ff9a1f');
    ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.font = '900 27px ' + (A.FONT_DISPLAY || 'sans-serif');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeStyle = INK; ctx.lineWidth = 8;
    const words = (line || SARIS_WIN_LINE).split(' ');
    ctx.strokeText(words[0], 0, -14); ctx.strokeText(words[1], 0, 16);
    ctx.fillStyle = '#ffffff'; ctx.fillText(words[0], 0, -14); ctx.fillText(words[1], 0, 16);
    ctx.restore();
  }

  /* Extra playable heroes reuse the Saris rig with their own palette + props. */
  const HERO_VARIANTS = {
    'college-student': {
      hood: ['#8fc46a', '#5b8f4e', '#37592f'], hoodLight: 'rgba(224,244,180,.5)', hoodShade: 'rgba(20,45,10,.4)',
      tee: '#ffd23f', winLine: 'STUDENT SMASH!', back: 'backpack', sweat: true
    },
    'gym-bro': {
      hood: ['#e4ee74', '#bcc93f', '#87922a'], hoodLight: 'rgba(255,255,205,.5)', hoodShade: 'rgba(60,70,10,.35)',
      tee: '#f4f4f4', winLine: 'GYM BRO SMASH!', front: 'shaker', headband: true, sleeveless: true
    },
    'delivery-rider': {
      hood: ['#ffa552', '#e8732a', '#a84812'], hoodLight: 'rgba(255,226,176,.5)', hoodShade: 'rgba(90,36,0,.42)',
      tee: '#22303f', winLine: 'RIDER RUSH!', back: 'delivery', helmet: true
    },
    'rich-businessman': {
      hood: ['#4a5f8f', '#2c3e66', '#17233c'], hoodLight: 'rgba(190,210,250,.42)', hoodShade: 'rgba(8,18,38,.42)',
      tee: '#f4f6fa', winLine: 'BOSS FLUSH!', front: 'gold', shades: true, tie: true
    }
  };

  function sarisBackpack(ctx) {
    A.rr(ctx, 116, 480, 36, 84, 13); ctx.fillStyle = '#8a5a2b'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    A.rr(ctx, 121, 500, 26, 30, 8); ctx.fillStyle = '#a97339'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.strokeStyle = '#6b4420'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(150, 470); ctx.quadraticCurveTo(162, 502, 152, 540); ctx.stroke();
  }
  function sarisDeliveryBag(ctx) {
    A.rr(ctx, 104, 468, 46, 80, 10); ctx.fillStyle = '#f08a24'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    A.rr(ctx, 111, 486, 32, 24, 6); ctx.fillStyle = '#ffb056'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#8a4a10'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(150, 478); ctx.quadraticCurveTo(166, 500, 158, 530); ctx.stroke();
  }
  function sarisHelmet(ctx, profile) {
    const hx = profile ? 224 : 208, hy = profile ? 340 : 340;
    A.ell(ctx, hx, hy, 74, 52, 0); ctx.fillStyle = '#e8732a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx - 60, hy + 8); ctx.quadraticCurveTo(hx, hy + 46, hx + 60, hy + 8);
    ctx.quadraticCurveTo(hx + 38, hy - 18, hx - 36, hy - 18); ctx.closePath();
    ctx.fillStyle = 'rgba(184,232,255,.5)'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    A.rr(ctx, hx - 10, hy - 48, 20, 44, 9); ctx.fillStyle = '#fff4e6'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    A.ell(ctx, hx - 60, hy, 9, 11, 0); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  }
  function sarisHeadband(ctx) {
    A.rr(ctx, 150, 344, 116, 15, 7); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    A.rr(ctx, 150, 344, 12, 15, 6); ctx.fillStyle = '#e8402a'; ctx.fill();
  }
  function sarisShades(ctx) {
    ctx.save(); ctx.translate(208, 386); ctx.rotate(-0.02);
    A.rr(ctx, -50, -10, 42, 21, 8); ctx.fillStyle = '#0a0c12'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    A.rr(ctx, 8, -10, 42, 21, 8); ctx.fillStyle = '#0a0c12'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    A.rr(ctx, -10, -6, 20, 6, 3); ctx.fillStyle = '#0a0c12'; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-44, -5, 9, 4); ctx.fillRect(14, -5, 9, 4);
    ctx.restore();
  }
  function sarisTie(ctx) {
    A.poly(ctx, [[204, 468], [212, 468], [216, 486], [208, 512], [200, 486]]);
    ctx.fillStyle = '#a31f12'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  }
  function sarisShaker(ctx) {
    A.rr(ctx, 232, 518, 20, 36, 7); ctx.fillStyle = '#e8eef4'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    A.rr(ctx, 234, 512, 16, 10, 4); ctx.fillStyle = '#e8732a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    A.line(ctx, 236, 532, 248, 532, '#b8c6d4', 3); A.line(ctx, 236, 540, 248, 540, '#b8c6d4', 3);
  }
  function sarisGoldRoll(ctx) {
    A.rr(ctx, 224, 528, 36, 18, 8); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    A.ell(ctx, 260, 537, 6, 9, 0); ctx.fillStyle = '#ffe98a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    A.line(ctx, 230, 532, 252, 532, 'rgba(255,255,255,.65)', 3);
  }

  function drawSaris(ctx, state, t, stateTime, opts) {
    opts = opts || {};
    const characterId = opts.character || (UP.Store && UP.Store.state && UP.Store.state.character) || 'saris';
    const munda = characterId === 'munda';
    const outfitId = opts.outfit || (UP.Store && UP.Store.state && UP.Store.state.outfit) || 'olive';
    const keep = { hood: SARIS.hood, hoodLight: SARIS.hoodLight, hoodShade: SARIS.hoodShade, tee: SARIS.tee };
    if (munda) {
      SARIS.hood = ['#c47686', '#96455a', '#632b3a'];
      SARIS.hoodLight = 'rgba(255,196,206,.42)';
      SARIS.hoodShade = 'rgba(60,10,20,.38)';
      SARIS.tee = '#e8b23a';
    }
    const VARIANT = HERO_VARIANTS[characterId] || null;
    if (VARIANT) {
      SARIS.hood = VARIANT.hood;
      SARIS.hoodLight = VARIANT.hoodLight;
      SARIS.hoodShade = VARIANT.hoodShade;
      SARIS.tee = VARIANT.tee;
    }
    if (outfitId === 'champion') {
      SARIS.hood = ['#ff9c8c', '#e8402a', '#9e1d10'];
      SARIS.hoodLight = 'rgba(255,224,170,.5)';
      SARIS.hoodShade = 'rgba(90,10,0,.4)';
    }
    const aim = state === 'aiming' || state === 'firing';
    const win = state === 'win';
    const lose = state === 'lose';
    const bob = aim ? 4 + Math.sin(t * 3.2) * 1.5 : (win ? -Math.abs(Math.sin(t * 4.4)) * 5 : Math.sin(t * 2.1) * 1.8);
    const lean = aim ? 0.09 : (win ? -0.02 : 0.004);
    const profileHead = aim;

    ctx.save();
    /* floor shadow */
    A.ell(ctx, 196, 757, 92, 17, 0); ctx.fillStyle = 'rgba(7,20,36,.27)'; ctx.fill();

    /* legs / sneakers first */
    sarisLegs(ctx, aim ? 'lunge' : 'stand');

    /* upper body group */
    ctx.save();
    ctx.translate(194, 600); ctx.rotate(lean); ctx.translate(-194, -600 + bob);

    /* hood + neck: neck first so the collar can wrap it, head last */
    sarisNeck(ctx);
    sarisHoodie(ctx, {});

    if (VARIANT && VARIANT.back === 'backpack') sarisBackpack(ctx);
    if (VARIANT && VARIANT.back === 'delivery') sarisDeliveryBag(ctx);
    if (VARIANT && VARIANT.tie) sarisTie(ctx);

    /* arms */
    const sleeveCol = VARIANT && VARIANT.sleeveless ? SARIS.skin : SARIS.hood[1];
    const sleeveCuff = VARIANT && VARIANT.sleeveless ? SARIS.shade : SARIS.hood[2];
    if (aim) {
      limb(ctx, [[160, 476], [150, 512], [176, 522]], sleeveCol, 26);
      cuff(ctx, [150, 512], [176, 522], sleeveCuff, 26);
      hand(ctx, 178, 524, 15, true);
      limb(ctx, [[246, 472], [290, 456], [326, 444]], sleeveCol, 27);
      cuff(ctx, [290, 456], [326, 444], sleeveCuff, 27);
      /* orange wristband */
      A.rr(ctx, 310, 438, 14, 10, 4); ctx.fillStyle = SARIS.wrist; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      sarisPoint(ctx, 330, 442);
    } else if (win) {
      limb(ctx, [[150, 474], [132, 516], [166, 548]], sleeveCol, 27);
      cuff(ctx, [132, 516], [166, 548], sleeveCuff, 27);
      hand(ctx, 168, 550, 15, false);
      limb(ctx, [[248, 470], [284, 432], [298, 398]], sleeveCol, 27);
      cuff(ctx, [284, 432], [298, 398], sleeveCuff, 27);
      A.rr(ctx, 292, 404, 13, 10, 4); ctx.fillStyle = SARIS.wrist; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      hand(ctx, 300, 394, 17, true, true);
    } else {
      limb(ctx, [[150, 474], [132, 518], [142, 558]], sleeveCol, 27);
      cuff(ctx, [132, 518], [142, 558], sleeveCuff, 27);
      /* beaded bracelet on the hanging wrist */
      for (let i = 0; i < 4; i++) { A.ell(ctx, 138 + i * 3.4, 548 + (i % 2) * 3, 3.6, 3.6, 0); ctx.fillStyle = SARIS.bead; ctx.fill(); ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 1.6; ctx.stroke(); }
      hand(ctx, 144, 566, 15, false);
      limb(ctx, [[248, 474], [266, 516], [242, 544]], sleeveCol, 27);
      cuff(ctx, [266, 516], [242, 544], sleeveCuff, 27);
      hand(ctx, 240, 548, 15, true);
    }

    /* head LAST: always on top of neck, hood and collar */
    if (lose) {
      sarisHead(ctx, 'shock', { tilt: -0.03, bald: munda });
      /* sweat drop */
      sweatDrop(ctx, 286, 338, 7, 0.5, 0.9);
      ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(120, 330); ctx.lineTo(108, 314); ctx.moveTo(280, 320); ctx.lineTo(294, 306); ctx.stroke();
    } else if (win) {
      sarisHead(ctx, 'grin', { tilt: -0.02, bald: munda });
      /* sunglasses perched on the bald head */
      ctx.save(); ctx.translate(208, 326); ctx.rotate(-0.03);
      A.rr(ctx, -44, -9, 34, 18, 7); ctx.fillStyle = '#0a0c12'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      A.rr(ctx, 10, -9, 34, 18, 7); ctx.fillStyle = '#0a0c12'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      A.rr(ctx, -10, -5, 20, 6, 3); ctx.fillStyle = '#0a0c12'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-38, -5, 8, 4); ctx.fillRect(16, -5, 8, 4);
      ctx.restore();
    } else if (profileHead) {
      sarisHead(ctx, 'focus', { profile: true, x: 220, y: 382, tilt: 0.02, bald: munda });
    } else {
      sarisHead(ctx, 'wink', { tilt: 0.01, bald: munda });
    }

    if (VARIANT) {
      if (VARIANT.helmet) sarisHelmet(ctx, profileHead);
      if (!profileHead) {
        if (VARIANT.headband) sarisHeadband(ctx);
        if (VARIANT.shades) sarisShades(ctx);
        if (VARIANT.front === 'shaker') sarisShaker(ctx);
        if (VARIANT.front === 'gold') sarisGoldRoll(ctx);
      }
      if (VARIANT.sweat) {
        sweatDrop(ctx, 288, 340, 6.5, 0.5, 0.9);
        sweatDrop(ctx, 132, 352, 5.5, -0.4, 0.75);
      }
    }

    ctx.restore(); /* end upper body group */

    if (outfitId === 'champion') {
      if (munda) drawCap(ctx, 208, 328, 0.95, ['#ff8a70', '#e8402a', '#a31f12']);
      /* gold winner medal */
      A.ell(ctx, 232, 556, 13, 13, 0); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      A.starPath(ctx, 232, 556, 7, 3, 5, -Math.PI / 2); ctx.fillStyle = '#b8860b'; ctx.fill();
      ctx.strokeStyle = '#e8402a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(224, 545); ctx.lineTo(232, 546); ctx.moveTo(240, 545); ctx.lineTo(232, 546); ctx.stroke();
    }
    if (win) sarisCelebrationText(ctx, stateTime, VARIANT ? VARIANT.winLine : (munda ? MUNDA_WIN_LINE : SARIS_WIN_LINE));
    SARIS.hood = keep.hood; SARIS.hoodLight = keep.hoodLight; SARIS.hoodShade = keep.hoodShade; SARIS.tee = keep.tee;
    ctx.restore();
  }

  A.drawCharacter = function (ctx, state, t, stateTime, opts) {
    opts = opts || {};
    const characterId = opts.character || (UP.Store && UP.Store.state && UP.Store.state.character) || 'amit';
    if (characterId !== 'amit') { drawSaris(ctx, state, t, stateTime, opts); return; }
    const aim = state === 'aiming';
    const firing = state === 'firing';
    const win = state === 'win';
    const lose = state === 'lose';
    const dry = opts.loseReason === 'dry';
    const pressure = opts.pressure != null ? opts.pressure : 0.75;
    const wind = opts.wind || 0;
    const outfitId = opts.outfit || (UP.Store && UP.Store.state && UP.Store.state.outfit) || 'olive';
    const pal = outfitPalette(outfitId);
    /* Resolved once: the sprite replaces the vector face and raises the neck. */
    const headImg = !pal.bubble ? headSpriteFor(state) : null;

    // animation offsets
    let bob = 0, lean = 0, shakeX = 0, shakeY = 0, hipTilt = 0;
    if (state === 'idle') { bob = Math.sin(t * 2.1) * 2.2; lean = Math.sin(t * 1.1) * 0.006; }
    if (aim) { bob = 5 + Math.sin(t * 3.1) * 1.4; lean = 0.024; hipTilt = 0.012; }
    if (firing) { bob = 4 + Math.sin(t * 38) * 1.5 * (0.5 + pressure * 0.5); lean = 0.016; shakeX = Math.sin(t * 47) * 1.4; shakeY = Math.cos(t * 53) * 1.0; }
    if (win) { bob = -Math.abs(Math.sin(t * 4.4)) * 6 - 2; lean = -0.03; }
    if (lose) { bob = dry ? 8 + Math.sin(t * 8) * 2 : 6 + Math.sin(t * 10) * 1.4; lean = dry ? 0.035 : -0.015; shakeX = dry ? 0 : Math.sin(t * 48) * (2.6 * Math.max(0.25, 1 - stateTime * 0.25)); hipTilt = dry ? 0.02 : -0.015; }

    ctx.save();

    // floor shadow
    A.ell(ctx, 190, 757, 100, 19, 0); ctx.fillStyle = 'rgba(7,20,36,.27)'; ctx.fill();
    ctx.save(); ctx.translate(shakeX, shakeY);

    /* ---------- arms ---------- */
    let armBack, armFront;
    if (win) {
      // back arm fist-pump, front arm thumbs-up
      armBack = [[137, 474], [92, 468], [76, 412]];
      armFront = [[238, 474], [288, 450], [300, 392]];
    } else if (lose) {
      armBack = dry ? [[137, 482], [100, 526], [108, 566]] : [[137, 472], [88, 440], [70, 392]];
      armFront = dry ? [[238, 486], [282, 528], [278, 572]] : [[238, 472], [292, 442], [314, 394]];
    } else {
      // both hands relaxed on hips
      armBack = [[138, 474], [104, 512], [134, 540]];
      armFront = [[240, 474], [276, 504], [258, 538]];
    }
    // back sleeve
    limb(ctx, armBack, pal.sleeve, 27);
    cuff(ctx, armBack[1], armBack[2], pal.cuffCol, 27);
    if (lose && !dry) hand(ctx, armBack[2][0] - 4, armBack[2][1] - 6, 19, false);
    else if (win) hand(ctx, armBack[2][0], armBack[2][1] - 4, 19, true);
    else if (!dry) hand(ctx, armBack[2][0] + 4, armBack[2][1] + 4, 17, true);
    else hand(ctx, armBack[2][0] + 2, armBack[2][1] + 14, 17, false);

    /* ---------- dark joggers legs ---------- */
    limb(ctx, [[164, 604], [158, 668], [170, 720]], pal.joggers[1], 32);
    limb(ctx, [[214, 606], [224, 670], [222, 718]], pal.joggers[0], 34);
    // jogger cuff bands at the ankles
    A.rr(ctx, 154, 706, 32, 14, 6); ctx.fillStyle = pal.joggers[2]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    A.rr(ctx, 206, 704, 34, 14, 6); ctx.fillStyle = pal.joggers[2]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    // pants fold highlight
    ctx.strokeStyle = pal.jogLight; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(172, 626); ctx.lineTo(180, 668); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(226, 620); ctx.lineTo(228, 662); ctx.stroke();

    // red-and-white sneakers
    sneaker(ctx, 160, 714, 0.96);
    sneaker(ctx, 230, 710, 1.04);

    /* ---------- joggers waist ---------- */
    ctx.save();
    ctx.translate(194, 556); ctx.rotate(hipTilt); ctx.translate(-194, -556);
    A.rr(ctx, 133, 560, 60, 62, [10, 8, 14, 14]);
    ctx.fillStyle = pal.joggers[1]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    A.rr(ctx, 190, 560, 64, 64, [8, 10, 14, 14]);
    ctx.fillStyle = pal.joggers[0]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    A.rr(ctx, 136, 526, 114, 50, [18, 18, 12, 12]);
    const sg = ctx.createLinearGradient(136, 526, 250, 576);
    sg.addColorStop(0, pal.joggers[0]); sg.addColorStop(0.55, pal.joggers[1]); sg.addColorStop(1, pal.joggers[2]);
    ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    // waistband + drawstring
    A.line(ctx, 148, 536, 238, 536, 'rgba(255,255,255,.24)', 4);
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(202, 538); ctx.quadraticCurveTo(198, 550, 204, 558 + Math.sin(t * 3.4) * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(214, 538); ctx.quadraticCurveTo(218, 548, 214, 555 + Math.cos(t * 3) * 2); ctx.stroke();
    ctx.strokeStyle = '#ffe7cf'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(202, 538); ctx.quadraticCurveTo(198, 550, 204, 558 + Math.sin(t * 3.4) * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(214, 538); ctx.quadraticCurveTo(218, 548, 214, 555 + Math.cos(t * 3) * 2); ctx.stroke();
    // side stripe + fold highlights
    ctx.strokeStyle = pal.id === 'astronaut' ? '#ff7a3c' : 'rgba(170,205,240,.32)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(146, 550); ctx.quadraticCurveTo(158, 574, 152, 604); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(236, 556); ctx.quadraticCurveTo(240, 586, 232, 612); ctx.stroke();
    A.line(ctx, 143, 604, 180, 603, 'rgba(255,255,255,.22)', 4.5);
    A.line(ctx, 200, 606, 244, 604, 'rgba(255,255,255,.22)', 4.5);
    ctx.restore();

    /* ---------- upper body group ---------- */
    ctx.save();
    ctx.translate(194, 600); ctx.rotate(lean); ctx.translate(-194, -600 + bob);

    // neck (raised to meet the head sprite so no gap shows under the chin)
    const neckTop = headImg ? A.headFit.bottom : 430;
    A.rr(ctx, 191, neckTop, 42, 466 - neckTop, 12);
    ctx.fillStyle = SKIN.shade; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = 'rgba(84,44,22,.3)'; A.rr(ctx, 191, neckTop, 42, 15, 10); ctx.fill();
    // collar bone hint
    ctx.strokeStyle = 'rgba(96,52,26,.45)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(204, 452); ctx.quadraticCurveTo(210, 458, 220, 452); ctx.stroke();

    // jacket bunched behind neck (collar)
    A.ell(ctx, 154, 452, 36, 26, -0.35);
    ctx.fillStyle = pal.jacket[2]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();

    /* ---- t-shirt torso ---- */
    const tee = new Path2D();
    tee.moveTo(134, 548); tee.bezierCurveTo(124, 520, 126, 478, 144, 458);
    tee.quadraticCurveTo(166, 440, 200, 442); tee.quadraticCurveTo(234, 440, 252, 462);
    tee.bezierCurveTo(264, 486, 256, 524, 246, 548);
    tee.quadraticCurveTo(224, 558, 194, 552); tee.quadraticCurveTo(160, 556, 134, 548); tee.closePath();
    const tg = ctx.createLinearGradient(126, 440, 258, 554);
    tg.addColorStop(0, pal.tee); tg.addColorStop(1, pal.id === 'olive' ? '#c8341f' : (pal.id === 'golden' ? '#ecdcc2' : '#d95a1f'));
    ctx.fillStyle = tg; ctx.fill(tee);
    ctx.save(); ctx.clip(tee);
    ctx.fillStyle = pal.teeShade;
    ctx.beginPath(); ctx.moveTo(224, 438); ctx.bezierCurveTo(232, 484, 226, 522, 210, 560); ctx.lineTo(270, 560); ctx.lineTo(270, 430); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.lineJoin = 'round'; ctx.stroke(tee);
    // crew-neck rib
    ctx.strokeStyle = pal.id === 'olive' ? '#ff8a70' : 'rgba(0,0,0,.25)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(182, 453); ctx.quadraticCurveTo(200, 470, 230, 453); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(182, 449); ctx.quadraticCurveTo(200, 464, 230, 449); ctx.stroke();

    // rudraksha bead necklace tucked at the neckline (not on the space suit)
    if (!pal.suit) rudrakshaNecklace(ctx);

    /* ---- outfit torso overlay ---- */
    if (pal.bubble) {
      // astronaut suit chest panel + orange harness
      A.rr(ctx, 134, 466, 120, 36, 14); ctx.fillStyle = '#f2f7fc'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
      A.rr(ctx, 154, 500, 86, 44, 12); ctx.fillStyle = '#cfdae8'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
      // control buttons
      const btns = [[166, 511, '#ff5d6c'], [184, 511, '#ffd23f'], [202, 511, '#39f5ff'], [166, 527, '#7dff9e'], [184, 527, '#ffffff']];
      btns.forEach(function (b) { A.rr(ctx, b[0], b[1], 12, 9, 3); ctx.fillStyle = b[2]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); });
      // mission patch
      A.ell(ctx, 236, 498, 12, 12, 0); ctx.fillStyle = '#2d5e95'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      A.starPath(ctx, 236, 498, 7, 3, 5, -Math.PI / 2); ctx.fillStyle = '#ffd23f'; ctx.fill();
      // suit seams
      ctx.strokeStyle = 'rgba(60,92,124,.5)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(148, 540); ctx.lineTo(240, 540); ctx.stroke();
    } else {
      // open overshirt / jacket panels with olive (or gold) fabric
      const leftPanel = new Path2D();
      leftPanel.moveTo(138, 548); leftPanel.bezierCurveTo(126, 520, 128, 476, 146, 458);
      leftPanel.quadraticCurveTo(164, 446, 184, 444);
      leftPanel.bezierCurveTo(172, 462, 166, 488, 174, 520);
      leftPanel.quadraticCurveTo(178, 538, 184, 552);
      leftPanel.quadraticCurveTo(160, 558, 138, 548); leftPanel.closePath();
      const lpg = ctx.createLinearGradient(126, 446, 188, 554);
      lpg.addColorStop(0, pal.jacket[0]); lpg.addColorStop(0.5, pal.jacket[1]); lpg.addColorStop(1, pal.jacket[2]);
      ctx.fillStyle = lpg; ctx.fill(leftPanel);
      ctx.save(); ctx.clip(leftPanel);
      ctx.fillStyle = pal.jacketLight;
      ctx.beginPath(); ctx.moveTo(142, 462); ctx.bezierCurveTo(134, 486, 138, 508, 150, 520); ctx.lineTo(158, 512); ctx.bezierCurveTo(148, 498, 150, 480, 160, 464); ctx.closePath(); ctx.fill();
      ctx.fillStyle = pal.jacketShade;
      ctx.beginPath(); ctx.moveTo(166, 486); ctx.bezierCurveTo(166, 512, 172, 536, 190, 556); ctx.lineTo(196, 556); ctx.lineTo(186, 444); ctx.lineTo(174, 454); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(leftPanel);

      const rightPanel = new Path2D();
      rightPanel.moveTo(246, 548); rightPanel.bezierCurveTo(258, 522, 256, 478, 244, 460);
      rightPanel.quadraticCurveTo(232, 446, 214, 444);
      rightPanel.bezierCurveTo(226, 462, 230, 488, 224, 518);
      rightPanel.quadraticCurveTo(220, 536, 212, 552);
      rightPanel.quadraticCurveTo(232, 556, 246, 548); rightPanel.closePath();
      const rpg = ctx.createLinearGradient(212, 444, 262, 556);
      rpg.addColorStop(0, pal.jacket[0]); rpg.addColorStop(0.55, pal.jacket[1]); rpg.addColorStop(1, pal.jacket[2]);
      ctx.fillStyle = rpg; ctx.fill(rightPanel);
      ctx.save(); ctx.clip(rightPanel);
      ctx.fillStyle = pal.jacketLight;
      ctx.beginPath(); ctx.moveTo(238, 462); ctx.bezierCurveTo(248, 480, 250, 500, 244, 516); ctx.lineTo(236, 510); ctx.bezierCurveTo(240, 494, 238, 478, 230, 466); ctx.closePath(); ctx.fill();
      ctx.fillStyle = pal.jacketShade;
      ctx.beginPath(); ctx.moveTo(222, 444); ctx.lineTo(262, 452); ctx.lineTo(258, 556); ctx.lineTo(218, 552); ctx.bezierCurveTo(228, 520, 230, 480, 214, 448); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke(rightPanel);

      // chest pocket on his left
      ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(228, 494); ctx.lineTo(246, 494); ctx.lineTo(244, 514); ctx.quadraticCurveTo(236, 518, 228, 514); ctx.closePath(); ctx.stroke();
      if (pal.id === 'golden') {
        // gold trim + star pin
        ctx.strokeStyle = '#7b3ff2'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(174, 520); ctx.lineTo(170, 548); ctx.stroke();
        A.starPath(ctx, 237, 503, 6, 2.6, 5, -Math.PI / 2); ctx.fillStyle = '#7b3ff2'; ctx.fill();
      } else {
        // olive stitching + small button placket hints
        ctx.strokeStyle = 'rgba(236,246,190,.45)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(176, 520); ctx.lineTo(184, 548); ctx.stroke();
        ctx.strokeStyle = 'rgba(20,28,10,.5)'; ctx.lineWidth = 2.5;
        for (let by = 476; by <= 536; by += 20) {
          A.ell(ctx, 168 - (by - 476) * 0.02, by, 3.4, 3.4, 0); ctx.fillStyle = '#d9e3a2'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
        }
      }
      // collar lapels
      ctx.fillStyle = pal.jacket[0]; ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.lineJoin = 'round';
      A.poly(ctx, [[176, 446], [190, 444], [180, 468], [170, 462]]); ctx.fill(); ctx.stroke();
      A.poly(ctx, [[222, 446], [208, 444], [218, 466], [230, 460]]); ctx.fill(); ctx.stroke();
    }

    /* ---------- head ---------- */
    ctx.save();
    const headTilt = win ? -0.035 : (aim || firing ? 0.025 : (lose ? -0.02 : 0.01));
    ctx.translate(206, 440); ctx.rotate(headTilt); ctx.translate(-206, -440);

    // astronaut bubble helmet (drawn behind the face)
    if (pal.bubble) {
      A.ell(ctx, 208, 386, 92, 92, 0);
      ctx.fillStyle = 'rgba(150,224,255,.16)'; ctx.fill();
      ctx.strokeStyle = 'rgba(214,246,255,.85)'; ctx.lineWidth = 6; ctx.stroke();
      A.ell(ctx, 208, 386, 82, 82, 0);
      ctx.strokeStyle = 'rgba(19,33,48,.4)'; ctx.lineWidth = 3; ctx.stroke();
      // collar ring
      A.rr(ctx, 152, 448, 112, 22, 11); ctx.fillStyle = '#dbe6f2'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
      A.rr(ctx, 168, 454, 28, 10, 5); ctx.fillStyle = '#ff7a3c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      A.rr(ctx, 222, 454, 28, 10, 5); ctx.fillStyle = '#39f5ff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    }

    if (!headImg) {
    // ears (back / right behind the head)
    A.ell(ctx, 148, 399, 17, 21, -0.15); ctx.fillStyle = SKIN.base; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
    A.ell(ctx, 148, 400, 7, 10, -0.2); ctx.fillStyle = SKIN.line; ctx.fill();
    // his left ear (viewer's right) with the stud earring
    A.ell(ctx, 266, 402, 13, 18, 0.18); ctx.fillStyle = SKIN.shade; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
    A.ell(ctx, 265, 403, 5, 8, 0.2); ctx.fillStyle = SKIN.line; ctx.fill();
    // small dark/silver stud earring on the lobe
    A.ell(ctx, 268, 419, 5.4, 5.4, 0); ctx.fillStyle = '#20242e'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    A.ell(ctx, 266.4, 417.4, 1.9, 1.9, 0); ctx.fillStyle = '#e6eef7'; ctx.fill();

    // hair back volume
    drawHair(ctx, true);

    // head base
    A.ell(ctx, 208, 393, 65, 68, 0);
    const hg = ctx.createLinearGradient(150, 330, 272, 458);
    hg.addColorStop(0, SKIN.light); hg.addColorStop(0.5, SKIN.base); hg.addColorStop(1, SKIN.shade);
    ctx.fillStyle = hg; ctx.fill();
    ctx.save(); ctx.clip();
    // jaw cel shade
    ctx.fillStyle = 'rgba(104,58,30,.26)';
    ctx.beginPath(); ctx.moveTo(176, 436); ctx.quadraticCurveTo(220, 470, 274, 420); ctx.lineTo(280, 470); ctx.lineTo(170, 470); ctx.closePath(); ctx.fill();
    // warm forehead highlight
    ctx.fillStyle = 'rgba(255,220,176,.3)';
    A.ell(ctx, 192, 356, 30, 14, -0.4); ctx.fill();
    // light stubble shading around jaw
    ctx.fillStyle = 'rgba(60,40,30,.1)';
    A.ell(ctx, 208, 444, 52, 18, 0); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.stroke();

    // nose (3/4 view, poking right)
    const noseG = ctx.createLinearGradient(262, 388, 286, 412);
    noseG.addColorStop(0, SKIN.base); noseG.addColorStop(1, SKIN.light);
    A.ell(ctx, 271, 399, 15, 12, 0.1); ctx.fillStyle = noseG; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(96,52,26,.55)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(263, 405); ctx.quadraticCurveTo(268, 408, 274, 405); ctx.stroke();

    // cheek blush
    A.ell(ctx, 250, 417, 14, 8, -0.1); ctx.fillStyle = SKIN.blush; ctx.fill();
    A.ell(ctx, 183, 416, 11, 7, -0.1); ctx.fillStyle = 'rgba(214,96,74,.24)'; ctx.fill();
    // cheekbone highlight
    A.ell(ctx, 246, 406, 12, 5, -0.2); ctx.fillStyle = 'rgba(255,220,176,.22)'; ctx.fill();

    // front hair (wavy voluminous top)
    drawHair(ctx, false);

    /* ---------- face expressions ---------- */
    if (win) {
      drawBrows(ctx, 'win');
      // confident smirk with mustache + soul patch
      ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(204, 432); ctx.quadraticCurveTo(228, 441, 248, 428); ctx.quadraticCurveTo(254, 423, 256, 416); ctx.stroke();
      ctx.strokeStyle = 'rgba(96,52,26,.6)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(214, 438); ctx.quadraticCurveTo(232, 442, 244, 436); ctx.stroke();
      // teeth glint
      ctx.fillStyle = '#ffffff'; A.rr(ctx, 236, 431, 10, 7, 2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      mustache(ctx, 'smirk');
      soulPatch(ctx, 0);
      // pixel shades drop
      pixelSunglasses(ctx, t, stateTime);
      if (pal.crown) crown(ctx, t, 0);
    } else if (lose) {
      if (dry) {
        // dizzy spiral eyes
        spiral(ctx, 187, 388, 22, t * 4);
        spiral(ctx, 238, 387, 23, -t * 4);
        drawBrows(ctx, 'dizzy');
        // wobbly mouth + mustache + soul patch
        ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(204, 434); ctx.quadraticCurveTo(214, 426, 224, 434); ctx.quadraticCurveTo(234, 442, 246, 432); ctx.stroke();
        mustache(ctx, 'flat');
        soulPatch(ctx, 0);
        foreheadSweat(ctx, t, false);
      } else {
        // wide-eyed anime shock with jaw drop
        drawBrows(ctx, 'shock');
        for (const e of [[187, 388, 22, 26, 194, 389, 5.0], [238, 388, 23, 27, 245, 390, 5.3]]) {
          A.ell(ctx, e[0], e[1], e[2], e[3], 0); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
          A.ell(ctx, e[4], e[5], e[6], e[6] * 1.1, 0); ctx.fillStyle = '#2a1c10'; ctx.fill();
          A.ell(ctx, e[4] - 2.2, e[5] - 2.6, 2.2, 2.2, 0); ctx.fillStyle = '#ffffff'; ctx.fill();
        }
        // stress marks
        ctx.strokeStyle = 'rgba(96,52,26,.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(174, 424); ctx.lineTo(184, 421); ctx.moveTo(246, 423); ctx.lineTo(256, 427); ctx.stroke();
        // giant jaw-drop O mouth
        A.ell(ctx, 226, 441, 18, 21, 0.05); ctx.fillStyle = '#4e1724'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
        ctx.save(); A.ell(ctx, 226, 441, 13, 16, 0.05); ctx.clip();
        A.ell(ctx, 226, 454, 12, 8, 0.05); ctx.fillStyle = '#ff7a8a'; ctx.fill();
        A.ell(ctx, 226, 430, 10, 5, 0.05); ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.restore();
        // upper lip line + mustache hovering above the drop, soul patch on the chin below
        ctx.fillStyle = '#15171f';
        mustache(ctx, 'shock');
        soulPatch(ctx, 7);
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
      if (pal.crown) crown(ctx, t, stateTime);
    } else {
      // idle / aiming / firing
      const aiming = aim || firing;
      if (aim) {
        drawBrows(ctx, 'furrow');
        // back eye squeezed shut in laser focus
        hazelEye(ctx, 187, 388, 15, 18, 0, 0, 0, true);
        // front eye narrowed, hazel iris locked on target
        ctx.save();
        ctx.beginPath(); ctx.rect(215, 376, 46, 22); ctx.clip();
        hazelEye(ctx, 238, 388, 16, 18, 7, 1, 0, false);
        ctx.restore();
        // heavy concentrating eyelid
        ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(218, 381); ctx.lineTo(258, 386); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(258, 384); ctx.lineTo(264, 388); ctx.moveTo(256, 391); ctx.lineTo(262, 395); ctx.stroke();
        // puffed cheek
        A.ell(ctx, 251, 422, 16, 13, 0.1); ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(251, 422, 10, 3.4, 4.4); ctx.stroke();
        // tight concentrating mouth + mustache + soul patch
        ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(216, 434); ctx.quadraticCurveTo(225, 431, 233, 434); ctx.stroke();
        mustache(ctx, 'flat');
        soulPatch(ctx, 0);
        // animated forehead sweat
        foreheadSweat(ctx, t, false);
      } else if (firing) {
        drawBrows(ctx, 'furrow');
        hazelEye(ctx, 187, 388, 15, 18, 0, 0, 0, true);
        ctx.save();
        ctx.beginPath(); ctx.rect(214, 370, 50, 32); ctx.clip();
        hazelEye(ctx, 238, 388, 16.5, 19, 8, 1, 0, false);
        ctx.restore();
        ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(220, 378); ctx.lineTo(257, 379); ctx.stroke();
        // determined open mouth with gritted teeth
        A.ell(ctx, 229, 435, 15, 12, 0.05); ctx.fillStyle = '#4e1724'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.stroke();
        ctx.save(); A.ell(ctx, 229, 435, 15, 12, 0.05); ctx.clip();
        A.rr(ctx, 214, 426, 31, 9, 3); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
        mustache(ctx, 'flat');
        soulPatch(ctx, 0);
        // cheek puff bump
        A.ell(ctx, 253, 421, 15, 12, 0.1); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
        foreheadSweat(ctx, t, true);
      } else {
        // relaxed, confident, half-lidded hazel eyes
        drawBrows(ctx, 'idle');
        hazelEye(ctx, 187, 388, 14.5, 17.5, 5, 2, 0.3, false);
        hazelEye(ctx, 238, 387, 16, 18.5, 6, 2, 0.26, false);
        // little confident smirk (under the mustache)
        ctx.strokeStyle = INK; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(208, 432); ctx.quadraticCurveTo(228, 439, 248, 428); ctx.stroke();
        ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(248, 428); ctx.quadraticCurveTo(253, 425, 254, 420); ctx.stroke();
        mustache(ctx, 'smirk');
        soulPatch(ctx, 0);
      }
      if (pal.crown) crown(ctx, t, stateTime);
    }
    } /* end vector face fallback */

    // bubble glass front glint
    if (pal.cap) drawCap(ctx, 208, 276, 1.12, ['#ff8a70', '#e8402a', '#a31f12']);
    if (pal.bubble) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(208, 386, 78, Math.PI * 1.08, Math.PI * 1.36); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(208, 386, 70, Math.PI * 0.18, Math.PI * 0.34); ctx.stroke();
      ctx.restore();
    }
    ctx.restore(); /* end head tilt */

    /* ---------- front arm ---------- */
    limb(ctx, armFront, pal.sleeve, 28);
    if (pal.suit) {
      // orange astronaut cuff ring
      cuff(ctx, armFront[1], armFront[2], pal.cuffCol, 30);
    } else {
      cuff(ctx, armFront[1], armFront[2], pal.cuffCol, 28);
    }
    ctx.strokeStyle = 'rgba(20,28,10,.18)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(armFront[0][0] + 3, armFront[0][1] + 8); ctx.lineTo(armFront[1][0] + 1, armFront[1][1] + 8); ctx.stroke();
    if (win) hand(ctx, armFront[2][0] + 2, armFront[2][1] - 4, 20, true, true);
    else if (lose && !dry) hand(ctx, armFront[2][0] + 4, armFront[2][1] - 5, 20, false);
    else if (lose) hand(ctx, armFront[2][0] + 2, armFront[2][1] + 14, 18, false);
    else hand(ctx, armFront[2][0] - 1, armFront[2][1] + 5, 18, true);

    /* ---------- head sprite drawn LAST, on top of neck/jacket/collar ---------- */
    if (headImg) {
      ctx.save();
      ctx.translate(206, 440); ctx.rotate(headTilt); ctx.translate(-206, -440);
      drawHeadSprite(ctx, headImg);
      if (pal.cap) drawCap(ctx, 208, 332, 1, ['#ff8a70', '#e8402a', '#a31f12']);
      if (pal.crown) crown(ctx, t, stateTime);
      ctx.restore();
      /* Collar lapels back on top: they tuck the cut bottom edge of the head
         PNG into the jacket so no rectangular seam shows. */
      if (!pal.bubble) {
        ctx.fillStyle = pal.jacket[0]; ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.lineJoin = 'round';
        A.poly(ctx, [[176, 446], [190, 444], [180, 468], [170, 462]]); ctx.fill(); ctx.stroke();
        A.poly(ctx, [[222, 446], [208, 444], [218, 466], [230, 460]]); ctx.fill(); ctx.stroke();
      }
    }

    ctx.restore(); /* end upper body group */

    /* ---------- win callouts ---------- */
    if (win && stateTime >= 0.18) {
      const lines = ['AMIT SNIPER!', 'ARRE BHAI BHAI!', 'MICHAEL PEE JORDAN!'];
      const local = stateTime - 0.18;
      const idx = Math.min(lines.length - 1, Math.floor(local / 0.64));
      const phase = local - idx * 0.64;
      const pop = A.easeOutBack(Math.min(1, phase / 0.24));
      const fade = idx === lines.length - 1 ? 1 : Math.min(1, Math.max(0, (0.64 - phase) / 0.12));
      const rot = [-0.08, 0.07, -0.05][idx];
      const lineY = [258, 214, 284][idx];
      ctx.save();
      ctx.translate(392, lineY);
      ctx.rotate(rot);
      ctx.scale(pop, pop);
      ctx.globalAlpha = fade;
      ctx.font = '900 36px ' + (A.FONT_DISPLAY || 'sans-serif');
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.strokeStyle = INK; ctx.lineWidth = 11;
      ctx.strokeText(lines[idx], 0, 0);
      const cg = ctx.createLinearGradient(0, -22, 0, 22);
      cg.addColorStop(0, '#fff7b0'); cg.addColorStop(0.55, '#ffd23f'); cg.addColorStop(1, '#ff9a1f');
      ctx.fillStyle = idx === 1 ? '#ffffff' : cg;
      ctx.fillText(lines[idx], 0, 0);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore(); /* balance the outer save so the canvas state stack never leaks */
  };
})(typeof window !== 'undefined' ? window : globalThis);
