/* Visual snapshot renderer: node tools/render.js <levelId> <phase> <out.png> [time]
   phase: aim | fire | win | lose.  Needs @napi-rs/canvas (NODE_PATH). */
const path = require('path');
const fs = require('fs');
let canvasLib;
try { canvasLib = require('@napi-rs/canvas'); } catch (e) {
  console.error('@napi-rs/canvas required: npm install @napi-rs/canvas'); process.exit(2);
}
const { createCanvas, Path2D } = canvasLib;
globalThis.Path2D = Path2D;
globalThis.document = { createElement: function () { return createCanvas(4, 4); } };
globalThis.UP = {};
const ROOT = path.join(__dirname, '..', 'www');
['config', 'engine', 'art-common', 'art-props', 'art-character'].forEach(function (s) { require(path.join(ROOT, 'js', s + '.js')); });
const UP = globalThis.UP, A = UP.Art, W = UP.WORLD;

const levelId = process.argv[2] || '1';
const phase = process.argv[3] || 'aim';
const out = process.argv[4] || path.join(process.cwd(), 'shot.png');
const level = levelId === 'attract' ? UP.ATTRACT_LEVEL : (String(levelId).startsWith('e') ? UP.generateEndlessLevel(parseInt(levelId.slice(1), 10), function () { return 0.5; }) : UP.getLevel(parseInt(levelId, 10)));
const eng = new UP.Engine(level, { seed: 1000 + (parseInt(levelId, 10) || 0) * 37 });
const opts = { angle: 44, power: 0.8, time: 2.2 };
if (process.argv[5]) opts.angle = parseFloat(process.argv[5]);
if (process.argv[6]) opts.power = parseFloat(process.argv[6]);
if (process.argv[7]) opts.time = parseFloat(process.argv[7]);
eng.setAim(opts.angle, opts.power);
if (phase !== 'aim') eng.startFiring('auto');
const steps = Math.round((phase === 'aim' ? 0.6 : opts.time) * 60);
const extraSteps = Math.round((parseFloat(process.argv[8]) || 0) * 60);
for (let i = 0; i < steps; i++) { eng.step(1 / 60); eng.drainEvents(); }
for (let i = 0; i < extraSteps; i++) { eng.step(1 / 60); eng.drainEvents(); }
const fx = { particles: [], splashes: [], puddleX: eng.toilet.x - 40, shake: 0 };
const canvas = createCanvas(W.W, W.H);
const ctx = canvas.getContext('2d');
const t = eng.time;
ctx.drawImage(A.getBackdrop(level.theme || 'day'), -8, -8, W.W + 16, W.H + 16);
A.drawBackdropDynamic(ctx, t, eng.wind, level.theme || 'day');
A.drawPlatform(ctx, level, level.theme || 'day');
A.drawFans(ctx, eng, t, level.theme || 'day');
(level.obstacles || []).forEach(function (o) { A.drawBasket(ctx, o, t); });
A.drawBouncers(ctx, eng, t, level.theme || 'day');
A.drawMirrors(ctx, eng, t, level.theme || 'day');
A.drawToilet(ctx, eng, t, level.theme || 'day');
A.drawToiletHud(ctx, eng, t, level.theme || 'day');
A.drawPuddle(ctx, fx.puddleX, eng.spill, level.spillLimit, t, level.theme || 'day', fx.splashes);
A.drawDroplets(ctx, eng.droplets, t);
let charState = 'aiming';
if (eng.phase === 'won') charState = 'win';
else if (eng.phase === 'lost') charState = 'lose';
else if (eng.phase === 'firing' || eng.phase === 'finishing') charState = 'firing';
A.drawCharacter(ctx, charState, t, eng.stateTime, { pressure: eng.effectivePressure(), wind: eng.wind, loseReason: eng.loseReason });
A.drawShowerCurtain(ctx, eng, t, level.theme || 'day');
A.drawWindArrows(ctx, eng, t, level.theme || 'day');
A.drawVignette(ctx, level.theme || 'day');
if (eng.phase === 'aiming' || eng.phase === 'firing') A.drawPreview(ctx, eng, t);
fs.writeFileSync(out, canvas.toBuffer('image/png'));
console.log('rendered', out, 'phase=' + eng.phase, 'fill=' + eng.fill.toFixed(1), 'spill=' + eng.spill.toFixed(1), 'time=' + eng.time.toFixed(2));
