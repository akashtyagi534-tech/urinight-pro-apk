/* Urinight Pro — configuration, constants and the 18-level campaign */
(function (root) {
  'use strict';
  const UP = (root.UP = root.UP || {});

  UP.WORLD = {
    W: 1600,
    H: 900,
    FLOOR_Y: 760,
    CEILING_Y: 0,
    GRAVITY: 560,
    ORIGIN_X: 252,
    ORIGIN_Y: 518,
    SPEED_MIN: 430,
    SPEED_MAX: 990,
    PRESSURE_FLOOR: 0.42,
    PRESSURE_FULL: 1.0,
    DRAG_MAX: 300,
    MIN_ANGLE: 6,
    MAX_ANGLE: 86,
    DEFAULT_ANGLE: 46,
    DEFAULT_POWER: 0.82,
    BLADDER_MAX: 100,
    DRAIN_RATE: 14,
    FILL_MULT: 1.9,
    SPILL_MULT: 1.15,
    EMIT_RATE: 78,
    LID_OPEN_ANGLE: 1.82,
    LID_CLOSED_REST: 0.42,
    WHEEL_LIFT: 24,
    PRO_OPENING: 54,
    NORMAL_OPENING: 82,
    TANK_OFFSET_X: 36,
    TANK_W: 132,
    TANK_TOP: -174,
    TANK_BOTTOM_DY: 54,
    BOWL_CENTER_DY: 90,
    BOWL_RX: 98,
    BOWL_RY: 82,
    MOUTH_DY: -214
  };

  UP.CHAPTERS = [
    { from: 1, to: 3, name: 'Warm-Up', color: '#2ec4b6', blurb: 'Find your flow.' },
    { from: 4, to: 6, name: 'Crosswind', color: '#3a86ff', blurb: 'Beat the breeze and the lid.' },
    { from: 7, to: 9, name: 'Moving Target', color: '#ff8c42', blurb: 'Lead the rolling bowl.' },
    { from: 10, to: 12, name: 'Fan Fiction', color: '#9b5de5', blurb: 'Fans, signs and bouncy mats.' },
    { from: 13, to: 15, name: 'Mirror Maze', color: '#00b4d8', blurb: 'Bank shots behind the curtain.' },
    { from: 16, to: 18, name: 'Midnight Dizzy', color: '#ffd23f', blurb: 'Boss stages. Pro bowls only.' }
  ];

  const base = {
    gravity: 560,
    lid: { mode: 'open' },
    wind: { base: 0, amp: 0, speed: 1, phase: 0 },
    platform: null,
    obstacles: [],
    fans: [],
    bouncers: [],
    mirrors: [],
    shower: null,
    movers: [],
    proBowl: false,
    boss: false,
    sway: 0,
    drainRate: 14,
    fillMult: 1.9,
    spillMult: 1.15,
    star3: 0.25,
    star2: 0.6
  };

  const levels = [
    {
      id: 1, name: 'First Flow', theme: 'day',
      toiletX: 1000, elevation: 0, spillLimit: 55,
      intro: 'Drag, release, and let the golden stream fly.',
      tip: 'Drag anywhere on the bathroom to aim. Let go to pour!'
    },
    {
      id: 2, name: 'Step Right Up', theme: 'day',
      toiletX: 1080, elevation: 112, spillLimit: 55,
      platform: { x: 930, w: 300, h: 112, label: 'STEP' },
      intro: 'An elevated throne needs a little more lift.',
      tip: 'Higher target? Pull a longer drag for more pressure.'
    },
    {
      id: 3, name: 'Breeze Please', theme: 'day',
      toiletX: 1110, wind: { base: -78, amp: 0, speed: 1, phase: 0 }, spillLimit: 55,
      intro: 'A light window breeze pushes left. Aim a touch right.',
      tip: 'The curtains show the wind. Aim into it — the dotted arc predicts the bend.'
    },
    {
      id: 4, name: 'Windy City', theme: 'day',
      toiletX: 1130, spillLimit: 55,
      wind: { base: -132, amp: 0, speed: 1, phase: 0 },
      lid: { mode: 'timed', period: 5.3, openTime: 3.8, startOpen: true },
      intro: 'Strong crosswind plus a lid on a timer. Time it!',
      tip: 'Hold FIRE for a controlled stream — let go before the lid shuts.'
    },
    {
      id: 5, name: 'Breeze Block', theme: 'dusk',
      toiletX: 1180, spillLimit: 52,
      wind: { base: 138, amp: 0, speed: 1, phase: 0 },
      lid: { mode: 'timed', period: 4.9, openTime: 3.4, startOpen: false, phase: 3.2 },
      intro: 'A tailwind pushes right, and the lid starts shut.',
      tip: 'Tailwind makes you overshoot. Lower the arc, or ease off the power.'
    },
    {
      id: 6, name: 'Gale Force', theme: 'dusk',
      toiletX: 1215, spillLimit: 50, star3: 0.42, star2: 0.72,
      wind: { base: -158, amp: 36, speed: 1.6, phase: 0.4 },
      lid: { mode: 'timed', period: 5.1, openTime: 3.6, startOpen: true },
      intro: 'Gusty gale, far bowl, fast lid. Stay frosty.',
      tip: 'Watch the wind arrow in the HUD — it pulses when a gust rolls through.'
    },
    {
      id: 7, name: 'Rolling Thunder', theme: 'day',
      toiletX: 1110, spillLimit: 55,
      move: { amp: 150, speed: 1.25, phase: 0 },
      intro: 'The toilet is on wheels now. Lead your target!',
      tip: 'The bowl drifts left and right. Shoot where it is going, not where it is.'
    },
    {
      id: 8, name: 'Basket Case', theme: 'day',
      toiletX: 1180, spillLimit: 52, star3: 0.32, star2: 0.64,
      wind: { base: -58, amp: 0, speed: 1, phase: 0 },
      move: { amp: 112, speed: 1.55, phase: 1.0 },
      lid: { mode: 'timed', period: 5.7, openTime: 4.1, startOpen: true },
      obstacles: [{ type: 'basket', x: 690, y: 596, w: 150, h: 164, rest: 0.52 }],
      intro: 'Arc it over the laundry basket and catch the rolling bowl.',
      tip: 'A high arc clears the basket easily. Use the dotted preview to plan it.'
    },
    {
      id: 9, name: 'Double Trouble', theme: 'dusk',
      toiletX: 1225, spillLimit: 50, star3: 0.28, star2: 0.62,
      wind: { base: 72, amp: 0, speed: 1, phase: 0 },
      move: { amp: 132, speed: 1.72, phase: 0.6 },
      lid: { mode: 'timed', period: 5.5, openTime: 3.9, startOpen: true },
      obstacles: [{ type: 'basket', x: 676, y: 560, w: 154, h: 200, rest: 0.5 }],
      intro: 'A taller basket, a tailwind, and a quick rolling toilet.',
      tip: 'Hold FIRE to release the stream in short, timed bursts.'
    },
    {
      id: 10, name: 'Fan Club', theme: 'day',
      toiletX: 1120, spillLimit: 55,
      fans: [{
        id: 'fanA', type: 'pedestal', x: 1405, y: 488, baseAngle: Math.PI - 0.08,
        oscAmp: 0.62, oscSpeed: 2.35, phase: 0.4, strength: 185, range: 760, halfAngle: 0.5,
        poleToFloor: true
      }],
      intro: 'An oscillating pedestal fan is about to mess with your aim.',
      tip: 'The fan sweeps up and down. Fire through the middle of its swing.'
    },
    {
      id: 11, name: 'Exhaust-ing', theme: 'dusk',
      toiletX: 1225, spillLimit: 52,
      fans: [{
        id: 'fanB', type: 'exhaust', x: 805, y: 268, baseAngle: 0.34,
        oscAmp: 0.34, oscSpeed: 2.05, phase: 0, strength: 235, range: 760, halfAngle: 0.44
      }],
      bouncers: [{ kind: 'mat', x1: 724, y1: 738, x2: 894, y2: 738, rest: 1.03, thickness: 22 }],
      intro: 'The exhaust fan pushes down. That wet-floor mat bounces back!',
      tip: 'Short shots can bounce off the springy mat. Aim high to skip the fan entirely.'
    },
    {
      id: 12, name: 'Storm & Bounce', theme: 'dusk',
      toiletX: 1250, spillLimit: 52,
      fans: [{
        id: 'fanC', type: 'pedestal', x: 1130, y: 476, baseAngle: Math.PI + 0.18,
        oscAmp: 0.46, oscSpeed: 2.6, phase: 1.2, strength: 150, range: 690, halfAngle: 0.46,
        poleToFloor: true
      }],
      bouncers: [
        { kind: 'sign', x1: 608, y1: 748, x2: 694, y2: 688, rest: 1.02, thickness: 22 },
        { kind: 'mat', x1: 872, y1: 738, x2: 1024, y2: 716, rest: 1.04, thickness: 22 }
      ],
      intro: 'A fan, a sloped sign and a springy mat. Pick your chaos.',
      tip: 'Bouncers are fair game — bank a low shot off the sloped sign to gain height.'
    },
    {
      id: 13, name: 'Mirror Mirror', theme: 'dusk',
      toiletX: 1290, spillLimit: 55, hidden: true,
      shower: { x: 1150, w: 320, top: 148 },
      mirrors: [{ kind: 'mirror', x1: 876, y1: 425, x2: 1058, y2: 396, rest: 0.96, thickness: 20 }],
      intro: 'The toilet is hidden behind the shower curtain. Bank it off the mirror!',
      tip: 'Aim for the shiny mirror above the middle. The dotted arc shows the ricochet.'
    },
    {
      id: 14, name: 'Tray Magnifique', theme: 'dusk',
      toiletX: 1240, spillLimit: 52, hidden: true,
      wind: { base: 56, amp: 0, speed: 1, phase: 0 },
      shower: { x: 1098, w: 322, top: 148 },
      mirrors: [{ kind: 'tray', x1: 822, y1: 446, x2: 1006, y2: 410, rest: 0.97, thickness: 20 }],
      intro: 'A serving tray is your springboard. Mind the tailwind.',
      tip: 'The metal tray reflects just like a mirror. Account for the breeze before you bounce.'
    },
    {
      id: 15, name: 'House of Mirrors', theme: 'night',
      toiletX: 1310, spillLimit: 52, hidden: true,
      shower: { x: 1166, w: 324, top: 148 },
      mirrors: [
        { kind: 'mirror', x1: 704, y1: 436, x2: 884, y2: 408, rest: 0.97, thickness: 20 },
        { kind: 'tray', x1: 974, y1: 668, x2: 1128, y2: 606, rest: 0.98, thickness: 20 }
      ],
      intro: 'Two ricochets: mirror first, then the metal tray, then glory.',
      tip: 'Follow the dotted preview. It traces every mirror bounce before you release.'
    },
    {
      id: 16, name: 'Midnight Dizzy', theme: 'night',
      toiletX: 1055, spillLimit: 55, star3: 0.42, star2: 0.7, proBowl: true, boss: true, sway: 1,
      wind: { base: -72, amp: 112, speed: 1.5, phase: 0 },
      intro: 'BOSS 1 — Midnight Dizzy Mode. Shifting wind, swaying room, Pro Bowl.',
      tip: 'The Pro Bowl is narrow and rimmed in gold. Aim dead center and adjust while pouring.'
    },
    {
      id: 17, name: 'Dizzy Heights', theme: 'night',
      toiletX: 1115, elevation: 84, spillLimit: 52, star3: 0.42, star2: 0.72, proBowl: true, boss: true, sway: 1.25,
      platform: { x: 958, w: 314, h: 84, label: 'PRO STEP' },
      wind: { base: 88, amp: 132, speed: 1.85, phase: 0.8 },
      lid: { mode: 'timed', period: 5.3, openTime: 3.8, startOpen: true },
      intro: 'BOSS 2 — A raised Pro Bowl, a timed lid and a moody gale.',
      tip: 'Hold FIRE, watch the wind flip, and nudge your aim with ↑ ↓ as you pour.'
    },
    {
      id: 18, name: 'The Final Flush', theme: 'night',
      toiletX: 1160, spillLimit: 52, proBowl: true, boss: true, sway: 1.45,
      wind: { base: -86, amp: 104, speed: 1.75, phase: 0.3 },
      move: { amp: 62, speed: 1.15, phase: 0 },
      lid: { mode: 'timed', period: 5.6, openTime: 4.2, startOpen: true },
      bouncers: [{ kind: 'mat', x1: 700, y1: 738, x2: 850, y2: 738, rest: 1.03, thickness: 22 }],
      intro: 'FINAL BOSS — Everything at once. Earn the crown of the bathroom.',
      tip: 'Lead the rolling Pro Bowl, respect the gusts, and save a little stream for the finish.'
    }
  ];

  levels.forEach(function (lvl, i) {
    const merged = Object.assign({}, base, lvl);
    merged.wind = Object.assign({}, base.wind, lvl.wind || {});
    merged.lid = Object.assign({}, base.lid, lvl.lid || {});
    merged.obstacles = (lvl.obstacles || []).map(function (o) { return Object.assign({}, o); });
    merged.fans = (lvl.fans || []).map(function (f) { return Object.assign({}, f); });
    merged.bouncers = (lvl.bouncers || []).map(function (b) { return Object.assign({}, b); });
    merged.mirrors = (lvl.mirrors || []).map(function (m) { return Object.assign({}, m); });
    merged.shower = lvl.shower ? Object.assign({}, lvl.shower) : null;
    merged.platform = lvl.platform ? Object.assign({}, lvl.platform) : null;
    merged.move = lvl.move ? Object.assign({}, lvl.move) : null;
    merged.chapter = (UP.CHAPTERS.find(function (c) { return lvl.id >= c.from && lvl.id <= c.to; }) || {}).name || '';
    merged.index = i;
    merged.finalLevel = lvl.id === 18;
    levels[i] = merged;
  });

  UP.LEVELS = levels;

  UP.getLevel = function (id) {
    return UP.LEVELS[Math.max(0, Math.min(UP.LEVELS.length - 1, id - 1))];
  };

  UP.formatTime = function (seconds) {
    const s = Math.max(0, seconds);
    return s < 10 ? s.toFixed(1) + 's' : Math.round(s) + 's';
  };

  /* ---------- Endless Arcade generator ---------- */
  UP.generateEndlessLevel = function (round, rng) {
    rng = rng || Math.random;
    const rand = function (a, b) { return a + (b - a) * rng(); };
    const pick = function (arr) { return arr[Math.floor(rng() * arr.length)]; };
    const diff = Math.min(1, (round - 1) / 11);
    const theme = round >= 9 ? 'night' : (round >= 5 ? 'dusk' : 'day');
    const night = theme === 'night';

    const elevation = pick([0, 0, 0, 64, 112, 150].slice(0, round < 3 ? 3 : (round < 6 ? 4 : 6)));
    const xMin = 840 + diff * 40;
    const xRange = Math.min(420, 250 + diff * 260 + (elevation > 0 ? 40 : 0));
    const toiletX = Math.round(rand(xMin, xMin + xRange));
    const windBase = round < 2 ? Math.round(rand(-55, 55)) : Math.round(rand(-150, 150));
    const windAmp = round < 4 ? 0 : Math.round(rand(0, 80 + diff * 80));
    const wind = {
      base: windBase,
      amp: round >= 7 ? windAmp : Math.min(windAmp, 60),
      speed: rand(1.2, 2.2),
      phase: rand(0, 6.28)
    };

    const cfg = {
      id: 'endless-' + round, endless: true, round: round, name: 'Arcade Flow',
      theme: theme, toiletX: toiletX, elevation: elevation, spillLimit: 58,
      intro: 'Endless Round ' + round, tip: '',
      wind: wind, boss: night, sway: night ? 0.75 : 0,
      proBowl: night && round >= 12 && rng() < 0.45,
      lid: { mode: 'open' },
      platform: elevation > 0 ? { x: toiletX - 150, w: 300, h: elevation, label: 'STEP' } : null,
      move: null, obstacles: [], fans: [], bouncers: [], mirrors: [], shower: null,
      star3: 0.25, star2: 0.6, finalLevel: false, chapter: 'Endless Arcade'
    };

    if (round >= 3 && rng() < 0.38 + diff * 0.28) {
      cfg.lid = {
        mode: 'timed',
        period: Math.max(4.6, 5.6 - diff * 0.8 + rand(-0.2, 0.2)),
        openTime: Math.max(3.1, 4.05 - diff * 0.55 + rand(-0.1, 0.15)),
        startOpen: rng() < 0.65,
        phase: rand(0, 1)
      };
    }

    if (round >= 4 && elevation === 0 && !cfg.proBowl && rng() < 0.4 + diff * 0.2) {
      const amp = Math.round(rand(55, 95 + diff * 55));
      cfg.move = { amp: amp, speed: rand(1.05, 1.35 + diff * 0.5), phase: rand(0, 6.28) };
      cfg.toiletX = Math.max(900, Math.min(1260, toiletX - amp + Math.round(rand(0, amp))));
      if (cfg.toiletX - amp < 780) cfg.toiletX = 780 + amp;
    }

    // Keep far targets reachable, especially when elevated.
    if (elevation > 0) cfg.toiletX = Math.min(cfg.toiletX, 1130);

    if (round >= 2 && rng() < Math.min(0.72, 0.26 + diff * 0.5) && cfg.toiletX > 1030) {
      cfg.obstacles.push({
        type: 'basket', x: Math.round(rand(640, 770)), y: Math.round(rand(545, 620)),
        w: 146, h: 0, rest: 0.52
      });
      cfg.obstacles[0].h = 760 - cfg.obstacles[0].y;
    }

    if (round >= 5 && rng() < 0.45 + diff * 0.2) {
      cfg.bouncers.push({
        kind: rng() < 0.5 ? 'mat' : 'sign',
        x1: Math.round(rand(640, 760)), y1: 738,
        x2: Math.round(rand(830, 930)), y2: rng() < 0.5 ? 724 : 700,
        rest: 1.03, thickness: 22
      });
    }

    if (round >= 6 && rng() < 0.38 + diff * 0.3) {
      const ped = rng() < 0.6;
      cfg.fans.push(ped ? {
        id: 'fanE', type: 'pedestal', x: Math.round(rand(1100, 1220)), y: Math.round(rand(455, 535)),
        baseAngle: Math.PI + rand(-0.2, 0.2), oscAmp: rand(0.38, 0.58), oscSpeed: rand(1.9, 2.7),
        phase: rand(0, 6.28), strength: Math.round(rand(105, 145 + diff * 35)), range: 690, halfAngle: 0.46, poleToFloor: true
      } : {
        id: 'fanE', type: 'exhaust', x: Math.round(rand(760, 860)), y: Math.round(rand(250, 310)),
        baseAngle: rand(0.2, 0.42), oscAmp: rand(0.22, 0.36), oscSpeed: rand(1.7, 2.3),
        phase: rand(0, 6.28), strength: Math.round(rand(150, 195 + diff * 35)), range: 720, halfAngle: 0.43
      });
    }

    cfg.wheels = !!cfg.move;
    return cfg;
  };

  /* Endless config used by the animated title screen demo */
  UP.ATTRACT_LEVEL = (function () {
    const demo = Object.assign({}, base, {
      id: 'attract', endless: true, round: 0, name: 'First Flow', theme: 'day',
      toiletX: 1110, elevation: 0, spillLimit: 200, proBowl: false, boss: false, sway: 0,
      wind: { base: -38, amp: 0, speed: 1, phase: 0 },
      lid: { mode: 'open', startOpen: true }, wind_soft: true,
      platform: null, obstacles: [], fans: [], bouncers: [], mirrors: [], shower: null,
      drainRate: 13, fillMult: 2.0, spillMult: 0.5, chapter: 'Attract', finalLevel: false
    });
    demo.wind = Object.assign({}, base.wind, demo.wind);
    demo.lid = Object.assign({}, base.lid, demo.lid);
    return demo;
  })();

  if (typeof module !== 'undefined' && module.exports) module.exports = UP;
})(typeof window !== 'undefined' ? window : globalThis);
