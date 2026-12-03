# Lila — Your Little Learning Buddy (prototype v0.1)

Dependency-free PWA (plain ES modules, no build step). Data is stored in `localStorage` on the device.

## Run
Serve this folder over HTTP (modules do not load from `file://`), then open it on a phone-sized screen:

    python3 -m http.server 8080      # or: npx serve .

## Wrap as an Android app (not done in this sandbox)
    npm i @capacitor/core @capacitor/cli @capacitor/android
    npx cap init Lila com.example.lila --web-dir .
    npx cap add android && npx cap sync && npx cap open android

## Replace placeholder art
Characters are drawn as SVG placeholders (`js/art.js`). Drop real PNGs in `assets/characters/` and they are used automatically:
`lila.png`, `kito.png`, `mina.png`, `zuri.png`, `bunny.png`, and optionally poses such as `lila_wave.png` (splash and welcome use `lila_wave`).

## Add content
Edit `js/content.js`. A new topic is one `T(...)` record (set `premium` true for Lila Plus). Stories, songs and badges are plain arrays.

## Status
Working: onboarding with validation and consent, multiple child profiles, Home, Learn (18 topics, ABC with tracing, counting 1–20, listen-and-choose quizzes), Play (Memory, Quiz, Sort, Odd One, Colour Splash), Library (stories, audiobooks, songs, favourites), stars and badges, parent gate, reports, screen-time limit, content controls, settings, offline app shell.

Placeholders (not built): Puzzle Time, video playback, music tracks and sound effects, reminders, per-item downloads, languages other than English, **real payments** (Lila Plus is a demo switch; use Google Play Billing for release), final character art.

## Test
    node tests/smoke.mjs     # renders every route headlessly and checks reward logic
