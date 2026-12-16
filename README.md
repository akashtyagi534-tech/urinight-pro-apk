# Urinight Pro: Bathroom Aim Master

A complete 2D cartoon physics trajectory game for the browser and Android — HTML5 Canvas, vanilla JavaScript and responsive CSS, with zero runtime dependencies, zero external assets and synthesized Web Audio sound effects.

Aim a golden stream across a glossy tiled bathroom, beat gravity, wind, rolling toilets, timed lids, fans, wet-floor bouncers and mirrors, and fill the bowl to 100% before the stream runs dry or the floor floods.

## Download the Android APK

- **Latest release:** <https://github.com/akashtyagi534-tech/urinight-pro-apk/releases/latest>
- **Direct APK (v1.0):** <https://github.com/akashtyagi534-tech/urinight-pro-apk/releases/download/v1.0/UrinightPro-v1.0.apk>
- **SHA-256 checksum:** <https://github.com/akashtyagi534-tech/urinight-pro-apk/releases/download/v1.0/UrinightPro-v1.0.apk.sha256>

The APK is a signed release build for **Android 8.0+ (API 26+)**, runs fully offline, locks to landscape, uses sticky full-screen immersive mode (status + navigation bars hidden, notch area used) and a hardware-accelerated WebView with Web Audio enabled.

**Install:** download the APK on your phone, allow "Install unknown apps" for the browser/file manager if Android asks, then open the file. A new release built from this repository is published automatically by [`.github/workflows/build_apk.yml`](.github/workflows/build_apk.yml) on every push to `main` (and on manual dispatch).

## Play in a browser

**Option A — open the file**

Open `www/index.html` in any modern browser (Chrome, Edge, Safari, Firefox). Everything works from `file://`: no build step, no CDN, no downloads.

**Option B — tiny local server (handy for phones on the same Wi-Fi)**

```bash
cd urinight-pro
node server.js          # → http://localhost:8080
node server.js 3000     # custom port
# or: npm start
```

The server prints a LAN address you can open on a phone. It is a single zero-dependency file that serves only the web game in `www/`.

## How to play

| Action | Touch / mouse | Keyboard |
| --- | --- | --- |
| Set angle + pressure | Drag anywhere on the bathroom and release | `↑/↓` or `W/S` / `A/D` angle, `Q/E` pressure (hold `Shift` for small steps) |
| Pour continuously (auto) | Release the drag | — |
| Steer while pouring | Drag again while the stream is firing | Arrow keys |
| Controlled burst (manual) | Press and **hold FIRE** — release to stop, re-aim and fire again | Hold `Space` |
| Restart | Restart button | `R` |
| Pause / menu | Pause button (top-left) | `Esc` |
| Mute | Speaker button on title or HUD | `M` |
| Back (Android) | System Back button / gesture | `Esc` in browser |

**Goal:** fill the toilet to **100%** before the stream meter hits 0% and without letting spill reach the limit for that level.

- A shorter drag = lower pressure, longer drag = higher pressure. The dotted preview arc turns **green → yellow → red** with pressure and already includes gravity, wind, fans, mirrors and bounces.
- Pressure drops as the bladder empties, so late in a level the same drag gives a weaker, lower shot — aim higher or hold FIRE to save stream for a clean finish.
- **Hold FIRE is the pro move:** let go to freeze the flow, watch a moving bowl / timed lid / shifting wind, then resume exactly when the window is right.
- **Stars:** 3★ for staying under the level's 3-star spill threshold (shown by the white tick on the HUD spill bar), 2★ for a moderate spill, 1★ for any clear. Stars and unlocks save automatically in `localStorage`.
- **Android Back button:** closes level select/pause, pauses gameplay, leaves a result screen for the title, and exits the app from the title screen.

## Content

- **18 handcrafted campaign levels** across six chapters:
  1. **Warm-Up (1–3):** basics, elevated bowl, gentle breeze.
  2. **Crosswind (4–6):** strong crosswind + timed lids, gusts.
  3. **Moving Target (7–9):** wheeled rolling toilets, high arcs over the laundry basket.
  4. **Fan Fiction (10–12):** oscillating pedestal and exhaust fans, bouncy wet-floor signs and mats.
  5. **Mirror Maze (13–15):** bank shots off angled mirrors and metal trays to reach toilets hidden behind a shower curtain.
  6. **Midnight Dizzy (16–18):** three Pro Bowl boss stages with gentle screen sway, wind that shifts mid-stream, a narrow gold-rimmed bowl, rolling targets and a timed lid.
