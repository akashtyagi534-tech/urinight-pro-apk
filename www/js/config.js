/* Urinight Pro — configuration, constants, 40-level campaign, outfits and shop data */
(function (root) {
  'use strict';
  const UP = (root.UP = root.UP || {});

  UP.APP_VERSION = '1.3.16';
  UP.APP_EDITION = 'Amit Edition';
  UP.APP_NAME = 'Urinight Pro: Bathroom Aim Master';
  UP.DEVELOPER_NAME = 'Akash Tyagi';
  UP.DEVELOPER_EMAIL = 'akashtyagioffice@gmail.com';
  UP.PRIVACY_PAGE = 'privacy.html';
  UP.SAVE_KEY = 'urinight-pro-save-v1';
  UP.SYNC_CODE_PREFIX = 'URINIGHT1-';

  /* Pro Shop items bought with Coins. Gameplay effects are applied in game.js. */
  UP.SHOP_ITEMS = [
    { id: 'laser', name: 'Laser Precision Sight', desc: 'A slightly longer aim arrow with extra guide dots.', cost: 300, icon: '🎯', badge: 'AIM' },
    { id: 'tank', name: 'Mega Tank', desc: '+25% max stream on every level and Endless round.', cost: 500, icon: '💧', badge: 'POWER' },
    { id: 'skins', name: 'Golden Royal & Neon Stream', desc: 'Unlocks the Neon and Fire stream skins instantly.', cost: 700, icon: '✨', badge: 'STYLE' },
    { id: 'vip', name: 'VIP Pro Pack', desc: 'Every shop item plus 2,500 bonus coins.', cost: 1500, icon: '👑', badge: 'BEST VALUE' }
  ];
  UP.SHOP_UPI_PRICE = '₹49'; // shown only when a UPI ID is configured

  /* Coin payouts */
  UP.COINS = {
    FIRST_CLEAR: 20,
    PER_STAR: 10,
    LOW_SPILL_BONUS: 15,
    ENDLESS_PER_100: 1,
    GIFT_COINS: 150
  };

  /* Unlockable Amit outfits & stream trails (prices in lifetime Aim Points) */
  UP.OUTFITS = [
    { id: 'olive', name: 'Olive Overshirt', sub: 'Default Amit', cost: 0, color: '#7f8f3f', badge: '🧥' },
    { id: 'golden', name: 'Golden King Amit', sub: 'Crown + gold fit', cost: 8000, color: '#ffd23f', badge: '👑' },
    { id: 'astronaut', name: 'Astronaut Amit', sub: 'Zero-gravity drip', cost: 20000, color: '#e8f1fb', badge: '🚀' },
    { id: 'champion', name: 'Champion Cap', sub: 'Unlocks after 10 wins', cost: 0, unlockWins: 10, color: '#e8402a', badge: '🧢' }
  ];
  UP.TRAILS = [
    { id: 'gold', name: 'Golden Stream', sub: 'Classic warm gold', cost: 0, color: '#ffbe2a', badge: '💛' },
    { id: 'neon', name: 'Neon Stream', sub: 'Cyber cyan + magenta', cost: 4000, color: '#39f5ff', badge: '💠' },
    { id: 'fire', name: 'Fire Stream', sub: 'Blazing hot streak', cost: 12000, color: '#ff7a1a', badge: '🔥' }
  ];

  /* Playable characters: Amit (original) and Saris (munda sniper). */
  UP.CHARACTERS = [
    { id: 'amit', name: 'Amit', sub: 'Original hero · full hair', color: '#7f8f3f', badge: '🎯' },
    { id: 'saris', name: 'Saris', sub: 'Hoodie sniper · wink', color: '#e8732a', badge: '🧢' },
    { id: 'munda', name: 'Munda', sub: 'Bald · handlebar mustache', color: '#b23a48', badge: '🧔' },
    { id: 'college-student', name: 'College Student', sub: 'Late for class · heavy bag', color: '#4f7d4a', badge: '🎒' },
    { id: 'gym-bro', name: 'Gym Bro', sub: 'Protein shake · no legs day', color: '#c9d84a', badge: '💪' },
    { id: 'delivery-rider', name: 'Delivery Rider', sub: 'Fastest parcel in town', color: '#e8732a', badge: '🛵' },
    { id: 'rich-businessman', name: 'Rich Businessman', sub: 'Golden roll · boss flush', color: '#2c3e66', badge: '🕴️' }
  ];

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
    AUTO_BURST: 1.1,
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
    { from: 16, to: 18, name: 'Midnight Dizzy', color: '#ffd23f', blurb: 'Boss stages. Pro bowls only.' },
    { from: 19, to: 24, name: 'Double Gust', color: '#4fd6ff', blurb: 'Two winds, rolling lids.' },
    { from: 25, to: 30, name: 'Turbulence', color: '#c77dff', blurb: 'Fan storms + golden Pro Bowls.' },
    { from: 31, to: 35, name: 'Trick Shot Alley', color: '#38e8c8', blurb: 'Double ricochets behind curtains.' },
    { from: 36, to: 40, name: 'Amit Championship', color: '#ff8c42', blurb: 'Grand boss gauntlet. Ultimate bowl awaits.' }
  ];

  const base = {
    gravity: 560,
    lid: { mode: 'open' },
    wind: { base: 0, amp: 0, speed: 1, phase: 0 },
    wind2: null,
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
      intro: 'Drag to aim, then release to fire a golden burst.',
      tip: 'Drag anywhere to aim — release to fire! Watch the short orange arc.'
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
      tip: 'The curtains show the wind. Aim into it — the short arc shows the launch.'
    },
    {
      id: 4, name: 'Windy City', theme: 'day',
      toiletX: 1130, spillLimit: 55,
      wind: { base: -132, amp: 0, speed: 1, phase: 0 },
      lid: { mode: 'timed', period: 5.3, openTime: 3.8, startOpen: true },
      intro: 'Strong crosswind plus a lid on a timer. Time it!',
      tip: 'Time your release before the lid shuts — every shot is a skill shot.'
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
      tip: 'A high arc clears the basket easily. The short orange arrow shows the launch.'
    },
    {
      id: 9, name: 'Double Trouble', theme: 'dusk',
      toiletX: 1225, spillLimit: 50, star3: 0.28, star2: 0.62,
      wind: { base: 72, amp: 0, speed: 1, phase: 0 },
      move: { amp: 132, speed: 1.72, phase: 0.6 },
      lid: { mode: 'timed', period: 5.5, openTime: 3.9, startOpen: true },
      obstacles: [{ type: 'basket', x: 676, y: 560, w: 154, h: 200, rest: 0.5 }],
      intro: 'A taller basket, a tailwind, and a quick rolling toilet.',
      tip: 'Release a burst as the basket rolls past.'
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
      toiletX: 1250, spillLimit: 52, star3: 0.36, star2: 0.66,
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
      toiletX: 1290, spillLimit: 55, hidden: true, star3: 0.37, star2: 0.68,
      shower: { x: 1150, w: 320, top: 148 },
      mirrors: [{ kind: 'mirror', x1: 876, y1: 425, x2: 1058, y2: 396, rest: 0.96, thickness: 20 }],
      intro: 'The toilet is hidden behind the shower curtain. Bank it off the mirror!',
      tip: 'Aim for the shiny mirror above the middle — read the ricochet yourself.'
    },
    {
      id: 14, name: 'Tray Magnifique', theme: 'dusk',
      toiletX: 1240, spillLimit: 52, hidden: true, star3: 0.56, star2: 0.8,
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
      tip: 'Follow the short orange arc, then read the mirror bounce yourself.'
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
      tip: 'Read the wind flip, nudge your aim with ↑ ↓, then release as it turns.'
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
    },

    /* ---------- Chapter 7: Double Gust (19–24) ---------- */
    {
      id: 19, name: 'Twin Gust', theme: 'dusk',
      toiletX: 1090, spillLimit: 55,
      wind: { base: -68, amp: 46, speed: 1.45, phase: 0 },
      wind2: { base: 34, amp: 58, speed: 2.15, phase: 1.3 },
      move: { amp: 66, speed: 1.18, phase: 0.2 },
      lid: { mode: 'timed', period: 5.2, openTime: 3.7, startOpen: true },
      intro: 'Two crosswinds fight over your stream while the lid rolls along.',
      tip: 'Watch the HUD wind chip swing — release inside the open window.'
    },
    {
      id: 20, name: 'Double Barrel Breeze', theme: 'day',
      toiletX: 1130, spillLimit: 54,
      wind: { base: -104, amp: 38, speed: 1.6, phase: 0.2 },
      wind2: { base: 12, amp: 82, speed: 2.35, phase: 0.4 },
      move: { amp: 86, speed: 1.32, phase: 0.8 },
      lid: { mode: 'timed', period: 5.0, openTime: 3.5, startOpen: true },
      intro: 'A strong crosswind plus a second pulsing gust. Lead the rolling bowl.',
      tip: 'Aim a touch into the stronger wind and correct mid-stream with a drag.'
    },
    {
      id: 21, name: 'Lid Flip Flop', theme: 'dusk',
      toiletX: 1150, elevation: 64, spillLimit: 54, star3: 0.46, star2: 0.76,
      platform: { x: 1000, w: 300, h: 64, label: 'STEP' },
      wind: { base: 58, amp: 74, speed: 1.7, phase: 0.5 },
      wind2: { base: -46, amp: 52, speed: 2.0, phase: 1.8 },
      move: { amp: 94, speed: 1.46, phase: 0.4 },
      lid: { mode: 'timed', period: 4.9, openTime: 3.4, startOpen: false, phase: 3.1 },
      intro: 'The lid starts shut and the room will not stop rolling.',
      tip: 'Wait for the lid to swing fully open before you release.'
    },
    {
      id: 22, name: 'Gust & Go', theme: 'day',
      toiletX: 1170, spillLimit: 54, star3: 0.49, star2: 0.79,
      wind: { base: -92, amp: 66, speed: 1.75, phase: 0.1 },
      wind2: { base: 52, amp: 58, speed: 2.3, phase: 2.1 },
      move: { amp: 110, speed: 1.58, phase: 1.2 },
      lid: { mode: 'timed', period: 5.4, openTime: 3.8, startOpen: true },
      intro: 'Two gusts tug-of-war over a quick rolling bowl.',
      tip: 'Release the moment the bowl drifts back into line — the short arc keeps you honest.'
    },
    {
      id: 23, name: 'Crossfire', theme: 'dusk',
      toiletX: 1185, spillLimit: 54, star3: 0.46, star2: 0.78,
      wind: { base: 86, amp: 80, speed: 1.9, phase: 0.5 },
      wind2: { base: -74, amp: 66, speed: 2.55, phase: 1.0 },
      move: { amp: 124, speed: 1.68, phase: 0.6 },
      lid: { mode: 'timed', period: 5.1, openTime: 3.6, startOpen: true },
      intro: 'Headwind flips to tailwind without warning. Stay loose.',
      tip: 'The arc is deliberately short — steer while pouring as the wind flips.'
    },
    {
      id: 24, name: 'Storm Lid', theme: 'night',
      toiletX: 1160, elevation: 72, spillLimit: 52, star3: 0.46, star2: 0.78,
      platform: { x: 1010, w: 300, h: 72, label: 'STEP' },
      wind: { base: -78, amp: 86, speed: 1.95, phase: 0.3 },
      wind2: { base: 64, amp: 62, speed: 2.65, phase: 1.1 },
      move: { amp: 100, speed: 1.76, phase: 0.2 },
      lid: { mode: 'timed', period: 4.9, openTime: 3.4, startOpen: false, phase: 2.8 },
      intro: 'Chapter finale — twin storm gusts on a raised rolling throne.',
      tip: 'Come in high over the storm and save enough stream for the final push.'
    },

    /* ---------- Chapter 8: Turbulence (25–30) ---------- */
    {
      id: 25, name: 'Fan Zone', theme: 'dusk',
      toiletX: 1180, spillLimit: 55, proBowl: true, star3: 0.46, star2: 0.76,
      fans: [
        { id: 'fanA', type: 'pedestal', x: 1410, y: 482, baseAngle: Math.PI - 0.06, oscAmp: 0.52, oscSpeed: 2.3, phase: 0.4, strength: 158, range: 720, halfAngle: 0.46, poleToFloor: true },
        { id: 'fanB', type: 'exhaust', x: 838, y: 256, baseAngle: 0.32, oscAmp: 0.28, oscSpeed: 2.0, phase: 0.2, strength: 185, range: 700, halfAngle: 0.42 }
      ],
      intro: 'First Pro Bowl of the fan storm: pedestal + exhaust combo.',
      tip: 'Thread the calm seam between the exhaust blast and the pedestal sweep.'
    },
    {
      id: 26, name: 'Turbine Trouble', theme: 'day',
      toiletX: 1190, spillLimit: 58, proBowl: true, star3: 0.46, star2: 0.78,
      fans: [
        { id: 'fanA', type: 'pedestal', x: 1414, y: 478, baseAngle: Math.PI - 0.1, oscAmp: 0.5, oscSpeed: 2.45, phase: 0.6, strength: 132, range: 700, halfAngle: 0.46, poleToFloor: true },
        { id: 'fanB', type: 'exhaust', x: 828, y: 250, baseAngle: 0.34, oscAmp: 0.3, oscSpeed: 2.15, phase: 1.1, strength: 168, range: 720, halfAngle: 0.43 },
        { id: 'fanC', type: 'pedestal', x: 1096, y: 500, baseAngle: Math.PI + 0.16, oscAmp: 0.44, oscSpeed: 2.1, phase: 0.9, strength: 102, range: 640, halfAngle: 0.44, poleToFloor: true }
      ],
      intro: 'Three fans churn the air around a narrow golden rim.',
      tip: 'Use a high arc to sail over the swirling pocket near the floor.'
    },
    {
      id: 27, name: 'Pro Pressure', theme: 'dusk',
      toiletX: 1210, spillLimit: 58, proBowl: true, star3: 0.46, star2: 0.78,
      wind: { base: 44, amp: 26, speed: 1.5, phase: 0.2 },
      fans: [
        { id: 'fanA', type: 'exhaust', x: 812, y: 254, baseAngle: 0.36, oscAmp: 0.3, oscSpeed: 2.0, phase: 0.4, strength: 172, range: 730, halfAngle: 0.43 },
        { id: 'fanB', type: 'pedestal', x: 1408, y: 474, baseAngle: Math.PI - 0.02, oscAmp: 0.56, oscSpeed: 2.5, phase: 1.4, strength: 138, range: 720, halfAngle: 0.47, poleToFloor: true }
      ],
      intro: 'A tailwind feeds the pedestal fan and the Pro Bowl glints far away.',
      tip: 'Low power keeps the tailwind from pushing you over the golden rim.'
    },
    {
      id: 28, name: 'Vortex Alley', theme: 'dusk',
      toiletX: 1190, elevation: 68, spillLimit: 58, proBowl: true, star3: 0.46, star2: 0.78,
      platform: { x: 1030, w: 310, h: 68, label: 'PRO STEP' },
      fans: [
        { id: 'fanA', type: 'pedestal', x: 1402, y: 462, baseAngle: Math.PI - 0.08, oscAmp: 0.5, oscSpeed: 2.4, phase: 0.2, strength: 134, range: 720, halfAngle: 0.46, poleToFloor: true },
        { id: 'fanB', type: 'exhaust', x: 830, y: 248, baseAngle: 0.3, oscAmp: 0.26, oscSpeed: 2.2, phase: 0.7, strength: 162, range: 720, halfAngle: 0.42 },
        { id: 'fanC', type: 'pedestal', x: 1124, y: 512, baseAngle: Math.PI + 0.12, oscAmp: 0.4, oscSpeed: 2.3, phase: 1.9, strength: 96, range: 620, halfAngle: 0.43, poleToFloor: true }
      ],
      intro: 'An elevated Pro Bowl surrounded by a three-fan vortex.',
      tip: 'Overpower the exhaust fan with a high arc, then ride the tail of the wind.'
    },
    {
      id: 29, name: 'Gale Gallery', theme: 'station',
      toiletX: 1176, spillLimit: 62, proBowl: true, boss: false, fillMult: 2.12, star3: 0.48, star2: 0.8,
      wind: { base: -34, amp: 26, speed: 1.65, phase: 0.5 },
      fans: [
        { id: 'fanA', type: 'exhaust', x: 818, y: 250, baseAngle: 0.33, oscAmp: 0.3, oscSpeed: 2.1, phase: 0.1, strength: 140, range: 730, halfAngle: 0.43 },
        { id: 'fanB', type: 'pedestal', x: 1404, y: 474, baseAngle: Math.PI - 0.04, oscAmp: 0.54, oscSpeed: 2.45, phase: 1.0, strength: 112, range: 700, halfAngle: 0.46, poleToFloor: true },
        { id: 'fanC', type: 'pedestal', x: 1110, y: 500, baseAngle: Math.PI + 0.18, oscAmp: 0.42, oscSpeed: 2.25, phase: 2.2, strength: 84, range: 630, halfAngle: 0.44, poleToFloor: true }
      ],
      intro: 'Midnight gallery: crosswind plus three fans guarding the gold rim.',
      tip: 'Fire through the gaps and adjust your angle as the fan head sweeps.'
    },
    {
      id: 30, name: 'Fanfare Finale', theme: 'station',
      toiletX: 1180, elevation: 76, spillLimit: 52, proBowl: true, boss: true, sway: 1.1, star3: 0.48, star2: 0.8,
      platform: { x: 1020, w: 312, h: 76, label: 'PRO STEP' },
      wind: { base: 62, amp: 46, speed: 1.7, phase: 0.2 },
      lid: { mode: 'timed', period: 5.4, openTime: 3.9, startOpen: true },
      fans: [
        { id: 'fanA', type: 'exhaust', x: 822, y: 252, baseAngle: 0.32, oscAmp: 0.28, oscSpeed: 2.05, phase: 0.4, strength: 186, range: 730, halfAngle: 0.43 },
        { id: 'fanB', type: 'pedestal', x: 1402, y: 470, baseAngle: Math.PI - 0.06, oscAmp: 0.52, oscSpeed: 2.4, phase: 1.2, strength: 150, range: 700, halfAngle: 0.46, poleToFloor: true }
      ],
      intro: 'Turbulence boss — timed lid, raised Pro Bowl, tailwind and two fans.',
      tip: 'Pour only while the lid is open; stop early enough for the last drops to land.'
    },

    /* ---------- Chapter 9: Trick Shot Alley (31–35) ---------- */
    {
      id: 31, name: 'Bank Shot Begins', theme: 'station',
      toiletX: 1290, spillLimit: 56, hidden: true, star3: 0.5, star2: 0.82,
      shower: { x: 1150, w: 320, top: 148 },
      mirrors: [{ kind: 'mirror', x1: 868, y1: 470, x2: 1036, y2: 424, rest: 0.97, thickness: 20 }],
      bouncers: [{ kind: 'mat', x1: 648, y1: 740, x2: 806, y2: 740, rest: 1.12, thickness: 22 }],
      intro: 'Bounce off the springy mat, then ricochet off the mirror behind the curtain.',
      tip: 'Read the short orange arc, then plan the trampoline bounce and mirror yourself.'
    },
    {
      id: 32, name: 'Trampoline Tray', theme: 'station',
      toiletX: 1310, spillLimit: 56, hidden: true, star3: 0.52, star2: 0.82,
      wind: { base: 42, amp: 0, speed: 1, phase: 0 },
      shower: { x: 1160, w: 320, top: 148 },
      mirrors: [{ kind: 'tray', x1: 892, y1: 448, x2: 1062, y2: 408, rest: 0.98, thickness: 20 }],
      bouncers: [{ kind: 'mat', x1: 656, y1: 740, x2: 816, y2: 740, rest: 1.14, thickness: 22 }],
      intro: 'A shiny serving tray and a springy mat double-team the tailwind.',
      tip: 'The trampoline returns more energy than the mat — let it do the lifting.'
    },
    {
      id: 33, name: 'Double Bank Dizzy', theme: 'night',
      toiletX: 1320, spillLimit: 56, hidden: true, star3: 0.5, star2: 0.82,
      shower: { x: 1170, w: 320, top: 148 },
      mirrors: [{ kind: 'mirror', x1: 856, y1: 458, x2: 1030, y2: 414, rest: 0.97, thickness: 20 }],
      bouncers: [{ kind: 'sign', x1: 646, y1: 744, x2: 782, y2: 706, rest: 1.12, thickness: 22 }],
      intro: 'A sloped wet-floor sign launches you into the mirror and beyond.',
      tip: 'A low, flat shot smacks the sign first — then the mirror does the rest.'
    },
    {
      id: 34, name: 'Ricochet Riot', theme: 'night',
      toiletX: 1320, spillLimit: 58, hidden: true, star3: 0.52, star2: 0.82,
      shower: { x: 1174, w: 320, top: 148 },
      wind: { base: -38, amp: 24, speed: 1.6, phase: 0.4 },
      move: { amp: 44, speed: 1.25, phase: 0.3 },
      mirrors: [{ kind: 'mirror', x1: 864, y1: 456, x2: 1032, y2: 412, rest: 0.97, thickness: 20 }],
      bouncers: [{ kind: 'mat', x1: 646, y1: 740, x2: 806, y2: 740, rest: 1.12, thickness: 22 }],
      intro: 'Mat, mirror, rolling hidden bowl, and a crosswind. Trick shot overload.',
      tip: 'Lead the rolling bowl: bank the shot so the final bounce meets it in the middle.'
    },
    {
      id: 35, name: 'Trick Shot Temple', theme: 'night',
      toiletX: 1268, spillLimit: 62, hidden: true, proBowl: true, fillMult: 2.05, star3: 0.69, star2: 0.86,
      shower: { x: 1140, w: 316, top: 148 },
      wind: { base: 16, amp: 14, speed: 1.5, phase: 0.2 },
      mirrors: [{ kind: 'mirror', x1: 870, y1: 452, x2: 1038, y2: 410, rest: 0.97, thickness: 20 }],
      bouncers: [{ kind: 'mat', x1: 644, y1: 740, x2: 800, y2: 740, rest: 1.14, thickness: 22 }],
      intro: 'Chapter finale — double ricochet into a Pro Bowl hidden behind the curtain.',
      tip: 'The golden rim is narrow behind that curtain. Trust the short orange arc.'
    },

    /* ---------- Chapter 10: Amit Championship (36–40) ---------- */
    {
      id: 36, name: 'Wheel of Misfortune', theme: 'night',
      toiletX: 1100, spillLimit: 60, proBowl: true, boss: true, sway: 1.15, fillMult: 1.98, star3: 0.48, star2: 0.8,
      wind: { base: -52, amp: 64, speed: 1.95, phase: 0.2 },
      move: { amp: 88, speed: 1.9, phase: 0.1 },
      intro: 'GRAND BOSS 1 — High-speed wheeled Pro Bowl in a howling gale.',
      tip: 'Lead the fast bowl by a full drag and steer while the stream is pouring.'
    },
    {
      id: 37, name: 'Shifting Sands', theme: 'night',
      toiletX: 1150, elevation: 68, spillLimit: 54, proBowl: true, boss: true, sway: 1.3, star3: 0.5, star2: 0.82,
      platform: { x: 990, w: 310, h: 68, label: 'PRO STEP' },
      wind: { base: 48, amp: 96, speed: 2.1, phase: 0.6 },
      move: { amp: 78, speed: 1.8, phase: 0.8 },
      lid: { mode: 'timed', period: 5.2, openTime: 3.8, startOpen: true },
      intro: 'GRAND BOSS 2 — The wind flips mid-stream on a raised rolling Pro Bowl.',
      tip: 'Release bursts early enough to clear the lid.'
    },
    {
      id: 38, name: 'Quake Bowl', theme: 'night',
      toiletX: 1135, spillLimit: 54, proBowl: true, boss: true, sway: 2.1, star3: 0.5, star2: 0.82,
      wind: { base: -76, amp: 96, speed: 2.0, phase: 0.4 },
      move: { amp: 104, speed: 1.95, phase: 0.5 },
      lid: { mode: 'timed', period: 5.3, openTime: 3.9, startOpen: true },
      bouncers: [{ kind: 'mat', x1: 690, y1: 740, x2: 834, y2: 740, rest: 1.05, thickness: 22 }],
      intro: 'GRAND BOSS 3 — Midnight Dizzy Earthquake Mode. The whole room shakes!',
      tip: 'Ride the sway: aim for the centre of the bowl and adjust continuously.'
    },
    {
      id: 39, name: 'Aftershock', theme: 'night',
      toiletX: 1175, elevation: 62, spillLimit: 54, proBowl: true, boss: true, sway: 2.3, star3: 0.52, star2: 0.84,
      platform: { x: 1016, w: 310, h: 62, label: 'PRO STEP' },
      wind: { base: 70, amp: 122, speed: 2.3, phase: 0.8 },
      wind2: { base: -40, amp: 52, speed: 2.7, phase: 1.6 },
      move: { amp: 96, speed: 2.15, phase: 0.4 },
      lid: { mode: 'timed', period: 5.1, openTime: 3.7, startOpen: false, phase: 2.6 },
      intro: 'GRAND BOSS 4 — Aftershock quake with twin winds and a rolling lid.',
      tip: 'Wait out the closed lid, then surge through a high arc when it opens.'
    },
    {
      id: 40, name: 'Ultimate Amit Championship Bowl', theme: 'night',
      toiletX: 1150, elevation: 64, spillLimit: 54, proBowl: true, boss: true, sway: 1.75, star3: 0.52, star2: 0.84,
      platform: { x: 990, w: 316, h: 64, label: 'AMIT BOWL' },
      wind: { base: -66, amp: 104, speed: 1.9, phase: 0.3 },
      wind2: { base: 42, amp: 66, speed: 2.45, phase: 1.4 },
      move: { amp: 86, speed: 1.75, phase: 0.2 },
      lid: { mode: 'timed', period: 5.4, openTime: 4.0, startOpen: true },
      bouncers: [{ kind: 'mat', x1: 676, y1: 740, x2: 824, y2: 740, rest: 1.06, thickness: 22 }],
      fans: [
        { id: 'fanA', type: 'pedestal', x: 1412, y: 478, baseAngle: Math.PI - 0.06, oscAmp: 0.46, oscSpeed: 2.2, phase: 0.5, strength: 124, range: 680, halfAngle: 0.44, poleToFloor: true }
      ],
      intro: 'THE ULTIMATE AMIT CHAMPIONSHIP BOWL — every mechanic, one golden throne.',
      tip: 'Breathe, Amit! Lead the rolling bowl, time the lid, tame the twin winds and finish clean.'
    }
  ];

  const FINAL_LEVEL_ID = levels.length;
  levels.forEach(function (lvl, i) {
    const merged = Object.assign({}, base, lvl);
    merged.wind = Object.assign({}, base.wind, lvl.wind || {});
    merged.wind2 = lvl.wind2 ? Object.assign({ base: 0, amp: 0, speed: 1, phase: 0 }, lvl.wind2) : null;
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
    merged.finalLevel = lvl.id === FINAL_LEVEL_ID;
    levels[i] = merged;
  });

  UP.LEVELS = levels;
  UP.LEVEL_COUNT = levels.length;
  UP.FINAL_LEVEL_ID = FINAL_LEVEL_ID;
  UP.TOTAL_STARS = levels.length * 3;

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
