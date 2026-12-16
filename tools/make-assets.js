/* Generates the Android launcher icons, adaptive foregrounds and splash screens
   from original Canvas 2D artwork (same palette and line style as the game).

   Usage:  npm install --no-save @napi-rs/canvas
           NODE_PATH=./node_modules node tools/make-assets.js

   Optional fonts (any TTF path) via env vars:
     UP_FONT_DISPLAY=/path/LuckiestGuy-Regular.ttf
     UP_FONT_BODY=/path/Nunito-Bold.ttf
*/
'use strict';
const fs = require('fs');
const path = require('path');
let canvasLib;
try { canvasLib = require('@napi-rs/canvas'); } catch (e) {
  console.error('@napi-rs/canvas is required: npm install --no-save @napi-rs/canvas');
  process.exit(2);
}
const { createCanvas, GlobalFonts } = canvasLib;
const ROOT = path.join(__dirname, '..');
const RES = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');
const ASSETS = path.join(ROOT, 'assets');

let FONT_DISPLAY = 'sans-serif';
let FONT_BODY = 'sans-serif';
function tryFont(p, family) {
  try { if (p && fs.existsSync(p) && GlobalFonts.registerFromPath(p, family)) return true; } catch (e) {}
  return false;
}
if (process.env.UP_FONT_DISPLAY) { if (tryFont(process.env.UP_FONT_DISPLAY, 'UPDisplay')) FONT_DISPLAY = 'UPDisplay'; }
if (process.env.UP_FONT_BODY) { if (tryFont(process.env.UP_FONT_BODY, 'UPBody')) FONT_BODY = 'UPBody'; }

const INK = '#132130';
const GOLD = '#ffd23f';