- **Endless Arcade:** unlockable by clearing Level 3. Randomized distances, heights, wind, moving toilets, timed lids, baskets, bouncers, fans and optional night-time Pro Bowls ramp up each round. Each cleared round banks bonus points (3★ spill / 2★ spill / speed / leftover stream), you can bank & end a run at any round result, and the best score is saved.
- **Title screen** with PLAY (continues at your next level), LEVEL SELECT (1–18 with chapter progress and every star), ENDLESS MODE, lifetime stats, and a live, playable attract demo running real physics.

### Presentation

- **Character:** expressive cel-shaded hero with thick outlines — hoodie, shorts and sneakers. Squints and sweats while aiming, grins confidently with gold-tooth smirk while pouring, fist-pumps with sunglasses dropping onto his face on a win, wide-eyed shock or dizzy spirals on a loss.
- **Bathroom:** three themed backdrops (day / dusk / night) with glossy tiled walls, mirror, soap dispenser, hanging towel, outside window with wind-swaying curtains, animated toilet with rippling water, hinged lid, flush handle and flush swirl on victory.
- **Props:** detailed platforms, laundry baskets, oscillating pedestal and exhaust fans, mirrors, metal serving trays, wet-floor sign, bouncy mats and a shower curtain that reveals the hidden toilet on a win.
- **Effects:** particle-driven bowl splashes, floor splatter, yellow growing puddle with timed splashes, bounce sparks, floating `+%` popups, confetti and stars. Screen shake, gentle boss-level sway and wind streaks are layered on top.
- **Audio:** fully synthesized with Web Audio — looping stream/wind/fan beds plus one-shots for UI, bowl drops, floor splats, bounces, flush, victory fanfare, star dings, unlock jingle and failure stings. Mute is persisted.

## Android app wrapper (Capacitor)

