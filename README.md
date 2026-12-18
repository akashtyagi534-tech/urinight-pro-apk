# Urinight Pro: Bathroom Aim Master (v1.3.13)

A complete 2D cartoon physics trajectory game for the browser and Android — HTML5 Canvas, vanilla JavaScript and responsive CSS, with zero runtime dependencies, zero external assets and synthesized Web Audio sound effects.

Aim a golden stream across a glossy tiled bathroom, beat gravity, wind, rolling toilets, timed lids, fans, wet-floor bouncers and mirrors, and fill the bowl to 100% before the stream runs dry or the floor floods. **Amit Edition** stars a caricature hero (Amit), a **40-level** campaign across 10 chapters, unlockable outfits and stream trails, Clean Reels Mode, a **coin-powered Pro Shop**, **autosave + cloud/sync-code progress**, and store-ready **Privacy Policy & Terms**.

## Download the Android APK

- **Latest release:** <https://github.com/akashtyagi534-tech/urinight-pro-apk/releases/latest>
- **Direct APK (v1.3.13 — Saris + Amit):** <https://github.com/akashtyagi534-tech/urinight-pro-apk/releases/download/v1.3.13/UrinightPro-v1.3.13.apk>
- **SHA-256 checksum:** <https://github.com/akashtyagi534-tech/urinight-pro-apk/releases/download/v1.3.13/UrinightPro-v1.3.13.apk.sha256>
- **Play the web version:** <https://akashtyagi534-tech.github.io/urinight-pro-apk/>

**Updating from v1.0 – v1.3.10:** v1.3.13 is signed with the same release key, so it installs straight over any earlier version — no uninstall and no lost stars, coins or skins. There is deliberately **no in-app APK updater**: updates ship through the app stores (Indus Appstore / Google Play), which keeps the APK compliant with store review policies.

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
| Set angle + pressure | Drag anywhere on the bathroom — the short orange arrow follows your angle and pressure | `↑/↓` or `W/S` / `A/D` angle, `Q/E` pressure (hold `Shift` for small steps) |
| Fire a burst | **Release your finger / mouse** — one burst fires instantly from that exact aim; repeat to keep pouring | Press `Space` |
| Steer while pouring | Drag again while the stream is firing | Arrow keys |
| Restart | Restart button | `R` |
| Pause / menu | Pause button (top-right) | `Esc` |
| Mute | Speaker button on title or HUD | `M` |
| Back (Android) | System Back button / gesture | `Esc` in browser |
| Clean Reels Mode | Small video button on the HUD | `C` |

**Goal:** fill the toilet to **100%** before the stream meter hits 0% and without letting spill reach the limit for that level.

**Drag-to-aim, release-to-fire:** dragging the bathroom sets angle and pressure while the compact orange arrow shows only the first ~25% of the launch arc. The moment you lift your finger or release the mouse, one automatic burst fires from that exact angle and pressure. Drag again to re-aim and fire the next burst. There is no fire button and no joystick overlay — just clean, direct touch controls.

- A shorter drag = lower pressure, longer drag = higher pressure. The **short orange-red arrow** (6 glowing dots + a neat arrowhead) rotates with angle, scales slightly with pressure and deliberately stops early — it never reveals the landing spot inside the bowl.
- Pressure drops as the bladder empties, so late in a level the same drag gives a weaker, lower shot. Read the wind, fans and mirrors and aim higher for a clean finish.
- **Every shot is a skill shot:** watch the moving bowl, timed lid and shifting wind, then release at the right instant. Learning the bounce is the game.
- **Stars:** 3★ for staying under the level's 3-star spill threshold (shown by the white tick on the HUD spill bar), 2★ for a moderate spill, 1★ for any clear. Stars and unlocks save automatically in `localStorage`.
- **Android Back button:** closes level select/pause, pauses gameplay, leaves a result screen for the title, and exits the app from the title screen.

## Publish-ready systems (v1.3.13)