/* ---------- path helpers ---------- */
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
function ell(ctx, cx, cy, rx, ry, rot) {
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot || 0, 0, Math.PI * 2); ctx.closePath();
}
function fillStroke(ctx, fill, stroke, lw) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function dropPath(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - 2.35 * r);
  ctx.bezierCurveTo(cx + 0.35 * r, cy - 1.25 * r, cx + 1.15 * r, cy - 0.55 * r, cx + 1.15 * r, cy + 0.15 * r);
  ctx.bezierCurveTo(cx + 1.15 * r, cy + 0.95 * r, cx + 0.55 * r, cy + 1.3 * r, cx, cy + 1.3 * r);
  ctx.bezierCurveTo(cx - 0.55 * r, cy + 1.3 * r, cx - 1.15 * r, cy + 0.95 * r, cx - 1.15 * r, cy + 0.15 * r);
  ctx.bezierCurveTo(cx - 1.15 * r, cy - 0.55 * r, cx - 0.35 * r, cy - 1.25 * r, cx, cy - 2.35 * r);
  ctx.closePath();
}
function star4(ctx, cx, cy, r, inner, n) {
  n = n || 4; inner = inner || r * 0.38;
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / n;
    const rad = (i % 2 === 0) ? r : inner;
    const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/* ---------- backdrop (1024-space tile wall, works at any size) ---------- */
function paintTileBackdrop(ctx, w, h, opts) {
  opts = opts || {};
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#15476a'); g.addColorStop(0.55, '#0c2c47'); g.addColorStop(1, '#071a2e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const cx = w * 0.5, cy = h * 0.47;
  const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.62);
  rg.addColorStop(0, 'rgba(86, 214, 226, 0.50)'); rg.addColorStop(0.55, 'rgba(44, 150, 186, 0.20)'); rg.addColorStop(1, 'rgba(8, 26, 46, 0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);

  // glossy tile grid
  const tile = w / 8;
  ctx.save();
  ctx.lineWidth = Math.max(2, tile * 0.038);
  for (let i = 0; i <= 8; i++) {
    const x = i * tile;
    ctx.strokeStyle = 'rgba(255,255,255,0.055)';
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    ctx.strokeStyle = 'rgba(2,12,24,0.16)';
    ctx.beginPath(); ctx.moveTo(x + ctx.lineWidth, 0); ctx.lineTo(x + ctx.lineWidth, h); ctx.stroke();
  }
  for (let j = 0; j * tile <= h; j++) {
    const y = j * tile;
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    ctx.strokeStyle = 'rgba(2,12,24,0.14)';
    ctx.beginPath(); ctx.moveTo(0, y + ctx.lineWidth); ctx.lineTo(w, y + ctx.lineWidth); ctx.stroke();
  }
  // diagonal gloss streaks per tile
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let j = 0; j * tile < h; j++) {
    for (let i = 0; i < 8; i++) {
      if ((i + j) % 3 !== 0) continue;
      const x = i * tile, y = j * tile;
      ctx.beginPath();
      ctx.moveTo(x + tile * 0.12, y + tile * 0.05);
      ctx.lineTo(x + tile * 0.32, y + tile * 0.05);
      ctx.lineTo(x + tile * 0.08, y + tile * 0.62);
      ctx.lineTo(x + tile * 0.02, y + tile * 0.62);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();

  if (!opts.noFloor) {
    const fy = h * 0.82;
    const fg = ctx.createLinearGradient(0, fy, 0, h);
    fg.addColorStop(0, '#0d3d56'); fg.addColorStop(1, '#05182a');
    ctx.fillStyle = fg; ctx.fillRect(0, fy, w, h - fy);
    ctx.fillStyle = 'rgba(127, 233, 255, 0.30)'; ctx.fillRect(0, fy, w, Math.max(3, h * 0.008));
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let i = 0; i < 5; i++) ctx.fillRect(i * w / 5, fy + h * 0.02, Math.max(2, w * 0.004), h);
  }
  // corner vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.max(w, h) * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(1,8,18,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
}

/* ---------- Amit caricature bust for icon / splash (Amit Edition) ---------- */
function drawAmit(ctx) {
  const INKC = INK;
  ctx.save();

  /* shoulders: olive overshirt open over a bright red crew-neck tee */
  ctx.beginPath();
  ctx.moveTo(236, 700); ctx.lineTo(236, 610);
  ctx.bezierCurveTo(238, 552, 278, 522, 322, 512);
  ctx.lineTo(388, 512);
  ctx.bezierCurveTo(434, 522, 470, 556, 474, 612);
  ctx.lineTo(474, 700); ctx.closePath();
  const jg = ctx.createLinearGradient(236, 520, 474, 700);
  jg.addColorStop(0, '#b6c765'); jg.addColorStop(0.55, '#7f8f3f'); jg.addColorStop(1, '#56642a');
  fillStroke(ctx, jg, INKC, 22);
  // overshirt fold highlights
  ctx.save(); ctx.strokeStyle = 'rgba(224,240,156,0.55)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(258, 560); ctx.bezierCurveTo(252, 606, 256, 652, 266, 686); ctx.stroke();
  ctx.restore();

  // red t-shirt center panel
  ctx.beginPath();
  ctx.moveTo(318, 518); ctx.quadraticCurveTo(354, 556, 392, 518);
  ctx.lineTo(416, 612); ctx.lineTo(416, 700); ctx.lineTo(300, 700); ctx.lineTo(300, 608); ctx.closePath();
  const tg = ctx.createLinearGradient(300, 520, 416, 700);
  tg.addColorStop(0, '#f4644c'); tg.addColorStop(1, '#cf3520');
  fillStroke(ctx, tg, INKC, 16);

  // open overshirt lapels
  ctx.beginPath(); ctx.moveTo(308, 512); ctx.lineTo(360, 574); ctx.lineTo(336, 650); ctx.lineTo(286, 566); ctx.closePath();
  fillStroke(ctx, '#a2b354', INKC, 10);
  ctx.beginPath(); ctx.moveTo(398, 512); ctx.lineTo(350, 574); ctx.lineTo(376, 650); ctx.lineTo(424, 566); ctx.closePath();
  fillStroke(ctx, '#5f6e30', INKC, 10);

  // neck
  rr(ctx, 336, 468, 42, 54, 16); fillStroke(ctx, '#9d6841', INKC, 14);
  ctx.fillStyle = 'rgba(84,44,22,0.32)'; rr(ctx, 336, 468, 42, 18, 10); ctx.fill();

  // rudraksha bead necklace peeking at the neckline
  ctx.save();
  ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(324, 512); ctx.quadraticCurveTo(356, 546, 390, 512); ctx.stroke();
  [[326, 516], [337, 527], [350, 533], [363, 530], [375, 522], [385, 513]].forEach(function (b) {
    ell(ctx, b[0], b[1], 8, 8.4, 0); fillStroke(ctx, '#7d4c23', '#2a1608', 4);
    ell(ctx, b[0] - 2.4, b[1] - 2.6, 2.4, 2.2, -0.4); ctx.fillStyle = 'rgba(255,214,150,0.65)'; ctx.fill();
  });
  ctx.restore();

  // ears (his left ear on viewer's right wears the stud)
  ell(ctx, 276, 404, 19, 24, -0.12); fillStroke(ctx, '#c98d5f', INKC, 13);
  ell(ctx, 278, 406, 7, 11, -0.2); ctx.fillStyle = 'rgba(112,62,34,0.62)'; ctx.fill();
  ell(ctx, 432, 406, 16, 22, 0.16); fillStroke(ctx, '#b77c50', INKC, 13);
  ell(ctx, 432, 408, 6, 9, 0.2); ctx.fillStyle = 'rgba(112,62,34,0.62)'; ctx.fill();
  ell(ctx, 436, 427, 8.2, 8.2, 0); fillStroke(ctx, '#20242e', INKC, 5.5);
  ell(ctx, 433.8, 424.8, 2.8, 2.8, 0); ctx.fillStyle = '#e6eef7'; ctx.fill();

  /* hair back volume (behind the head) */
  ell(ctx, 352, 336, 106, 84, -0.08); fillStroke(ctx, '#111319', INKC, 20);

  /* head */
  ell(ctx, 354, 396, 82, 88, 0);
  const hg = ctx.createLinearGradient(272, 318, 438, 474);
  hg.addColorStop(0, '#e6b486'); hg.addColorStop(0.5, '#c98d5f'); hg.addColorStop(1, '#9d6841');
  ctx.fillStyle = hg; ctx.fill();
  ctx.save(); ell(ctx, 354, 396, 82, 88, 0); ctx.clip();
  ctx.fillStyle = 'rgba(104,58,30,0.24)';
  ctx.beginPath(); ctx.moveTo(312, 452); ctx.quadraticCurveTo(360, 490, 440, 430); ctx.lineTo(448, 500); ctx.lineTo(292, 500); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,176,0.3)'; ell(ctx, 340, 348, 30, 14, -0.35); ctx.fill();
  ctx.fillStyle = 'rgba(214,96,74,0.26)'; ell(ctx, 398, 430, 16, 9, -0.1); ctx.fill(); ell(ctx, 310, 430, 14, 8, -0.1); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = INKC; ctx.lineWidth = 20; ctx.lineJoin = 'round'; ctx.stroke();

  // nose
  ell(ctx, 357, 412, 15, 11, 0.06);
  const ng = ctx.createLinearGradient(340, 398, 378, 426); ng.addColorStop(0, '#e4b183'); ng.addColorStop(1, '#c98d5f');
  fillStroke(ctx, ng, INKC, 10);
  ctx.strokeStyle = 'rgba(96,52,26,0.6)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(350, 419); ctx.quadraticCurveTo(357, 423, 365, 419); ctx.stroke();

  /* wavy black hair swept up and to the side */
  ctx.beginPath();
  ctx.moveTo(268, 408);
  ctx.bezierCurveTo(250, 376, 256, 336, 282, 318);
  ctx.bezierCurveTo(272, 288, 296, 258, 326, 268);
  ctx.bezierCurveTo(340, 236, 386, 226, 408, 256);
  ctx.bezierCurveTo(438, 240, 468, 268, 456, 300);
  ctx.bezierCurveTo(472, 322, 460, 356, 442, 374);
  ctx.bezierCurveTo(440, 392, 434, 404, 426, 412);
  ctx.bezierCurveTo(418, 374, 400, 340, 368, 328);
  ctx.bezierCurveTo(338, 318, 304, 326, 288, 348);
  ctx.bezierCurveTo(278, 364, 272, 388, 268, 408);
  ctx.closePath();
  const hgr = ctx.createLinearGradient(260, 240, 470, 410);
  hgr.addColorStop(0, '#2b3040'); hgr.addColorStop(0.5, '#151821'); hgr.addColorStop(1, '#08090e');
  ctx.fillStyle = hgr; ctx.fill();
  ctx.strokeStyle = INKC; ctx.lineWidth = 20; ctx.lineJoin = 'round'; ctx.stroke();
  // sweeping wavy highlights
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(126,140,174,0.58)'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(300, 300); ctx.bezierCurveTo(324, 268, 366, 256, 404, 276); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(406, 264); ctx.bezierCurveTo(430, 270, 448, 292, 444, 320); ctx.stroke();
  ctx.strokeStyle = 'rgba(4,5,9,0.65)'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(318, 314); ctx.quadraticCurveTo(344, 288, 376, 292); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(398, 302); ctx.quadraticCurveTo(424, 296, 438, 318); ctx.stroke();
  ctx.restore();

  /* thick dark brows; his right brow (viewer-left) carries the slit */
  ctx.strokeStyle = '#15171f'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(294, 360); ctx.quadraticCurveTo(318, 344, 344, 352); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(372, 352); ctx.quadraticCurveTo(398, 342, 420, 356); ctx.stroke();
  ctx.save();
  ctx.strokeStyle = '#c98d5f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(313, 346); ctx.lineTo(320, 363); ctx.stroke();
  ctx.restore();

  /* hazel-brown eyes */
  [[322, 394, 15, 16], [388, 394, 16, 17]].forEach(function (e) {
    ell(ctx, e[0], e[1], e[2], e[3], 0); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.strokeStyle = INKC; ctx.lineWidth = 10; ctx.stroke();
    ctx.save(); ell(ctx, e[0], e[1], e[2], e[3], 0); ctx.clip();
    const ix = e[0] + 4, iy = e[1] + 1;
    const ig = ctx.createLinearGradient(ix, iy - 10, ix, iy + 10); ig.addColorStop(0, '#b08a4c'); ig.addColorStop(1, '#5b3d1b');
    ell(ctx, ix, iy, 8, 9, 0); ctx.fillStyle = ig; ctx.fill();
    ctx.strokeStyle = '#3a2512'; ctx.lineWidth = 3.5; ctx.stroke();
    ell(ctx, ix, iy, 3.8, 4.2, 0); ctx.fillStyle = '#16100a'; ctx.fill();
    ell(ctx, ix - 2.4, iy - 3, 2.2, 2.2, 0); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.restore();
  });

  /* confident smirk, neat trimmed mustache and soul patch */
  ctx.strokeStyle = INKC; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(334, 452); ctx.quadraticCurveTo(362, 462, 388, 448); ctx.quadraticCurveTo(394, 444, 394, 438); ctx.stroke();
  ctx.save();
  ctx.strokeStyle = '#15171f'; ctx.lineCap = 'round';
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(356, 439); ctx.quadraticCurveTo(338, 431, 321, 437); ctx.stroke();
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(356, 439); ctx.quadraticCurveTo(376, 429, 396, 435); ctx.stroke();
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(394, 435); ctx.quadraticCurveTo(402, 436, 400, 442); ctx.stroke();
  // subtle sheen
  ctx.strokeStyle = 'rgba(126,140,174,0.4)'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(334, 434); ctx.quadraticCurveTo(344, 432, 352, 436); ctx.stroke();
  // soul patch under lower lip
  ctx.fillStyle = '#15171f';
  ctx.beginPath(); ctx.moveTo(350, 464); ctx.lineTo(362, 464); ctx.lineTo(366, 472); ctx.lineTo(358, 485);
  ctx.lineTo(352, 485); ctx.lineTo(345, 472); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#0b0d12'; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();

  // small sweat drop at the temple (Amit always aims under pressure)
  ctx.save(); ctx.translate(258, 356); ctx.rotate(-0.5);
  dropPath(ctx, 0, 0, 9); fillStroke(ctx, '#8fe9ff', INKC, 5);
  ctx.restore();

  ctx.restore();
}