The native shell is a standard [Capacitor 9](https://capacitorjs.com/) Android project in `android/`.

| Setting | Value |
| --- | --- |
| App name | `Urinight Pro` |
| Package ID / applicationId | `com.urinightpro.game` |
| Web root | `www/` (copied into the APK at build time) |
| Orientation | Landscape lock (`android:screenOrientation="landscape"`) |
| Display | Sticky immersive full-screen, transparent system bars, draw into notch/cutout area, keep screen on |
| WebView | Hardware accelerated (`LAYER_TYPE_HARDWARE`), JavaScript + DOM storage + database, media playback without extra gesture, zoom and scrollbars disabled, dark `#081A2E` background |
| Lifecycle | `onResume` re-hides system bars and resumes WebView timers; `onPause` pauses gameplay/audio via the page; predictive Back handling routes to `UP.game.handleBack()` |
| Build | Gradle 9.8.2, Android Gradle Plugin 9.4.1, JDK 21 (required by Capacitor 9's Android library; AGP 9.4.1 itself runs on JDK 17+), compile/target SDK 37 (platform `android-37.0`), min SDK 26 |
| Output | `UrinightPro-v1.0.apk` (signed release build) |

**Native source:** `android/app/src/main/java/com/urinightpro/game/MainActivity.java`, `android/app/src/main/AndroidManifest.xml`, `android/app/src/main/res/`.

**App icon and splash art:** generated procedurally from original Canvas 2D artwork by `tools/make-assets.js` (same palette, tile wall and line style as the game). It writes every Android density of `ic_launcher`, `ic_launcher_round` and `ic_launcher_foreground` (adaptive icon), 11 landscape/portrait splash screens, and repo/store artwork in `assets/` (`icon.png`, `icon-foreground.png`, `icon-512.png`, `feature-graphic.png`, `splash-preview.png`).

### Building the APK yourself

Local build (needs JDK 21 and the Android SDK with `platforms;android-37.0` and `build-tools;37.0.0`):

```bash
npm ci
npm run sync:android        # copies www/ into android/app/src/main/assets/public
cd android
./gradlew assembleRelease   # → app/build/outputs/apk/release/app-release.apk
```

Without a keystore configured, Gradle signs the release build with the local debug key. To sign with your own release key, set `UP_KEYSTORE_PATH`, `UP_KEYSTORE_PASSWORD`, `UP_KEY_ALIAS` and `UP_KEY_PASSWORD`. The same variables are populated by the GitHub Actions workflow.

### Automated APK build & release

`.github/workflows/build_apk.yml` runs on every push to `main` and on manual dispatch (`workflow_dispatch`):

1. Sets up **Node.js 24**, **JDK 21** (Temurin; Capacitor 9's Android library compiles with Java 21) and the runner's preinstalled **Android SDK**, installing `platforms;android-37.0`, `build-tools;37.0.0` and `platform-tools`.
2. Runs `npm ci`, the zero-dependency game logic checks (`npm run check`), and `npm run sync:android`.
3. Materializes the release keystore from repository secrets (or falls back to an auto-generated key with a warning) and runs `./gradlew assembleRelease`.
4. Verifies the signature with `apksigner`, renames the APK to `UrinightPro-v1.0.apk`, writes a SHA-256 checksum, uploads it as a workflow artifact and publishes/updates the **`v1.0` GitHub Release** with the APK and checksum attached.

Repository secrets used for stable release signing (already configured for this repo):

| Secret | Meaning |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64 of the PKCS#12 release keystore |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias (`urinightpro`) |
| `ANDROID_KEY_PASSWORD` | Key password (same as keystore password for PKCS#12) |

Keep a backup of the keystore (and its password): Android only installs an update over an existing app when both APKs are signed with the same key.

## Project structure

```
urinight-pro/
├── www/                      Web game (served as-is / copied into the APK)
│   ├── index.html            markup, SVG icon sprite, all screens and overlays
│   ├── css/styles.css        full responsive styling + animations
│   └── js/
│       ├── config.js         constants, chapters, 18 levels, endless generator, attract level
│       ├── storage.js        localStorage save wrapper (stars, unlocks, endless best, mute)
│       ├── engine.js         deterministic 60 Hz physics engine (works in browser and Node)
│       ├── audio.js          synthesized Web Audio sound engine
│       ├── art-common.js     themes, math/colour/path helpers, cached procedurally-painted backdrops
│       ├── art-props.js      toilet, platforms, baskets, fans, bouncers, mirrors, curtain, puddle, droplets, preview, particles
│       ├── art-character.js  animated hero renderer
│       └── game.js           fixed-step loop, input, HUD, screens, results, sharing, attract demo, Android back hook
├── android/                  Capacitor 9 native Android project (com.urinightpro.game)
├── assets/                   generated icon / feature graphic / splash preview PNGs
├── capacitor.config.json     Capacitor config (appId, appName, webDir: www)
├── .github/workflows/build_apk.yml   CI: signed APK build + GitHub Release
├── server.js                 zero-dependency static server for www/
├── package.json              npm start / check / sync:android / assets
├── tools/                    developer-only verification scripts (not shipped in the APK or served)
└── README.md
```

Design notes:

- The playfield uses a fixed logical **1600×900** coordinate space that scales to fit any viewport; canvases are DPR-aware (up to 2.5× on the game stage) so line art stays crisp on phones and desktops.
- Physics runs in fixed `1/60 s` steps with a seeded RNG, decoupled from rendering. The renderer is stateless, so the title-screen demo reuses the exact same art pipeline and engine.
- Rendering is procedural Canvas 2D: the static bathroom backdrop is painted once per theme into an offscreen canvas and cached, while curtains, water, fans, lids, steam, etc. animate on top each frame. HUD DOM writes are cached and only applied when a value actually changes.
- No network requests are made at runtime; progress never leaves the device.

## Developer tools

```bash
npm run check                 # zero-dependency: syntax, level data, engine invariants, storage rules, asset wiring
node tools/oracle.js          # skilled-player bot: verifies every campaign level can be won (and 3★-rated)
node tools/check.js           # same as npm run check
```

Optional tools (need a package installed from npm):

```bash
# Headless DOM smoke test (drives the real www/index.html + all scripts with jsdom):
npm install --no-save jsdom
NODE_PATH=./node_modules node tools/smoke.js

# Offline PNG snapshots of any level/phase (@napi-rs/canvas):
npm install --no-save @napi-rs/canvas
NODE_PATH=./node_modules node tools/render.js 16 aim shot.png 44 0.8

# Regenerate the Android launcher icons, splash screens and store graphics:
UP_FONT_DISPLAY=/path/to/LuckiestGuy-Regular.ttf UP_FONT_BODY=/path/to/Nunito-Bold.ttf \
  NODE_PATH=./node_modules node tools/make-assets.js
```

`tools/smoke.js` exercises title/attract demo, level select, drag-to-aim → release-to-fire, steering while firing, FIRE hold/release, keyboard controls, pause/resume, win/lose overlays, star persistence, unlock notices, endless round/final flows, share-to-clipboard and mute — 174 assertions. `tools/oracle.js` confirms all 18 levels are completable under engine physics; levels with harsher layouts use individually tuned 3★ spill thresholds so a clean oracle run earns 3★ on every level.

## Browser support

Modern evergreen browsers with Canvas 2D, Pointer Events, CSS custom properties and `ResizeObserver` (Chrome/Edge 79+, Firefox 72+, Safari 13.1+, iOS Safari 13.4+, Android Chrome). The Android app uses the system WebView (Chromium) on Android 8.0+. Audio starts on the first tap/click/key press, per mobile browser autoplay rules. Clipboard sharing uses `navigator.clipboard` with a legacy `execCommand('copy')` fallback and a toast message if the browser blocks both.
