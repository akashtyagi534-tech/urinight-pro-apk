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

  /* big golden droplet at the nozzle end of the arc */
  ctx.save();
  ctx.translate(286, 648); ctx.rotate(-0.16); ctx.translate(-286, -648);
  dropPath(ctx, 286, 646, 56);
  const dg = ctx.createLinearGradient(250, 560, 330, 700);
  dg.addColorStop(0, '#fff3a0'); dg.addColorStop(0.45, '#ffd23f'); dg.addColorStop(1, '#ff9a1f');
  fillStroke(ctx, dg, INK, 30);
  ctx.save(); ctx.globalAlpha = 0.9; ell(ctx, 266, 636, 13, 26, -0.35); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
  ctx.restore();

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
  star4(ctx, 348, 366, 40, 14); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.stroke();
  star4(ctx, 764, 286, 30, 11); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.stroke();
  star4(ctx, 408, 300, 18, 7); ctx.fillStyle = '#8ff2ff'; ctx.fill();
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
    let w = 0; for (const ch of sub) w += ctx.measureText(ch).width + px * 0.24;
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
  let tw = 0; for (const ch of sub) tw += ctx.measureText(ch).width + subPx * 0.24;
  tw -= subPx * 0.24;
  let x = align === 'center' ? cx - tw / 2 : cx;
  ctx.fillStyle = '#8ff2ff';
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = subPx * 0.2; ctx.shadowOffsetY = subPx * 0.08;
  for (const ch of sub) {
    ctx.fillText(ch, x, subY);
    x += ctx.measureText(ch).width + subPx * 0.24;
  }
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