- **Monetization config:** `www/monetization-config.js` holds the production AdMob app id (`ca-app-pub-8854269216923512~5531174916`), banner unit (`.../2086753929`), rewarded unit (`.../8307538184`), the AdSense publisher id and empty UPI/Firebase slots. v1.3.13 is a **no-ads diagnostic build**: the `window.AndroidAds` bridge is not registered and the Google Mobile Ads SDK is not packaged, while the JS bridge code stays ready to re-enable ads later. The Free Boost uses the 5-second sponsor-tip countdown. `www/app-ads.txt` publishes the AdMob verification line.
- **Coin economy & Pro Shop:** earn 🪙 coins for every clear, star and low-spill finish; open a Gift Box every 5 levels (bonus coins + milestone skins). Spend coins on the Laser Precision Sight (longer aim arrow), Mega Tank (+25% max stream), Golden Royal & Neon Stream skins, or the VIP Pro Pack (everything + 2,500 coins). If a UPI ID is configured, the VIP card also offers a UPI payment link.
- **Save progress / cloud:** every level start, clear, gift and purchase autosaves `currentLevel`, `highestUnlockedLevel`, `coins`, `unlockedGifts`, `unlockedSkins`, `equippedSkin`, `vipStatus` and `levelStars`. The 👤 HUD button opens a profile/cloud modal with Google/Firebase sign-in (when keys are configured) and a 100% offline **Export / Restore Sync Code**.
- **Legal & consent:** first-launch Accept banner, in-game Privacy & Terms modal (title footer + pause) and a full `www/privacy.html` page covering local storage, optional cloud save, future AdSense/AdMob cookies, the 13+ arcade disclaimer and data deletion.
- **Store compliance:** `targetSdkVersion 36`, no `REQUEST_INSTALL_PACKAGES` permission and no in-app APK download/updater code.

## Content

- **40 handcrafted campaign levels** across ten chapters:
  1. **Warm-Up (1–3):** basics, elevated bowl, gentle breeze.
  2. **Crosswind (4–6):** strong crosswind + timed lids, gusts.
  3. **Moving Target (7–9):** wheeled rolling toilets, high arcs over the laundry basket.
  4. **Fan Fiction (10–12):** oscillating pedestal and exhaust fans, bouncy wet-floor signs and mats.
  5. **Mirror Maze (13–15):** bank shots off angled mirrors and metal trays to reach toilets hidden behind a shower curtain.
  6. **Midnight Dizzy (16–18):** Pro Bowl boss stages with gentle screen sway, wind that shifts mid-stream, a narrow gold-rimmed bowl, rolling targets and a timed lid.
  7. **Twin Gust (19–24):** dual crosswind gusts + moving timed toilet lids.
  8. **Pro Bowl Turbulence (25–30):** multi-fan turbulence (exhaust + pedestal combos) + narrow golden Pro Bowl rims.
  9. **Trick Shot Alley (31–35):** double-ricochet mirror + wet-floor trampoline combos behind shower curtains.
  10. **Amit's Championship (36–40):** grand boss stages — high-speed moving wheel toilets, shifting mid-stream winds, Midnight Dizzy Earthquake Mode, and level 40 **Ultimate Amit Championship Bowl**.
- **Level engine scales automatically:** level count, chapter progress, star totals (0–120) and level select all come from `LEVELS.length`, so adding levels 41+ (or 100) needs only config data.
- **Aim Points & unlockables:** every first clear and new star banks Aim Points (100 + 150 per new star; Endless personal-best increases bank the difference). Spend them visually on **outfits** — Olive Overshirt Default, Golden King Amit (8,000 pts), Astronaut Amit (20,000 pts) — and **stream trails** — Gold (free), Neon (4,000 pts), Fire (12,000 pts). Everything is saved in `localStorage`.
- **Clean Reels Mode:** one tap on the HUD toggle (or `C`) hides extra HUD buttons and banners for clean YouTube Shorts / Instagram Reels recordings; the setting persists.
- **Endless Arcade:** unlockable by clearing Level 3. Randomized distances, heights, wind, moving toilets, timed lids, baskets, bouncers, fans and optional night-time Pro Bowls ramp up each round. Each cleared round banks bonus points (3★ spill / 2★ spill / speed / leftover stream), you can bank & end a run at any round result, and the best score is saved.
- **Title screen** with the **AMIT EDITION** badge, PLAY (continues at your exact saved stage), paginated LEVEL SELECT (10 cards per page, 1–40, with chapter progress and every star), **PRO SHOP**, OUTFITS & TRAILS, ENDLESS MODE, lifetime stats (cleared, stars, Aim Points, coins, endless best), and a live, playable attract demo running real physics.