/* ---------- the hero artwork, drawn in a 1024x1024 coordinate space ---------- */
function drawArtwork(ctx, withBackdrop) {
  if (withBackdrop) paintTileBackdrop(ctx, 1024, 1024);

  ctx.save();
  // keep all key shapes inside the adaptive-icon safe circle
  ctx.translate(512, 512); ctx.scale(0.88, 0.88); ctx.translate(-512, -512);

  /* ground shadow */
  const sh = ctx.createRadialGradient(618, 806, 20, 618, 806, 230);
  sh.addColorStop(0, 'rgba(0,0,0,0.42)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.translate(0, 0); ctx.scale(1, 0.26); ctx.fillStyle = sh;
  ctx.beginPath(); ctx.arc(618, 806 / 0.26, 230, 0, Math.PI * 2); ctx.fill(); ctx.restore();

  /* golden stream arc (behind the toilet) */
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const arc = function () {
    ctx.beginPath(); ctx.moveTo(300, 612); ctx.bezierCurveTo(402, 250, 548, 232, 664, 574);
  };
  arc(); ctx.strokeStyle = INK; ctx.lineWidth = 64; ctx.stroke();
  const ag = ctx.createLinearGradient(280, 640, 660, 300);
  ag.addColorStop(0, '#ffb21c'); ag.addColorStop(0.5, '#ffe066'); ag.addColorStop(1, '#ffd23f');
  arc(); ctx.strokeStyle = ag; ctx.lineWidth = 40; ctx.stroke();
  arc(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 10;
  ctx.stroke();
  // sheen dots on the stream
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 12; ctx.setLineDash([4, 58]); ctx.lineDashOffset = -16;
  arc(); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();

  /* Amit caricature (Amit Edition hero) behind the stream start */
  drawAmit(ctx);

  /* tank */
  const tankG = ctx.createLinearGradient(660, 360, 796, 640);
  tankG.addColorStop(0, '#ffffff'); tankG.addColorStop(0.55, '#e8f3fb'); tankG.addColorStop(1, '#bdd3e4');
  rr(ctx, 660, 368, 136, 262, 30); fillStroke(ctx, tankG, INK, 28);
  // tank panel line + highlight
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(684, 408); ctx.lineTo(684, 470); ctx.stroke(); ctx.restore();
  // tank lid
  const lidG = ctx.createLinearGradient(638, 332, 818, 392);
  lidG.addColorStop(0, '#ffffff'); lidG.addColorStop(1, '#cfe1ee');
  rr(ctx, 640, 330, 176, 60, 24); fillStroke(ctx, lidG, INK, 28);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(668, 350); ctx.lineTo(752, 350); ctx.stroke(); ctx.restore();
  // flush lever
  ctx.save();
  rr(ctx, 796, 442, 40, 60, 18); fillStroke(ctx, '#ffd23f', INK, 22);
  ell(ctx, 816, 452, 10, 10, 0); ctx.fillStyle = '#fff3a0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.stroke();
  ctx.restore();

  /* bowl body */
  const bodyG = ctx.createLinearGradient(430, 600, 790, 800);
  bodyG.addColorStop(0, '#ffffff'); bodyG.addColorStop(0.55, '#eaf4fb'); bodyG.addColorStop(1, '#b9cfdf');
  ctx.beginPath();
  ctx.moveTo(438, 624);
  ctx.bezierCurveTo(448, 706, 506, 756, 552, 770);
  ctx.lineTo(538, 786);
  ctx.quadraticCurveTo(524, 808, 562, 808);
  ctx.lineTo(676, 808);
  ctx.quadraticCurveTo(714, 808, 700, 786);
  ctx.lineTo(686, 770);
  ctx.bezierCurveTo(734, 756, 790, 706, 800, 624);
  ctx.closePath();
  fillStroke(ctx, bodyG, INK, 28);
  // subtle belly shade
  ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#9bbdd4'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(492, 700); ctx.bezierCurveTo(520, 742, 566, 764, 600, 768); ctx.stroke(); ctx.restore();

  /* rim + bowl opening */
  ell(ctx, 618, 614, 186, 78, 0);
  const rimG = ctx.createLinearGradient(450, 540, 790, 690);
  rimG.addColorStop(0, '#ffffff'); rimG.addColorStop(1, '#d4e5f1');
  fillStroke(ctx, rimG, INK, 30);
  ell(ctx, 618, 618, 148, 54, 0); fillStroke(ctx, '#a9c9dd', INK, 16);
  const waterG = ctx.createLinearGradient(480, 575, 760, 665);
  waterG.addColorStop(0, '#8ff2ff'); waterG.addColorStop(0.5, '#3ecbf0'); waterG.addColorStop(1, '#1686c2');
  ell(ctx, 618, 626, 134, 44, 0); fillStroke(ctx, waterG, INK, 16);
  // ripples
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(576, 620, 42, 12, -0.06, Math.PI * 0.95, Math.PI * 1.9); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(678, 642, 34, 9, 0.05, 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.restore();

  /* golden splash crown where the stream lands */
  ctx.save();
  ctx.translate(654, 604);
  ctx.beginPath();
  ctx.moveTo(-46, 14);
  ctx.quadraticCurveTo(-52, -20, -34, -44); ctx.quadraticCurveTo(-20, -22, -18, -12);
  ctx.quadraticCurveTo(-12, -42, 0, -62);  ctx.quadraticCurveTo(12, -40, 16, -14);
  ctx.quadraticCurveTo(24, -28, 40, -40);  ctx.quadraticCurveTo(46, -12, 42, 14);
  ctx.quadraticCurveTo(0, 34, -46, 14); ctx.closePath();
  const sg = ctx.createLinearGradient(0, -62, 0, 26);
  sg.addColorStop(0, '#fff3a0'); sg.addColorStop(0.5, '#ffd23f'); sg.addColorStop(1, '#ffa41f');
  fillStroke(ctx, sg, INK, 18);
  ctx.restore();
  // flying droplets
  [[584, 566, 14], [604, 540, 10], [704, 552, 12], [728, 590, 8]].forEach(function (d) {
    dropPath(ctx, d[0], d[1], d[2]); fillStroke(ctx, '#ffe066', INK, 12);
  });

  /* highlight on the rim */
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(618, 612, 160, 58, 0, Math.PI * 1.07, Math.PI * 1.42); ctx.stroke(); ctx.restore();

  /* sparkles */
  ctx.save();
  star4(ctx, 478, 280, 30, 11); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.stroke();
  star4(ctx, 764, 286, 30, 11); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.stroke();
  star4(ctx, 592, 264, 18, 7); ctx.fillStyle = '#8ff2ff'; ctx.fill();
  ctx.restore();

  ctx.restore();
}

/* ---------- icon tiles ---------- */
function drawIconTile(ctx, size, clip) {
  const s = size / 1024;
  ctx.save();
  ctx.scale(s, s);
  ctx.beginPath();
  if (clip === 'circle') ctx.arc(512, 512, 512, 0, Math.PI * 2);
  else if (clip === 'round') rr(ctx, 0, 0, 1024, 1024, 232);
  else ctx.rect(0, 0, 1024, 1024);
  ctx.closePath();
  ctx.clip();
  paintTileBackdrop(ctx, 1024, 1024, { noFloor: false });
  drawArtwork(ctx, false);
  ctx.restore();
}
function savePng(canvas, file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, canvas.toBuffer('image/png'));
  return file;
}

/* ---------- splash / feature graphic ---------- */
function fitFont(ctx, text, family, weightHint, maxWidth, maxFont) {
  ctx.font = '100px "' + family + '", sans-serif';
  const w100 = Math.max(1, ctx.measureText(text).width);
  const px = Math.max(18, Math.min(maxFont, 100 * maxWidth / w100));
  ctx.font = Math.round(px) + 'px "' + family + '", sans-serif';
  return px;
}
function drawWordmark(ctx, cx, cy, maxWidth, maxFont, align) {
  align = align || 'center';
  ctx.save();
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  const title = 'URINIGHT PRO';
  const sub = 'BATHROOM AIM MASTER';
  const titlePx = fitFont(ctx, title, FONT_DISPLAY, 'bold', maxWidth, maxFont || 400);
  const subMax = maxWidth * 0.86;
  // manual letter-spacing so the subtitle still fits the block width
  let subPx = Math.max(10, Math.min(titlePx * 0.24, 60));
  const spacingAt = function (px) {
    ctx.font = Math.round(px) + 'px "' + FONT_BODY + '", sans-serif';
    let w = 0; for (const ch of sub) w += ctx.measureText(ch).width + px * 0.24 + (ch === ' ' ? px * 0.5 : 0);
    return w - px * 0.24;
  };
  let sw = spacingAt(subPx);
  if (sw > subMax) { subPx = subPx * subMax / sw; spacingAt(subPx); }
  const totalH = titlePx * 0.74 + subPx * 1.45;
  const titleY = cy - totalH / 2 + titlePx * 0.37;
  const subY = titleY + titlePx * 0.55 + subPx * 0.95;

  // title with chunky ink outline and gold gradient fill
  ctx.font = Math.round(titlePx) + 'px "' + FONT_DISPLAY + '", sans-serif';
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,0.38)'; ctx.lineWidth = titlePx * 0.16;
  ctx.strokeText(title, cx, titleY + titlePx * 0.05);
  ctx.strokeStyle = INK; ctx.lineWidth = titlePx * 0.13;
  ctx.strokeText(title, cx, titleY);
  const tg = ctx.createLinearGradient(0, titleY - titlePx * 0.42, 0, titleY + titlePx * 0.42);
  tg.addColorStop(0, '#fff6b0'); tg.addColorStop(0.45, '#ffd23f'); tg.addColorStop(1, '#ffa51f');
  ctx.fillStyle = tg;
  ctx.fillText(title, cx, titleY);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = titlePx * 0.025;
  ctx.strokeText(title, cx, titleY - titlePx * 0.012);

  // subtitle (tracked out, cyan)
  ctx.font = Math.round(subPx) + 'px "' + FONT_BODY + '", sans-serif';
  let tw = 0; for (const ch of sub) tw += ctx.measureText(ch).width + subPx * 0.24 + (ch === ' ' ? subPx * 0.5 : 0);
  tw -= subPx * 0.24;
  let x = align === 'center' ? cx - tw / 2 : cx;
  ctx.fillStyle = '#8ff2ff';
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = subPx * 0.2; ctx.shadowOffsetY = subPx * 0.08;
  for (const ch of sub) {
    ctx.fillText(ch, x, subY);
    x += ctx.measureText(ch).width + subPx * 0.24 + (ch === ' ' ? subPx * 0.5 : 0);
  }
  // edition pill under the subtitle
  const edPx = Math.max(12, Math.min(subPx * 0.72, 46));
  ctx.font = Math.round(edPx) + 'px "' + FONT_DISPLAY + '", sans-serif';
  const edText = 'AMIT EDITION';
  const edW = ctx.measureText(edText).width;
  const padX = edPx * 0.72, edH = edPx * 1.55;
  const edCx = align === 'center' ? cx : cx + edW / 2 + padX;
  const edY = subY + subPx * 0.82 + edH * 0.78;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = edPx * 0.35; ctx.shadowOffsetY = edPx * 0.14;
  rr(ctx, edCx - edW / 2 - padX, edY - edH / 2, edW + padX * 2, edH, edH / 2);
  const pg = ctx.createLinearGradient(0, edY - edH / 2, 0, edY + edH / 2);
  pg.addColorStop(0, '#fff3ad'); pg.addColorStop(0.5, '#ffcb2f'); pg.addColorStop(1, '#ff9f1a');
  ctx.fillStyle = pg; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#14202f'; ctx.lineWidth = Math.max(4, edPx * 0.16); ctx.stroke();
  ctx.fillStyle = '#2a1600'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(edText, edCx, edY + edPx * 0.04);
  ctx.restore();
  ctx.restore();
}
function drawSplash(w, h, iconPx) {
  const c = createCanvas(w, h); const ctx = c.getContext('2d');
  const m = Math.min(w, h);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#15476a'); g.addColorStop(0.6, '#0c2c47'); g.addColorStop(1, '#071a2e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // glossy tile wall
  const tile = m / 7;
  ctx.lineWidth = Math.max(2, tile * 0.036);
  const yOff = ((h - m) / 2) % tile;
  for (let i = -1; i * tile < w + tile; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.beginPath(); ctx.moveTo(i * tile, 0); ctx.lineTo(i * tile, h); ctx.stroke();
    ctx.strokeStyle = 'rgba(2,12,24,0.14)'; ctx.beginPath(); ctx.moveTo(i * tile + ctx.lineWidth, 0); ctx.lineTo(i * tile + ctx.lineWidth, h); ctx.stroke();
  }
  for (let y = yOff - tile; y < h + tile; y += tile) {
    ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    ctx.strokeStyle = 'rgba(2,12,24,0.12)'; ctx.beginPath(); ctx.moveTo(0, y + ctx.lineWidth); ctx.lineTo(w, y + ctx.lineWidth); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  for (let j = -1; j * tile < h + tile; j++) {
    for (let i = 0; i * tile < w; i++) {
      if ((i + j + 60) % 3 !== 0) continue;
      const x = i * tile, y = yOff + j * tile;
      ctx.beginPath();
      ctx.moveTo(x + tile * 0.14, y + tile * 0.06); ctx.lineTo(x + tile * 0.34, y + tile * 0.06);
      ctx.lineTo(x + tile * 0.10, y + tile * 0.64); ctx.lineTo(x + tile * 0.03, y + tile * 0.64);
      ctx.closePath(); ctx.fill();
    }
  }
  // glow + vignette
  const rg = ctx.createRadialGradient(w * (w > h ? 0.32 : 0.5), h * 0.46, 10, w * (w > h ? 0.32 : 0.5), h * 0.46, Math.max(w, h) * 0.62);
  rg.addColorStop(0, 'rgba(86,214,226,0.50)'); rg.addColorStop(0.55, 'rgba(44,150,186,0.18)'); rg.addColorStop(1, 'rgba(8,26,46,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.32, w / 2, h / 2, Math.max(w, h) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(1,8,18,0.62)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);

  const isWide = w / h > 1.15;
  const tileCanvas = createCanvas(Math.round(iconPx), Math.round(iconPx));
  drawIconTile(tileCanvas.getContext('2d'), Math.round(iconPx), 'round');
  if (isWide) {
    const margin = w * 0.06;
    const size = iconPx, ix = margin + size / 2, iy = h * 0.50;
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath(); ctx.ellipse(ix, iy + size * 0.53, size * 0.40, size * 0.055, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = size * 0.07; ctx.shadowOffsetY = size * 0.04;
    ctx.drawImage(tileCanvas, ix - size / 2, iy - size / 2, size, size);
    ctx.restore();
    const x0 = margin + size + w * 0.04, x1 = w - margin;
    drawWordmark(ctx, (x0 + x1) / 2, h * 0.48, x1 - x0, h * 0.34, 'center');
  } else {
    const size = iconPx, ix = w * 0.50, iy = h * 0.345;
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath(); ctx.ellipse(ix, iy + size * 0.53, size * 0.40, size * 0.055, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = size * 0.07; ctx.shadowOffsetY = size * 0.04;
    ctx.drawImage(tileCanvas, ix - size / 2, iy - size / 2, size, size);
    ctx.restore();
    const margin = w * 0.07;
    drawWordmark(ctx, w / 2, h * 0.665, w - margin * 2, w * 0.30, 'center');
  }
  return c;
}

/* ---------- run ---------- */
const DENSITIES = [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]];
const written = [];

// adaptive foregrounds: 108dp square, full-bleed art (launcher applies its own mask)
DENSITIES.forEach(function (d) {
  const px = Math.round(108 * d[1]);
  const c = createCanvas(px, px);
  drawIconTile(c.getContext('2d'), px, 'none');
  written.push(savePng(c, path.join(RES, 'mipmap-' + d[0], 'ic_launcher_foreground.png')));
});
// legacy square & round icons
DENSITIES.forEach(function (d) {
  const px = Math.round(48 * d[1]);
  let c = createCanvas(px, px); drawIconTile(c.getContext('2d'), px, 'round');
  written.push(savePng(c, path.join(RES, 'mipmap-' + d[0], 'ic_launcher.png')));
  c = createCanvas(px, px); drawIconTile(c.getContext('2d'), px, 'circle');
  written.push(savePng(c, path.join(RES, 'mipmap-' + d[0], 'ic_launcher_round.png')));
});

// splash screens matching the Capacitor template dimensions
const SPLASH = [
  ['drawable/splash.png', 480, 320, 0.46],
  ['drawable-land-mdpi/splash.png', 480, 320, 0.50],
  ['drawable-land-hdpi/splash.png', 800, 480, 0.50],
  ['drawable-land-xhdpi/splash.png', 1280, 720, 0.50],
  ['drawable-land-xxhdpi/splash.png', 1600, 960, 0.50],
  ['drawable-land-xxxhdpi/splash.png', 1920, 1280, 0.50],
  ['drawable-port-mdpi/splash.png', 320, 480, 0.36],
  ['drawable-port-hdpi/splash.png', 480, 800, 0.36],
  ['drawable-port-xhdpi/splash.png', 720, 1280, 0.36],
  ['drawable-port-xxhdpi/splash.png', 960, 1600, 0.36],
  ['drawable-port-xxxhdpi/splash.png', 1280, 1920, 0.36]
];
SPLASH.forEach(function (s) {
  const wide = s[1] / s[2] > 1.15;
  const iconPx = Math.round(wide ? Math.min(s[2] * 0.54, s[1] * 0.24) : Math.min(s[1] * 0.52, s[2] * 0.26));
  const c = drawSplash(s[1], s[2], iconPx);
  written.push(savePng(c, path.join(RES, s[0])));
});

// repo / store assets
(function () {
  let c = createCanvas(1024, 1024); drawIconTile(c.getContext('2d'), 1024, 'round');
  written.push(savePng(c, path.join(ASSETS, 'icon.png')));
  c = createCanvas(1024, 1024); drawIconTile(c.getContext('2d'), 1024, 'none');
  written.push(savePng(c, path.join(ASSETS, 'icon-foreground.png')));
  c = createCanvas(512, 512); drawIconTile(c.getContext('2d'), 512, 'none');
  written.push(savePng(c, path.join(ASSETS, 'icon-512.png')));
  c = drawSplash(1280, 640, Math.round(640 * 0.52));
  written.push(savePng(c, path.join(ASSETS, 'feature-graphic.png')));
  c = drawSplash(1280, 720, Math.round(720 * 0.52));
  written.push(savePng(c, path.join(ASSETS, 'splash-preview.png')));
})();

console.log('Generated ' + written.length + ' image assets:');
written.forEach(function (f) { console.log('  ' + path.relative(ROOT, f)); });
