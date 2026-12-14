# Lila — Your Little Learning Buddy (prototype v0.1)

Dependency-free PWA (plain ES modules, no build step) for children, with a parent area. Data is stored in `localStorage` on the device. It can be packaged as an Android app with Capacitor (see below).

## Run
Serve this folder over HTTP (modules do not load from `file://`), then open it on a phone-sized screen. The Nunito font is bundled only in the Android build, so the web version falls back to system fonts:

    python3 -m http.server 8080      # or: npx serve .

## Android app
The Android build runs in GitHub Actions (`.github/workflows/android.yml`) on every push and on manual runs (**Actions > Build Android APK > Run workflow**). It:

1. installs Capacitor, the Nunito font and the `@capacitor-community/text-to-speech` plugin,
2. copies the web files into `www/` (`npm run build:web`),
3. adds the Android project, generates the icon and splash from `resources/`, and syncs,
4. builds a debug APK (`./gradlew assembleDebug`),
5. uploads it as the `lila-debug-apk` artifact and commits it to `apk/lila-debug.apk`.

To install without building, download `apk/lila-debug.apk` and open it on an Android phone (allow installs from unknown sources). It is a debug-signed build for testing, not a Play Store release. Narration uses the native text-to-speech plugin in the app and the browser's speech synthesis on the web.

The `android/` and `www/` folders are generated and git-ignored. The app id in `capacitor.config.json` is the placeholder `com.example.lila` and must be changed before any store release.

## Replace placeholder art
Characters are drawn as SVG placeholders (`js/art.js`). Drop real PNGs in `assets/characters/` and they are used automatically:
`lila.png`, `kito.png`, `mina.png`, `zuri.png`, `bunny.png`, and optionally poses such as `lila_wave.png` (splash and welcome use `lila_wave`).

## Add content
Edit `js/content.js`. A new topic is one `T(...)` record (set `premium` true for Lila Plus). Stories, songs and badges are plain arrays.

## Status
Working: onboarding with validation and consent, multiple child profiles, Home, Learn (18 topics, ABC with tracing, counting 1–20, listen-and-choose quizzes), Play (Memory, Quiz, Sort, Odd One, Colour Splash), Library (stories, audiobooks, songs, favourites), stars and badges, parent gate, reports, screen-time limit, content controls, settings, offline app shell.

Placeholders (not built): Puzzle Time, video playback, music tracks (short synthesized sound effects are included), reminders, per-item downloads, languages other than English, **real payments** (Lila Plus is a demo switch; use Google Play Billing for release), final character art.

## Test
    npm test                 # runs node tests/smoke.mjs: renders every route headlessly and checks reward logic
