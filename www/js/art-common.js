/* Urinight Pro — shared art helpers, themed backdrop cache and animated bathroom dressing */
(function (root) {
  'use strict';
  const UP = (root.UP = root.UP || {});
  const A = (UP.Art = UP.Art || {});
  const W = UP.WORLD;

  A.INK = '#132130';
  A.FONT = '"Trebuchet MS", "Arial Rounded MT Bold", "Segoe UI", Roboto, sans-serif';
  A.FONT_DISPLAY = '"Arial Rounded MT Bold", "Trebuchet MS", "Segoe UI", Roboto, sans-serif';

  A.THEMES = {
    day: {
      wallTop: '#d9f4ef', wallBottom: '#a5d9da', grout: '#78b6bb',
      tileA: '#c9efeb', tileB: '#bbe7e5', tileC: '#d5f5f0', tileGloss: 'rgba(255,255,255,.46)',
      ceiling: '#f8f0dd', crown: '#ead8b4', crownShade: '#c8ae82', baseboard: '#27757d', baseHi: '#5fb2b6',
      floorA: '#93d2d6', floorB: '#63abb7', floorLine: '#478e9b', floorHi: 'rgba(255,255,255,.32)',
      skyA: '#62c4ff', skyB: '#d3f3ff', cloud: '#ffffff', sun: '#fff0a8', sunGlow: '#ffe27a',
      rooftop: '#4a98b8', curtain: '#ff8d7c', curtainShade: '#dd6054', curtainLight: '#ffb7a7',
      towel: '#ffd67a', towelStripe: '#fffaf0', towelShade: '#e6b355',
      mirrorA: '#e2f8ff', mirrorB: '#8bd4e9', frame: '#ffbf47', frameDark: '#d48a20',
      paper: '#fff8e7', paperInk: '#23374a', accent: '#ff6b57', leaf: '#3ab88a', pot: '#ff8c6b',
      dust: 'rgba(255,255,255,.55)', ray: 'rgba(255,244,196,.13)', glass: 'rgba(255,255,255,.36)'
    },
    dusk: {
      wallTop: '#f5dadb', wallBottom: '#cfb6d6', grout: '#af8bb2',
      tileA: '#f0d8dd', tileB: '#e6cad8', tileC: '#f8e6e6', tileGloss: 'rgba(255,255,255,.46)',
      ceiling: '#fbead8', crown: '#dcb7a9', crownShade: '#b78d84', baseboard: '#664a80', baseHi: '#a07cb2',
      floorA: '#baa2c6', floorB: '#937cab', floorLine: '#745b8f', floorHi: 'rgba(255,255,255,.3)',
      skyA: '#ff9877', skyB: '#ffe0ad', cloud: '#fff2e8', sun: '#ffe08f', sunGlow: '#ffbd6b',
      rooftop: '#8b5f9b', curtain: '#a77bd9', curtainShade: '#7d52af', curtainLight: '#c9a6f1',
      towel: '#ffce8a', towelStripe: '#fff5e8', towelShade: '#d99c5a',
      mirrorA: '#eef6ff', mirrorB: '#b5c9ef', frame: '#ffc05c', frameDark: '#c9862d',
      paper: '#fff8ec', paperInk: '#3c2a4d', accent: '#ff7a70', leaf: '#4a9d83', pot: '#ff8f70',
      dust: 'rgba(255,236,214,.5)', ray: 'rgba(255,196,142,.13)', glass: 'rgba(255,255,255,.34)'
    },
    night: {
      wallTop: '#213762', wallBottom: '#13213e', grout: '#0b1730',
      tileA: '#263f6b', tileB: '#1d345c', tileC: '#2c4877', tileGloss: 'rgba(160,210,255,.16)',
      ceiling: '#0a1630', crown: '#172b50', crownShade: '#0b1831', baseboard: '#08172f', baseHi: '#2d5387',
      floorA: '#1d385e', floorB: '#12253f', floorLine: '#0a1a34', floorHi: 'rgba(160,215,255,.2)',
      skyA: '#06132e', skyB: '#1f407c', cloud: '#6784b6', sun: '#fff3c4', sunGlow: '#bfd6ff',
      rooftop: '#0c2040', curtain: '#4055ad', curtainShade: '#273a80', curtainLight: '#6a7fd6',
      towel: '#e8c766', towelStripe: '#263f73', towelShade: '#a88436',
      mirrorA: '#a8d0ff', mirrorB: '#4e76bc', frame: '#e9bd52', frameDark: '#a57a23',
      paper: '#f4ecd9', paperInk: '#1a2a4a', accent: '#ffcf5a', leaf: '#2d8f80', pot: '#bd6374',
      dust: 'rgba(255,225,150,.38)', ray: 'rgba(168,205,255,.1)', glass: 'rgba(200,228,255,.2)'
    }
  };

  /* Railway-station restroom: vintage blue tiles over the standard bathroom set. */
  A.THEMES.station = Object.assign({}, A.THEMES.day, {
    wallTop: '#d7ecf6', wallBottom: '#a8cadb', grout: '#7ba3b8',
    tileA: '#cfe6f0', tileB: '#bfdce9', tileC: '#dceff7', tileGloss: 'rgba(255,255,255,.5)',
    ceiling: '#eef3ee', crown: '#c8d8d2', crownShade: '#9fb5ad',
    baseboard: '#2a6a80', baseHi: '#6aa8ba',
    floorA: '#a7c4d0', floorB: '#86a9b8', floorLine: '#658b9c', floorHi: 'rgba(255,255,255,.35)',
    skyA: '#8fb4c4', skyB: '#d9eaf2', rooftop: '#5b7f8f',
    frame: '#d8b45a', frameDark: '#a67c2a', accent: '#e8732a'
  });

  /* ---------- math + colour helpers ---------- */
  const clamp = A.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  const lerp = A.lerp = function (a, b, t) { return a + (b - a) * t; };
  A.easeOutCubic = function (t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  A.easeInOut = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  A.easeOutBack = function (t) { t = clamp(t, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  A.easeOutBounce = function (t) {
    t = clamp(t, 0, 1); const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) { t -= 1.5 / d1; return n1 * t * t + 0.75; }
    if (t < 2.5 / d1) { t -= 2.25 / d1; return n1 * t * t + 0.9375; }
    t -= 2.625 / d1; return n1 * t * t + 0.984375;
  };
  function hexToRgb(hex) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  A.hexToRgb = hexToRgb;
  A.mix = function (hexA, hexB, t) {
    const a = hexToRgb(hexA), b = hexToRgb(hexB); t = clamp(t, 0, 1);
    return 'rgb(' + Math.round(lerp(a[0], b[0], t)) + ',' + Math.round(lerp(a[1], b[1], t)) + ',' + Math.round(lerp(a[2], b[2], t)) + ')';
  };
  A.rgba = function (hex, alpha) {
    const a = hexToRgb(hex);
    return 'rgba(' + a[0] + ',' + a[1] + ',' + a[2] + ',' + alpha + ')';
  };
  A.pressureColor = function (power) {
    power = clamp(power, 0, 1);
    if (power <= 0.5) return A.mix('#2ee68a', '#ffe14d', power / 0.5);
    return A.mix('#ffe14d', '#ff4d4d', (power - 0.5) / 0.5);
  };
  A.pressureHex = function (power) {
    power = clamp(power, 0, 1);
    return power <= 0.5 ? A.mix('#2ee68a', '#ffe14d', power / 0.5) : A.mix('#ffe14d', '#ff4d4d', (power - 0.5) / 0.5);
  };

  /* ---------- canvas path helpers ---------- */
  A.rr = function (ctx, x, y, w, h, r) {
    let rad = r;
    if (Array.isArray(r)) rad = r;
    else rad = Math.min(r == null ? 12 : r, Math.abs(w) / 2, Math.abs(h) / 2);
    if (Array.isArray(rad)) {
      const [tl, tr, br, bl] = rad;
      ctx.beginPath();
      ctx.moveTo(x + tl, y); ctx.lineTo(x + w - tr, y); ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
      ctx.lineTo(x + w, y + h - br); ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
      ctx.lineTo(x + bl, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
      ctx.lineTo(x, y + tl); ctx.quadraticCurveTo(x, y, x + tl, y); ctx.closePath();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x + rad, y); ctx.lineTo(x + w - rad, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad); ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad); ctx.quadraticCurveTo(x, y, x + rad, y); ctx.closePath();
  };
  A.ell = function (ctx, x, y, rx, ry, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, Math.PI * 2);
  };
  A.poly = function (ctx, pts, close) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close !== false) ctx.closePath();
  };
  A.paint = function (ctx, fill, stroke, lw) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 6; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  };
  A.starPath = function (ctx, cx, cy, outer, inner, points, rot) {
    const n = points || 5; ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (rot == null ? -Math.PI / 2 : rot) + i * Math.PI / n;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  };
  A.dropPath = function (ctx, cx, cy, s) {
    // teardrop pointing up, centred around cy, overall height ~2.6*s
    ctx.beginPath();
    ctx.moveTo(cx, cy - 1.45 * s);
    ctx.bezierCurveTo(cx + 0.25 * s, cy - 0.75 * s, cx + 1.05 * s, cy - 0.1 * s, cx + 1.05 * s, cy + 0.45 * s);
    ctx.bezierCurveTo(cx + 1.05 * s, cy + 1.02 * s, cx + 0.58 * s, cy + 1.38 * s, cx, cy + 1.38 * s);
    ctx.bezierCurveTo(cx - 0.58 * s, cy + 1.38 * s, cx - 1.05 * s, cy + 1.02 * s, cx - 1.05 * s, cy + 0.45 * s);
    ctx.bezierCurveTo(cx - 1.05 * s, cy - 0.1 * s, cx - 0.25 * s, cy - 0.75 * s, cx, cy - 1.45 * s);
    ctx.closePath();
  };
  A.line = function (ctx, x1, y1, x2, y2, color, lw) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = lw || 4; ctx.lineCap = 'round'; ctx.stroke();
  };

  /* ---------- static backdrop cache (extends past the 1600x900 arena for full-screen) ---------- */
  const cache = {};
  A.getBackdrop = function (themeName, ext) {
    const key = themeName || 'day';
    let X0 = 0, Y0 = 0, X1 = W.W, Y1 = W.H;
    if (ext) {
      X0 = Math.floor((ext.x0 != null ? ext.x0 : 0) / 100) * 100;
      Y0 = Math.floor((ext.y0 != null ? ext.y0 : 0) / 100) * 100;
      X1 = Math.ceil((ext.x1 != null ? ext.x1 : W.W) / 100) * 100;
      Y1 = Math.ceil((ext.y1 != null ? ext.y1 : W.H) / 100) * 100;
    }
    const ck = key + '|' + X0 + '|' + Y0 + '|' + X1 + '|' + Y1;
    if (cache[ck]) return cache[ck];
    const c = document.createElement('canvas');
    c.width = Math.max(1, X1 - X0); c.height = Math.max(1, Y1 - Y0);
    c.__x0 = X0; c.__y0 = Y0; c.__x1 = X1; c.__y1 = Y1;
    const ctx = c.getContext('2d');
    ctx.save(); ctx.translate(-X0, -Y0);
    drawBackdrop(ctx, A.THEMES[key] || A.THEMES.day, key, { L: X0, T: Y0, R: X1, B: Y1 });
    ctx.restore();
    cache[ck] = c;
    return c;
  };

  function drawBackdrop(ctx, T, theme, bounds) {
    const INK = theme === 'night' ? '#081121' : A.INK;
    const FLOOR = W.FLOOR_Y;
    const X0 = bounds && bounds.L != null ? bounds.L : 0;
    const Y0 = bounds && bounds.T != null ? bounds.T : 0;
    const X1 = bounds && bounds.R != null ? bounds.R : W.W;
    const Y1 = bounds && bounds.B != null ? bounds.B : W.H;
    const XW = X1 - X0;
    const TILE_TOP = Math.min(Y0, 62);

    /* wall */
    const wg = ctx.createLinearGradient(0, Math.min(Y0, 0), 0, FLOOR);
    wg.addColorStop(0, T.wallTop); wg.addColorStop(1, T.wallBottom);
    ctx.fillStyle = wg; ctx.fillRect(X0, Y0, XW, FLOOR - Y0);

    /* ceramic tiles (looped over the full extended bounds so wide screens never show side bars) */
    ctx.save();
    ctx.beginPath(); ctx.rect(X0, TILE_TOP, XW, FLOOR - TILE_TOP); ctx.clip();
    const tw = 120, th = 94, top = 62;
    const rowStart = Math.floor((TILE_TOP - top) / th);
    const rowEnd = Math.ceil((FLOOR - top) / th);
    for (let row = rowStart; row < rowEnd; row++) {
      const y = top + row * th;
      const off = ((row % 2) + 2) % 2 === 0 ? 0 : -tw / 2;
      let colStart = Math.floor((X0 - off) / tw) - 1;
      for (let col = colStart; ; col++) {
        const x = col * tw + off;
        if (x >= X1 + tw) break;
        if (x + tw <= X0) continue;
        const seed = Math.abs(Math.sin((row * 17.3 + col * 9.1 + 1.7) * 12.9898)) % 1;
        let fill = ((row + col) % 2 + 2) % 2 === 0 ? T.tileA : T.tileB;
        if (seed > 0.82) fill = T.tileC;
        if (seed < 0.12) fill = A.mix(T.tileA, T.tileB, 0.75);
        ctx.fillStyle = fill; ctx.fillRect(x, y, tw, th);
        // tile bevel
        ctx.fillStyle = theme === 'night' ? 'rgba(150,200,255,.09)' : 'rgba(255,255,255,.26)';
        ctx.fillRect(x + 5, y + 5, tw - 10, 5); ctx.fillRect(x + 5, y + 5, 4, th - 10);
        ctx.fillStyle = theme === 'night' ? 'rgba(0,0,0,.2)' : 'rgba(30,100,110,.12)';
        ctx.fillRect(x + 5, y + th - 9, tw - 10, 4); ctx.fillRect(x + tw - 8, y + 5, 4, th - 10);
        // glossy ceramic diagonal highlight
        ctx.save(); ctx.globalAlpha = theme === 'night' ? 0.12 : 0.34;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(x + 20, y + 14); ctx.lineTo(x + 58, y + 14); ctx.lineTo(x + 34, y + 34); ctx.lineTo(x + 20, y + 34 + 8); ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = theme === 'night' ? 0.08 : 0.2;
        const sx = x + 24 + seed * 68, sy = y + 28 + seed * 38;
        ctx.beginPath(); ctx.ellipse(sx, sy, 7 + seed * 8, 3.5, -0.45, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    // grout lines
    ctx.strokeStyle = T.grout; ctx.lineWidth = 5;
    for (let row = rowStart; row <= rowEnd; row++) { ctx.beginPath(); ctx.moveTo(X0, top + row * th); ctx.lineTo(X1, top + row * th); ctx.stroke(); }
    for (let row = rowStart; row < rowEnd; row++) {
      const y = top + row * th, off = ((row % 2) + 2) % 2 === 0 ? 0 : -tw / 2;
      const colStart = Math.floor((X0 - off) / tw) - 1;
      for (let col = colStart; ; col++) {
        const x = col * tw + off;
        if (x > X1) break;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + th); ctx.stroke();
      }
    }
    // thin grout highlights
    ctx.strokeStyle = theme === 'night' ? 'rgba(130,180,240,.12)' : 'rgba(255,255,255,.28)'; ctx.lineWidth = 2;
    for (let row = rowStart; row <= rowEnd; row++) { ctx.beginPath(); ctx.moveTo(X0, top + row * th + 3.5); ctx.lineTo(X1, top + row * th + 3.5); ctx.stroke(); }
    ctx.restore();

    // wall ambience gradient
    const shade = ctx.createLinearGradient(0, 62, 0, FLOOR);
    if (theme === 'night') { shade.addColorStop(0, 'rgba(12,30,70,.1)'); shade.addColorStop(0.7, 'rgba(2,8,24,.26)'); shade.addColorStop(1, 'rgba(0,0,0,.38)'); }
    else { shade.addColorStop(0, 'rgba(255,255,255,.12)'); shade.addColorStop(0.72, 'rgba(15,80,95,.04)'); shade.addColorStop(1, 'rgba(10,60,80,.16)'); }
    ctx.fillStyle = shade; ctx.fillRect(X0, TILE_TOP, XW, FLOOR - TILE_TOP);

    /* crown moulding + ceiling strip (extended upward on taller-than-16:9 screens) */
    ctx.fillStyle = T.crown; ctx.fillRect(X0, Y0, XW, 62 - Y0);
    ctx.fillStyle = T.ceiling; ctx.fillRect(X0, Y0, XW, 20 - Y0);
    ctx.fillStyle = 'rgba(255,255,255,.24)'; ctx.fillRect(X0, 20, XW, 7);
    ctx.fillStyle = T.crownShade; ctx.fillRect(X0, 46, XW, 8);
    A.line(ctx, X0, 22, X1, 22, A.rgba('#000000', theme === 'night' ? 0.25 : 0.08), 3);
    A.line(ctx, X0, 62, X1, 62, INK, 6);
    A.line(ctx, X0, 55, X1, 55, 'rgba(255,255,255,.22)', 3);
    if (theme === 'night') {
      // tiny crown stars across the extended span
      const iStart = Math.floor((X0 - 60) / 112), iEnd = Math.ceil((X1 - 60) / 112);
      for (let i = iStart; i <= iEnd; i++) { const x = 60 + i * 112; ctx.fillStyle = 'rgba(255,225,150,.35)'; A.starPath(ctx, x, 36, 5, 2.2, 4, 0); ctx.fill(); }
    }

    /* framed poster "AIM HIGH!" */
    ctx.save();
    ctx.translate(150, 202); ctx.rotate(-0.035);
    ctx.fillStyle = 'rgba(8,24,38,.2)'; A.rr(ctx, -88, -102, 186, 218, 14); ctx.fill();
    A.rr(ctx, -94, -112, 186, 218, 14); A.paint(ctx, T.frame, INK, 7);
    A.rr(ctx, -78, -96, 154, 186, 8); A.paint(ctx, T.paper, null);
    ctx.save(); A.rr(ctx, -78, -96, 154, 186, 8); ctx.clip();
    // mini illustration: arc into bowl
    ctx.strokeStyle = A.rgba('#ffb02e', 0.95); ctx.lineWidth = 5; ctx.setLineDash([8, 7]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-56, 0); ctx.quadraticCurveTo(-8, -80, 40, -28); ctx.stroke(); ctx.setLineDash([]);
    A.ell(ctx, 46, -4, 30, 9, 0); A.paint(ctx, '#ffffff', INK, 4.5);
    A.ell(ctx, 46, -5, 18, 4.5, 0); A.paint(ctx, '#57c9e8', INK, 3);
    A.rr(ctx, 34, 0, 24, 28, 6); A.paint(ctx, '#eef8ff', INK, 4.5);
    A.starPath(ctx, -52, -52, 11, 4.5, 5, -0.2); A.paint(ctx, '#ffd23f', INK, 3);
    ctx.restore();
    ctx.fillStyle = T.paperInk; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 34px ' + A.FONT_DISPLAY;
    ctx.fillText('AIM', 0, 48);
    ctx.fillText('HIGH!', 0, 80);
    ctx.restore();

    /* window */
    drawWindow(ctx, T, theme, INK);

    /* mirror + shelf + soap dispenser */
    drawMirror(ctx, T, theme, INK);

    /* towel rail (towel itself is animated) */
    A.line(ctx, 1318, 150, 1486, 150, INK, 16);
    A.line(ctx, 1318, 150, 1486, 150, '#d7e0e8', 7);
    A.ell(ctx, 1312, 150, 13, 13, 0); A.paint(ctx, T.frame, INK, 4.5);
    A.ell(ctx, 1492, 150, 13, 13, 0); A.paint(ctx, T.frame, INK, 4.5);
    A.ell(ctx, 1308, 146, 4, 4, 0); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();

    /* baseboard */
    ctx.fillStyle = T.baseboard; ctx.fillRect(X0, 722, XW, 42);
    ctx.fillStyle = T.baseHi; ctx.fillRect(X0, 722, XW, 8);
    for (let x = Math.floor(X0 / 200) * 200; x <= X1; x += 200) { A.line(ctx, x, 730, x, 764, A.rgba('#000000', 0.2), 3); }
    A.line(ctx, X0, 722, X1, 722, INK, 6);
    A.line(ctx, X0, 764, X1, 764, INK, 6);

    /* floor */
    const fg = ctx.createLinearGradient(0, FLOOR, 0, Math.max(W.H, Y1));
    fg.addColorStop(0, T.floorA); fg.addColorStop(1, T.floorB);
    ctx.fillStyle = fg; ctx.fillRect(X0, FLOOR, XW, Y1 - FLOOR);
    ctx.save();
    ctx.beginPath(); ctx.rect(X0, FLOOR, XW, Y1 - FLOOR); ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(X0, FLOOR, XW, 10);
    // floor tile rows (perspective-ish), extended downward if the screen is taller than 16:9
    const rows = [{ y: FLOOR, h: 36, tw: 128, off: 20 }, { y: FLOOR + 36, h: 48, tw: 156, off: -36 }, { y: FLOOR + 84, h: 60, tw: 190, off: 28 }];
    let extraRow = 0;
    while (rows[rows.length - 1].y + rows[rows.length - 1].h < Y1 && extraRow < 16) {
      const prev = rows[rows.length - 1];
      extraRow++;
      rows.push({ y: prev.y + prev.h, h: 62, tw: 190 + extraRow * 34, off: extraRow % 2 ? -52 : 36 });
    }
    rows.forEach(function (r) {
      let sx = r.off - r.tw * 2;
      while (sx > X0 - r.tw * 2) sx -= r.tw;
      const iBase = Math.round((sx - (r.off - r.tw * 2)) / r.tw);
      for (let x = sx, i = iBase; x < X1 + r.tw; x += r.tw, i++) {
        if (x + r.tw < X0) continue;
        ctx.fillStyle = ((i % 2) + 2) % 2 === 0 ? A.rgba('#ffffff', theme === 'night' ? 0.035 : 0.07) : 'rgba(0,0,0,.045)';
        ctx.fillRect(x, r.y, r.tw, r.h);
      }
    });
    ctx.strokeStyle = T.floorLine; ctx.lineWidth = 5;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      ctx.beginPath(); ctx.moveTo(X0, r.y); ctx.lineTo(X1, r.y); ctx.stroke();
      let sx = r.off - r.tw * 2;
      while (sx > X0 - r.tw * 2) sx -= r.tw;
      for (let x = sx; x < X1 + r.tw; x += r.tw) { ctx.beginPath(); ctx.moveTo(x, r.y); ctx.lineTo(x, r.y + r.h); ctx.stroke(); }
      // top gloss
      ctx.strokeStyle = T.floorHi; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(X0, r.y + 4); ctx.lineTo(X1, r.y + 4); ctx.stroke();
      ctx.strokeStyle = T.floorLine; ctx.lineWidth = 5;
    }
    // big soft floor reflections across the extended width
    ctx.fillStyle = theme === 'night' ? 'rgba(140,190,255,.07)' : 'rgba(255,255,255,.16)';
    const reflStart = Math.floor((X0 - 210) / 310), reflEnd = Math.ceil((X1 - 210) / 310);
    for (let i = reflStart; i <= reflEnd; i++) {
      ctx.save(); ctx.translate(210 + i * 310, 842 + (((i % 2) + 2) % 2) * 16); ctx.rotate(-0.08);
      A.ell(ctx, 0, 0, 92, 13, 0); ctx.fill(); ctx.restore();
    }
    // window light pool on floor
    const pool = ctx.createLinearGradient(690, FLOOR, 820, W.H);
    pool.addColorStop(0, T.ray); pool.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = pool; ctx.beginPath(); ctx.moveTo(660, FLOOR); ctx.lineTo(930, FLOOR); ctx.lineTo(1010, W.H); ctx.lineTo(580, W.H); ctx.closePath(); ctx.fill();
    ctx.restore();
    A.line(ctx, X0, FLOOR, X1, FLOOR, INK, 7);

    // soft wall light blooms near window
    const bloom = ctx.createRadialGradient(740, 214, 40, 740, 214, 520);
    bloom.addColorStop(0, theme === 'night' ? 'rgba(140,185,255,.12)' : 'rgba(255,252,225,.25)');
    bloom.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = bloom; ctx.fillRect(X0, Y0, XW, Y1 - Y0);
  }

  function drawWindow(ctx, T, theme, INK) {
    // shadow + outer frame
    ctx.fillStyle = 'rgba(8,24,38,.2)'; A.rr(ctx, 616, 106, 280, 246, 20); ctx.fill();
    A.rr(ctx, 606, 94, 280, 242, 20); A.paint(ctx, '#ffffff', INK, 7);
    A.rr(ctx, 616, 104, 260, 218, 14); A.paint(ctx, theme === 'night' ? '#d9e3f3' : '#f2f7f7', null);
    ctx.save();
    A.rr(ctx, 626, 114, 240, 198, 8); ctx.clip();
    // sky
    const sky = ctx.createLinearGradient(0, 114, 0, 312);
    sky.addColorStop(0, T.skyA); sky.addColorStop(1, T.skyB);
    ctx.fillStyle = sky; ctx.fillRect(626, 114, 240, 198);
    // sun / moon
    if (theme === 'night') {
      const glow = ctx.createRadialGradient(790, 166, 6, 790, 166, 74);
      glow.addColorStop(0, 'rgba(255,243,196,.5)'); glow.addColorStop(1, 'rgba(255,243,196,0)');
      ctx.fillStyle = glow; ctx.fillRect(700, 90, 180, 160);
      A.ell(ctx, 790, 166, 34, 34, 0); A.paint(ctx, T.sun, null);
      A.ell(ctx, 806, 155, 30, 30, 0); A.paint(ctx, T.skyA, null);
      // stars
      for (let i = 0; i < 16; i++) {
        const sx = 638 + ((i * 73) % 216), sy = 124 + ((i * 47) % 110);
        ctx.fillStyle = 'rgba(255,246,205,' + (0.45 + (i % 3) * 0.2) + ')';
        A.starPath(ctx, sx, sy, 2.5 + (i % 3), 1.1, 4, i); ctx.fill();
      }
    } else {
      const glow = ctx.createRadialGradient(700, 158, 8, 700, 158, 84);
      glow.addColorStop(0, T.sunGlow); glow.addColorStop(0.45, A.rgba('#ffe27a', 0.45)); glow.addColorStop(1, 'rgba(255,240,160,0)');
      ctx.fillStyle = glow; ctx.fillRect(626, 110, 160, 130);
      A.ell(ctx, 700, 158, 26, 26, 0); A.paint(ctx, T.sun, null);
      A.ell(ctx, 692, 151, 9, 6, -0.4); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
    }
    // clouds
    function cloud(x, y, s, alpha) {
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.fillStyle = T.cloud;
      A.ell(ctx, x, y, 26 * s, 14 * s, 0); ctx.fill();
      A.ell(ctx, x + 22 * s, y - 8 * s, 20 * s, 15 * s, 0); ctx.fill();
      A.ell(ctx, x + 46 * s, y, 22 * s, 12 * s, 0); ctx.fill();
      A.rr(ctx, x - 24 * s, y, 92 * s, 15 * s, 8 * s); ctx.fill();
      ctx.restore();
    }
    cloud(650, 186, 0.8, theme === 'night' ? 0.25 : 0.92);
    cloud(776, 236, 0.7, theme === 'night' ? 0.2 : 0.82);
    cloud(824, 182, 0.48, theme === 'night' ? 0.16 : 0.72);
    // distant rooftops
    ctx.fillStyle = T.rooftop;
    ctx.beginPath(); ctx.moveTo(626, 312); ctx.lineTo(626, 284); ctx.lineTo(654, 284); ctx.lineTo(654, 268); ctx.lineTo(678, 268); ctx.lineTo(678, 292); ctx.lineTo(708, 292); ctx.lineTo(718, 272); ctx.lineTo(728, 292); ctx.lineTo(760, 292); ctx.lineTo(760, 278); ctx.lineTo(790, 278); ctx.lineTo(790, 296); ctx.lineTo(824, 296); ctx.lineTo(824, 270); ctx.lineTo(852, 270); ctx.lineTo(866, 286); ctx.lineTo(866, 312); ctx.closePath(); ctx.fill();
    if (theme === 'night') {
      for (let i = 0; i < 7; i++) { ctx.fillStyle = 'rgba(255,220,120,.8)'; ctx.fillRect(638 + i * 31, 296 + (i % 2) * 3, 6, 7); }
    }
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.beginPath(); ctx.moveTo(640, 114); ctx.lineTo(700, 114); ctx.lineTo(652, 312); ctx.lineTo(626, 312); ctx.lineTo(626, 160); ctx.closePath(); ctx.fill();
    ctx.restore();
    // muntins
    ctx.fillStyle = '#ffffff'; A.rr(ctx, 738, 118, 13, 194, 4); ctx.fill();
    A.rr(ctx, 630, 204, 234, 12, 4); ctx.fill();
    A.line(ctx, 744.5, 118, 744.5, 312, 'rgba(20,50,70,.12)', 2);
    // sill
    ctx.fillStyle = 'rgba(8,24,38,.18)'; A.rr(ctx, 588, 342, 322, 22, 10); ctx.fill();
    A.rr(ctx, 584, 330, 324, 22, 10); A.paint(ctx, '#ffffff', INK, 6.5);
    A.line(ctx, 604, 336, 884, 336, 'rgba(255,255,255,.9)', 4);
    // little cactus pot on sill
    drawPlant(ctx, 874, 330, 0.62, T, INK);
    if (theme === 'station') drawStationExtras(ctx, T, INK);
  }

  /* Railway-station restroom dressing: hanging sign, departures board, queue ropes,
     flickering tube light, wet-floor puddles and a caution sign. */
  function drawStationExtras(ctx, T, INK) {
    ctx.save();
    /* hanging station sign */
    A.line(ctx, 640, 0, 640, 94, INK, 6); A.line(ctx, 960, 0, 960, 94, INK, 6);
    A.rr(ctx, 580, 90, 440, 94, 14); A.paint(ctx, '#123a52', INK, 7);
    ctx.fillStyle = '#ffd23f'; ctx.font = '900 38px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('RAILWAY STATION', 800, 124);
    ctx.fillStyle = '#d9eefb'; ctx.font = '700 19px sans-serif';
    ctx.fillText('PUBLIC RESTROOM · PLATFORM 1', 800, 158);

    /* departures board */
    A.rr(ctx, 96, 196, 296, 146, 12); A.paint(ctx, '#0d2433', INK, 6);
    A.rr(ctx, 108, 208, 272, 122, 8); A.paint(ctx, '#0a1c28', '#2b4a5c', 3);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === 1 ? '#ffd23f' : '#6fe3a8';
      ctx.fillRect(120, 220 + i * 27, 90 + (i % 3) * 18, 8);
      ctx.fillStyle = '#d9eefb'; ctx.fillRect(228, 220 + i * 27, 60, 8);
      ctx.fillStyle = '#ff9a6b'; ctx.fillRect(300, 220 + i * 27, 48, 8);
    }

    /* queue barrier ropes */
    for (let i = 0; i < 4; i++) {
      const x = 1010 + i * 150;
      A.rr(ctx, x - 6, 520, 12, 92, 5); A.paint(ctx, '#d8b45a', INK, 4);
      A.ell(ctx, x, 512, 11, 11, 0); A.paint(ctx, '#ffd23f', INK, 4);
      A.ell(ctx, x, 612, 22, 7, 0); A.paint(ctx, '#b08a3a', INK, 4);
      if (i < 3) {
        ctx.beginPath(); ctx.moveTo(x + 11, 522); ctx.quadraticCurveTo(x + 86, 560, x + 139, 522);
        ctx.strokeStyle = '#b8323f'; ctx.lineWidth = 8; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 11, 522); ctx.quadraticCurveTo(x + 86, 550, x + 139, 522);
        ctx.strokeStyle = 'rgba(255,140,150,.5)'; ctx.lineWidth = 3; ctx.stroke();
      }
    }

    /* flickering tube light */
    ctx.globalAlpha = 0.8;
    A.rr(ctx, 700, 40, 200, 14, 7); A.paint(ctx, '#fff6c9', INK, 4);
    ctx.globalAlpha = 1;

    /* wet floor puddles */
    [[380, 720, 120, 22], [1180, 736, 150, 26], [860, 742, 90, 16]].forEach(function (q) {
      A.ell(ctx, q[0], q[1], q[2], q[3], 0); ctx.fillStyle = 'rgba(150,210,235,.4)'; ctx.fill();
      A.ell(ctx, q[0] - q[2] * 0.2, q[1] - q[3] * 0.2, q[2] * 0.4, q[3] * 0.3, 0); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
    });

    /* caution wet-floor sign */
    A.poly(ctx, [[520, 690], [560, 690], [566, 748], [514, 748]]); A.paint(ctx, '#ffd23f', INK, 5);
    ctx.fillStyle = INK; ctx.font = '900 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('CAUTION', 540, 716); ctx.font = '700 10px sans-serif'; ctx.fillText('WET FLOOR', 540, 732);
    ctx.restore();
  }

  function drawMirror(ctx, T, theme, INK) {
    ctx.fillStyle = 'rgba(8,24,38,.22)'; A.rr(ctx, 322, 132, 198, 252, 36); ctx.fill();
    A.rr(ctx, 310, 116, 198, 252, 38); A.paint(ctx, theme === 'night' ? '#2e5588' : '#2b8b92', INK, 7);
    A.rr(ctx, 322, 128, 174, 228, 28); A.paint(ctx, T.frame, INK, 4.5);
    A.rr(ctx, 332, 138, 154, 208, 22); A.paint(ctx, T.mirrorA, INK, 4.5);
    ctx.save(); A.rr(ctx, 332, 138, 154, 208, 22); ctx.clip();
    const g = ctx.createLinearGradient(332, 138, 486, 346);
    g.addColorStop(0, T.mirrorA); g.addColorStop(0.55, T.mirrorB); g.addColorStop(1, T.mirrorA);
    ctx.fillStyle = g; ctx.fillRect(332, 138, 154, 208);
    // reflection of a window & tiles
    ctx.fillStyle = theme === 'night' ? 'rgba(255,225,150,.18)' : 'rgba(255,255,255,.34)';
    A.rr(ctx, 370, 168, 72, 84, 10); ctx.fill();
    A.line(ctx, 406, 168, 406, 252, 'rgba(255,255,255,.35)', 5);
    A.line(ctx, 370, 208, 442, 208, 'rgba(255,255,255,.35)', 5);
    ctx.fillStyle = theme === 'night' ? 'rgba(150,195,255,.13)' : 'rgba(255,255,255,.22)';
    for (let i = 0; i < 4; i++) { ctx.fillRect(338, 270 + i * 20, 142, 3); }
    // classic gloss slashes
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.beginPath(); ctx.moveTo(350, 138); ctx.lineTo(394, 138); ctx.lineTo(356, 346); ctx.lineTo(332, 346); ctx.lineTo(332, 190); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.beginPath(); ctx.moveTo(408, 138); ctx.lineTo(422, 138); ctx.lineTo(384, 346); ctx.lineTo(372, 346); ctx.closePath(); ctx.fill();
    // tiny reflected bubbles
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    A.ell(ctx, 452, 180, 10, 10, 0); ctx.stroke(); A.ell(ctx, 436, 156, 5, 5, 0); ctx.stroke();
    ctx.restore();
    // rivets
    for (const p of [[318, 138], [500, 138], [318, 346], [500, 346]]) { A.ell(ctx, p[0], p[1], 4.5, 4.5, 0); ctx.fillStyle = '#fff2c4'; ctx.fill(); A.ell(ctx, p[0], p[1], 4.5, 4.5, 0); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); }
    // shelf + brackets
    A.line(ctx, 304, 388, 304, 414, INK, 7); A.line(ctx, 516, 388, 516, 414, INK, 7);
    A.line(ctx, 304, 414, 334, 386, INK, 6); A.line(ctx, 516, 414, 486, 386, INK, 6);
    ctx.fillStyle = 'rgba(8,24,38,.2)'; A.rr(ctx, 304, 390, 232, 16, 8); ctx.fill();
    A.rr(ctx, 296, 378, 236, 17, 8); A.paint(ctx, '#ffffff', INK, 6);
    A.line(ctx, 312, 383, 514, 383, 'rgba(255,255,255,.85)', 3);
    // soap dispenser
    ctx.save();
    A.rr(ctx, 450, 324, 46, 56, 14); A.paint(ctx, A.mix(T.accent, '#ffffff', 0.25), INK, 5.5);
    ctx.save(); A.rr(ctx, 450, 324, 46, 56, 14); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(458, 328, 10, 48);
    ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(482, 324, 14, 60);
    ctx.restore();
    A.rr(ctx, 442, 318, 62, 16, 8); A.paint(ctx, '#ffffff', INK, 5);
    A.line(ctx, 473, 318, 473, 298, INK, 6);
    A.rr(ctx, 460, 292, 38, 10, 5); A.paint(ctx, '#ffffff', INK, 5);
    // label with drop
    A.rr(ctx, 461, 342, 24, 24, 6); A.paint(ctx, '#ffffff', INK, 3);
    A.dropPath(ctx, 473, 354, 5.5); A.paint(ctx, theme === 'night' ? '#5b7fd6' : '#39b8d6', INK, 2.2);
    ctx.restore();
  }

  function drawPlant(ctx, x, y, s, T, INK) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // pot
    A.poly(ctx, [[-20, -32], [20, -32], [14, 0], [-14, 0]]); A.paint(ctx, T.pot, INK, 7);
    A.rr(ctx, -24, -38, 48, 10, 5); A.paint(ctx, A.mix(T.pot, '#ffffff', 0.2), INK, 6);
    // leaves
    A.ell(ctx, -13, -58, 12, 26, -0.5); A.paint(ctx, T.leaf, INK, 6);
    A.ell(ctx, 14, -62, 12, 28, 0.5); A.paint(ctx, T.leaf, INK, 6);
    A.ell(ctx, 0, -76, 13, 32, 0); A.paint(ctx, A.mix(T.leaf, '#ffffff', 0.16), INK, 6);
    A.line(ctx, 0, -40, 0, -64, INK, 5);
    A.line(ctx, -2, -62, -10, -72, 'rgba(255,255,255,.4)', 4);
    ctx.restore();
  }
  A.drawPlant = drawPlant;

  /* ---------- animated background dressing (curtains, towel, mirror glint, light) ---------- */
  A.drawBackdropDynamic = function (ctx, t, windPx, themeName) {
    const T = A.THEMES[themeName] || A.THEMES.day;
    const theme = themeName || 'day';
    const INK = theme === 'night' ? '#081121' : A.INK;
    const norm = clamp((windPx || 0) / 150, -1.5, 1.5);
    const speedK = 0.55 + Math.abs(norm) * 0.85;

    // soft sun shafts from window
    ctx.save();
    const rayAlpha = theme === 'night' ? 0.08 : 0.12;
    ctx.globalAlpha = rayAlpha + Math.abs(norm) * 0.02;
    const rg = ctx.createLinearGradient(740, 110, 760, 760);
    rg.addColorStop(0, theme === 'night' ? '#bcd4ff' : '#fff5c9'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    for (let i = 0; i < 3; i++) {
      const x0 = 646 + i * 56, wob = Math.sin(t * 0.5 + i) * 8;
      ctx.beginPath(); ctx.moveTo(x0, 310); ctx.lineTo(x0 + 34, 310); ctx.lineTo(x0 + 120 + wob, 830); ctx.lineTo(x0 - 30 + wob, 830); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // clouds drift inside the glass
    ctx.save(); A.rr(ctx, 626, 114, 240, 198, 8); ctx.clip();
    ctx.globalAlpha = theme === 'night' ? 0.35 : 0.65;
    const drift = (t * (12 + Math.abs(norm) * 36)) % 300;
    drawCloudSimple(ctx, 640 + drift, 152, 0.55, T.cloud);
    drawCloudSimple(ctx, 820 + ((drift * 0.6) % 300) - 280, 242, 0.45, T.cloud);
    // shooting sparkle
    const sh = (t * 0.35) % 1;
    if (sh < 0.16) {
      ctx.globalAlpha = (0.16 - sh) / 0.16 * 0.9;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(650 + sh * 620, 138); ctx.lineTo(668 + sh * 620, 152); ctx.stroke();
    }
    ctx.restore();

    // curtain rod
    A.line(ctx, 560, 92, 932, 92, INK, 15);
    A.line(ctx, 560, 92, 932, 92, T.frame, 6.5);
    A.ell(ctx, 552, 92, 13, 13, 0); A.paint(ctx, T.frame, INK, 4.5);
    A.ell(ctx, 932, 92, 13, 13, 0); A.paint(ctx, T.frame, INK, 4.5);
    A.ell(ctx, 548, 88, 4, 4, 0); ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fill();

    // curtains
    const panels = [{ x: 573, w: 82, side: -1 }, { x: 827, w: 82, side: 1 }];
    for (let pi = 0; pi < panels.length; pi++) {
      const p = panels[pi];
      const top = 98, bottom = 372;
      const swing = norm * 48 * speedK + Math.sin(t * 2.15 + pi * 1.5) * 6 * (0.6 + Math.abs(norm) * 0.5) + Math.sin(t * 3.7 + pi) * 2.5;
      const wave = Math.sin(t * 2.8 + pi * 1.1) * 5;
      const bx = p.x, bw = p.w;
      ctx.save();
      // shadow behind
      ctx.fillStyle = 'rgba(8,24,38,.14)';
      ctx.beginPath(); ctx.moveTo(bx + 8, top); ctx.lineTo(bx + bw + 8, top); ctx.quadraticCurveTo(bx + bw + swing * 0.6 + 8, (top + bottom) / 2, bx + bw + swing + 8, bottom + 6); ctx.lineTo(bx + swing + 8, bottom + 6); ctx.quadraticCurveTo(bx + swing * 0.3 + 8, (top + bottom) / 2, bx + 8, top); ctx.closePath(); ctx.fill();
      // cloth body
      const path = new Path2D();
      path.moveTo(bx, top); path.lineTo(bx + bw, top);
      path.bezierCurveTo(bx + bw + swing * 0.25, top + 92, bx + bw + swing * 0.65, top + 190, bx + bw + swing, bottom + wave);
      path.quadraticCurveTo(bx + bw * 0.55 + swing, bottom + wave + 14, bx + swing, bottom - wave * 0.4);
      path.bezierCurveTo(bx + swing * 0.55, top + 190, bx + swing * 0.15, top + 90, bx, top);
      path.closePath();
      const cg = ctx.createLinearGradient(bx - 20, 0, bx + bw + 50, 0);
      cg.addColorStop(0, T.curtainShade); cg.addColorStop(0.3, T.curtain); cg.addColorStop(0.55, T.curtainLight); cg.addColorStop(0.72, T.curtain); cg.addColorStop(1, T.curtainShade);
      ctx.fillStyle = cg; ctx.fill(path);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke(path);
      // folds
      ctx.save(); ctx.clip(path);
      for (let k = 1; k <= 4; k++) {
        const fx = bx + (bw * k) / 5;
        const s = swing * (0.55 + k * 0.1);
        ctx.strokeStyle = k % 2 === 0 ? A.rgba(T.curtainShade, 0.7) : A.rgba(T.curtainLight, 0.75);
        ctx.lineWidth = k % 2 === 0 ? 5.5 : 4;
        ctx.beginPath(); ctx.moveTo(fx, top + 6); ctx.bezierCurveTo(fx + s * 0.2, top + 90, fx + s * 0.62, top + 188, fx + s, bottom + 12); ctx.stroke();
      }
      // bottom hem
      ctx.strokeStyle = A.rgba(T.curtainShade, 0.7); ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(bx + swing - 6, bottom - 14); ctx.quadraticCurveTo(bx + bw * 0.55 + swing, bottom + wave, bx + bw + swing + 6, bottom - 14); ctx.stroke();
      // night star pattern
      if (theme === 'night') {
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = 'rgba(255,226,150,.5)';
          A.starPath(ctx, bx + 14 + (i * 23) % (bw - 22), top + 34 + ((i * 47) % 190), 4, 1.7, 4, i); ctx.fill();
        }
      }
      ctx.restore();
      // loops on rod
      for (let r = 0; r < 5; r++) {
        const rx = bx + 8 + (bw - 16) * (r / 4);
        A.rr(ctx, rx - 5, top - 14, 10, 22, 5); A.paint(ctx, T.frame, INK, 3.5);
      }
      ctx.restore();
    }

    // towel (gentle sway)
    ctx.save();
    const shift = clamp(norm * 14, -18, 18) + Math.sin(t * 1.5) * 3.5;
    const tx = 1350, ty = 139, twd = 104, thg = 214;
    ctx.translate(tx, ty);
    // shadow
    ctx.fillStyle = 'rgba(8,24,38,.14)'; A.rr(ctx, 8, 8, twd, thg, 14); ctx.fill();
    const tp = new Path2D();
    tp.moveTo(0, 0); tp.lineTo(twd, 0); tp.lineTo(twd + shift * 0.7, thg - 14); tp.quadraticCurveTo(twd * 0.62 + shift, thg + 10, twd * 0.5 + shift, thg);
    tp.quadraticCurveTo(twd * 0.3 + shift, thg - 2, shift, thg - 10); tp.lineTo(0, 0); tp.closePath();
    const tg = ctx.createLinearGradient(0, 0, twd, 0);
    tg.addColorStop(0, T.towelShade); tg.addColorStop(0.25, T.towel); tg.addColorStop(0.62, A.mix(T.towel, '#ffffff', 0.25)); tg.addColorStop(1, T.towelShade);
    ctx.fillStyle = tg; ctx.fill(tp); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke(tp);
    ctx.save(); ctx.clip(tp);
    // stripes
    ctx.fillStyle = T.towelStripe;
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(0, 146 + i * 16); ctx.transform(1, 0, -0.06, 1, 0, 0); ctx.fillRect(-10, 0, twd + 80, 7); ctx.restore();
    }
    ctx.fillStyle = A.rgba(T.towelShade, 0.55); ctx.fillRect(64, 0, 8, thg + 20);
    ctx.fillStyle = A.rgba(T.towelShade, 0.35); ctx.fillRect(84, 0, 5, thg + 20);
    ctx.restore();
    // hanging loop
    A.rr(ctx, twd * 0.5 - 12, -10, 24, 22, 9); A.paint(ctx, null, INK, 5);
    ctx.restore();

    // mirror travelling glint
    const cycle = (t * 0.22) % 1;
    ctx.save(); A.rr(ctx, 332, 138, 154, 208, 22); ctx.clip();
    const gx = 320 + cycle * 240;
    ctx.globalAlpha = 0.32; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(gx, 138); ctx.lineTo(gx + 26, 138); ctx.lineTo(gx - 20, 346); ctx.lineTo(gx - 46, 346); ctx.closePath(); ctx.fill();
    ctx.restore();
    // sparkle at mirror corner
    const tw = 0.5 + 0.5 * Math.sin(t * 2.2);
    if (tw > 0.55) {
      ctx.save(); ctx.globalAlpha = (tw - 0.55) / 0.45; ctx.translate(492, 146); ctx.fillStyle = '#fff9dd';
      A.starPath(ctx, 0, 0, 15, 3.5, 4, 0); ctx.fill(); ctx.restore();
    }

    // floating soap bubbles / dust motes
    for (let i = 0; i < 9; i++) {
      const bx = 340 + ((i * 193 + t * (10 + i * 2.2)) % 1240);
      const by = 160 + ((i * 97 + Math.sin(t * 0.7 + i) * 34 + 50) % 500);
      const r = 4 + (i % 4) * 2.2;
      ctx.save(); ctx.globalAlpha = 0.22 + 0.12 * Math.sin(t * 1.7 + i);
      ctx.strokeStyle = theme === 'night' ? '#ffe1a0' : '#ffffff'; ctx.lineWidth = 2.2;
      A.ell(ctx, bx, by, r, r, 0); ctx.stroke();
      A.ell(ctx, bx - r * 0.3, by - r * 0.3, r * 0.24, r * 0.16, -0.6); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
      ctx.restore();
    }
  };

  function drawCloudSimple(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    A.ell(ctx, x, y, 28 * s, 15 * s, 0); ctx.fill();
    A.ell(ctx, x + 24 * s, y - 9 * s, 21 * s, 16 * s, 0); ctx.fill();
    A.ell(ctx, x + 48 * s, y - 1 * s, 22 * s, 12 * s, 0); ctx.fill();
    A.rr(ctx, x - 24 * s, y, 94 * s, 15 * s, 7 * s); ctx.fill();
  }
})(typeof window !== 'undefined' ? window : globalThis);