### Presentation

- **Characters:** **Amit** (the original) and **Saris** (the hoodie sniper: black swept-up wavy hair, thick mustache + goatee, ear stud, rudraksha beads, confident wink, olive zip-up hoodie over a red tee, charcoal cargo pants, red-and-white high-tops, beaded bracelet and orange wristband). Switch between them in Outfits & Trails. **Amit** — thick messy wavy black hair swept up and to the side with faded sides, warm brown skin, thick brows with a slit in the right brow, hazel eyes, neat trimmed mustache, soul patch, small stud earring in his left ear, olive-green overshirt open over a bright red crew-neck tee, brown rudraksha bead necklace, dark joggers and red-and-white sneakers. He squints and sweats while aiming, grins while pouring, drops pixel sunglasses and fist-pumps with callouts (`AMIT SNIPER!`, `ARRE BHAI BHAI!`, `MICHAEL PEE JORDAN!`) on a win, and pulls a wide-eyed shock face or dizzy spiral eyes on a loss. Golden King and Astronaut outfits are selectable.
- **Bathroom:** three themed backdrops (day / dusk / night) with glossy tiled walls, mirror, soap dispenser, hanging towel, outside window with wind-swaying curtains, animated toilet with rippling water, hinged lid, flush handle and flush swirl on victory.
- **Props:** detailed platforms, laundry baskets, oscillating pedestal and exhaust fans, mirrors, metal serving trays, wet-floor sign, bouncy mats and a shower curtain that reveals the hidden toilet on a win.
- **Effects:** particle-driven bowl splashes, floor splatter, yellow growing puddle with timed splashes, bounce sparks, floating `+%` popups, confetti and stars. Screen shake, gentle boss-level sway and wind streaks are layered on top.
- **Audio:** fully synthesized with Web Audio — looping stream/wind/fan beds plus one-shots for UI, bowl drops, floor splats, bounces, flush, victory fanfare, star dings, unlock jingle and failure stings. Mute is persisted.
- **Privacy & compliance:** `www/privacy.html` plus an in-game Privacy & Terms modal, a first-launch Accept banner, `targetSdkVersion 36`, no install-packages permission and no in-app APK updater.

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
| Ads | **None in v1.3.13 (diagnostic):** no ads SDK, no `AndroidAds` bridge registration, no AdMob manifest entries; the JS bridge remains for a later ads build |
| Lifecycle | `onResume` re-hides system bars and resumes WebView timers; `onPause` pauses gameplay/audio via the page; predictive Back handling routes to `UP.game.handleBack()` |
| Build | Gradle 9.8.2, Android Gradle Plugin 9.4.1, JDK 21 (required by Capacitor 9's Android library; AGP 9.4.1 itself runs on JDK 17+), compile/target SDK 37 (platform `android-37.0`), min SDK 26 |
| Output | `UrinightPro-v1.3.13.apk` (signed release build, versionCode 17, versionName 1.3.13, targetSdk 36) |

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
2. Runs `npm ci`, the zero-dependency game logic checks (`npm run check`), the skilled-player oracle over all 40 levels (`node tools/oracle.js`, must win and 3★ every level), and `npm run sync:android`.
3. Materializes the release keystore from repository secrets (or falls back to an auto-generated key with a warning) and runs `./gradlew assembleRelease`.
4. Verifies the signature with `apksigner`, gates on store compliance (targetSdk 36, no `REQUEST_INSTALL_PACKAGES`, no in-app updater), renames the APK to `UrinightPro-v1.3.13.apk`, writes a SHA-256 checksum, uploads it as a workflow artifact and publishes/updates the **`v1.3.13` GitHub Release**.
5. A second `deploy-web` job publishes `www/` to **GitHub Pages** (the live web game) with `actions/upload-pages-artifact` + `actions/deploy-pages`.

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
│   ├── privacy.html          store-ready Privacy Policy / Terms / Disclaimer page
│   ├── monetization-config.js  empty AdSense / AdMob / UPI / Firebase config slots
│   ├── css/styles.css        full responsive styling + animations
│   └── js/
│       ├── config.js         constants, app metadata, shop items, outfits/trails, 10 chapters, 40 levels, endless generator, attract level
│       ├── storage.js        localStorage save wrapper (stage, stars, coins, shop, gifts, profile, privacy, points, outfits/trails, endless best, mute)
│       ├── engine.js         deterministic 60 Hz physics engine (works in browser and Node)
│       ├── audio.js          synthesized Web Audio sound engine
│       ├── art-common.js     themes, math/colour/path helpers, cached procedurally-painted backdrops
│       ├── art-props.js      toilet, platforms, baskets, fans, bouncers, mirrors, curtain, puddle, droplets, preview, particles
│       ├── art-character.js  animated Amit caricature renderer (outfits, expressions, sunglasses, callouts)
│       └── game.js           fixed-step loop, input, HUD, screens, results, coin shop, save/cloud, legal, boost, reels mode, sharing, attract demo, Android back hook
├── android/                  Capacitor 9 native Android project (com.urinightpro.game)
├── assets/                   generated icon / feature graphic / splash preview PNGs
├── capacitor.config.json     Capacitor config (appId, appName, webDir: www)
├── www/monetization-config.js AdSense/AdMob/UPI/Firebase ID slots (safe defaults)
├── www/app-ads.txt           AdMob app verification record
├── www/privacy.html          Full Privacy Policy, Terms & Disclaimer page
├── .github/workflows/build_apk.yml   CI: signed APK build + GitHub Release + GitHub Pages deploy
├── server.js                 zero-dependency static server for www/
├── package.json              npm start / check / sync:android / assets
├── tools/                    developer-only verification scripts (not shipped in the APK or served)
└── README.md
```

Design notes:

- **True edge-to-edge full-screen:** the canvas fills **100vw × 100vh** with no letterboxing or black bars on tall 20:9 / 21:9 phones. The fixed logical **1600×900** gameplay arena scales uniformly and the bathroom wall/floor tiles extend past it to cover the whole screen, while the compact translucent HUD floats inside `env(safe-area-inset-*)` margins (the aim HUD and top-right quick buttons stay clear, with no fire-button or joystick clutter). Canvases are DPR-aware (up to 2.5×) so line art stays crisp.
- Physics runs in fixed `1/60 s` steps with a seeded RNG, decoupled from rendering. The renderer is stateless, so the title-screen demo reuses the exact same art pipeline and engine.
- Rendering is procedural Canvas 2D: the static bathroom backdrop is painted once per theme into an offscreen canvas and cached, while curtains, water, fans, lids, steam, etc. animate on top each frame. HUD DOM writes are cached and only applied when a value actually changes.
- The game itself needs no network: progress is kept in `localStorage`, an offline Sync Code moves it between devices, and network is only used if you later enable Firebase cloud save or ads. There is no custom backend server.

## Developer tools

```bash
npm run check                 # zero-dependency: syntax, level data, engine invariants, storage rules, asset wiring
npm run oracle                # skilled-player bot: verifies every campaign level can be won (and 3★-rated)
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

`tools/smoke.js` exercises title/attract demo, 40-card level select, outfits & trails modal (locked/equip), Clean Reels Mode toggle + `C` hotkey, drag-to-aim, release-to-fire bursts, short preview arc, steering while firing, edge-to-edge canvas scale, paginated level select, consent banner + legal modal, coin HUD + Pro Shop purchases (laser, tank, skins, VIP), profile + sync-code export/restore, boost countdown/claim, keyboard controls, pause/resume, win/lose overlays, level 40 finale, star persistence, unlock notices, endless round/final flows, share-to-clipboard, native AdMob banner/rewarded stubs, head-sprite fallback and mute — 282 assertions. `tools/oracle.js` confirms all 40 levels are completable under engine physics and earn 3★ with individually tuned spill thresholds.

## Browser support

Modern evergreen browsers with Canvas 2D, Pointer Events, CSS custom properties and `ResizeObserver` (Chrome/Edge 79+, Firefox 72+, Safari 13.1+, iOS Safari 13.4+, Android Chrome). The Android app uses the system WebView (Chromium) on Android 8.0+. Audio starts on the first tap/click/key press, per mobile browser autoplay rules. Clipboard sharing uses `navigator.clipboard` with a legacy `execCommand('copy')` fallback and a toast message if the browser blocks both.
