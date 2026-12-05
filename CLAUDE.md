# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Husna** is an app for learning and memorizing the 99 Names of Allah (Asma ul-Husna). It consists of two sub-projects:

- `husna-mobile/` — Expo/React Native app (primary product, Android + Web)
- `husna-api/` — Node.js/Express REST API with SQLite (leaderboard backend)

## Commands

### Mobile App (`husna-mobile/`)
```bash
cd husna-mobile
npx expo start            # Dev server (scan QR with Expo Go)
npx expo start --web      # Web browser dev mode
npx expo run:android      # Run on Android device/emulator
npx expo export -p web    # Build web export
eas build --profile preview    # EAS APK build (internal testing)
eas build --profile production # EAS production build
```

### API Server (`husna-api/`)
```bash
cd husna-api
node server.js            # Start on port 3005 (or $PORT)
```
The SQLite database is auto-created at `husna-api/data/husna.db` on first start.

## Architecture

### Mobile App

**Entry point:** `index.js` → `App.js` → `HusnaApp` component

**Navigation:** State-based (no React Navigation). `App.js` holds `currentView` state (`'learn'`, `'memorize'`, `'oath'`, `'hall'`, `'dedication'`). Views are shown/hidden via `display: 'flex'/'none'` on wrapper Views rather than conditional rendering — this preserves component state across tab switches, which is critical for `MemorizeMode`.

**Global audio player:** Managed entirely in `App.js` using `expo-audio`. State (`isPlayingNasheed`, `currentAudioSource`, `loopA/loopB`) lives at the app level and is passed down to `AudioPlayer` as props. The audio player persists across all tabs.

**Components:**
- `LearnMode` — Scrollable FlatList of all 99 names with Arabic text, transliteration, localized meanings, and TTS playback via `expo-speech`
- `MemorizeMode` — Game mode: 3-column grid of flip tiles, text input that matches against names, timer, hint system
- `HallOfFame` — Dual-mode: `'oath'` (submit completion) and `'leaderboard'` (country/fastest tabs)
- `AudioPlayer` — Persistent bottom player with seek slider and A/B loop points
- `HelpModal` — Onboarding modal shown on first launch (persisted via `@has_onboarded` in AsyncStorage)

**Data:**
- `data/names.json` — Array of 99 names, each with `id`, `arabic`, `transliteration`
- `data/translations/*.json` — Per-language meaning strings, keyed by name `id` (9 languages)
- UI translations are inline in `i18n.js` (not in the `data/translations/` files)

**i18n:** `i18next` + `react-i18next`. Language selection persisted to AsyncStorage (`@app_language`). Custom `languageDetector` reads the persisted value on startup.

**User identity:** A random UUID is generated on first launch and stored at `user_uuid` in AsyncStorage. Name is cached at `user_name`.

**API communication (`HallOfFame.js`):**
- All leaderboard calls go to `https://husna.alibazlamit.com`
- POST submissions are signed with HMAC-SHA256 using `crypto-js`. The `API_SECRET` (`husna-secret-key-2026`) is intentionally identical on both client and server — it's lightweight anti-abuse, not authentication.
- Signature payload format: `${timestamp}${name}${country}${timeTaken}`

### Backend API

**Endpoints:**
- `GET /api/leaderboard?type=country|names` — Top entries grouped by country or top 20 fastest
- `GET /api/leaderboard/rank/:uuid` — User's personal rank and data
- `POST /api/leaderboard` — Submit oath completion (rate limited to 5/hour per IP, HMAC verified, 5-minute replay protection)

**Database:** SQLite via `sqlite3`. Schema: `leaderboard(id, name, country, swore_oath, user_uuid, time_taken, completed_at)`. `database.js` creates the table and indexes on startup.

## Key Implementation Details

**Name matching in MemorizeMode:** Arabic diacritics are stripped and Alif variants normalized before comparison. English transliteration strips Al-/Ar-/As-/Ad-/An-/Az-/At-/Ash- prefixes to handle variations (e.g., "Rahman" matches "Ar-Rahman"). The `lastMatchRef` prevents an autocomplete race condition where the OS fires a second `onChangeText` with stale text after a match clears the input.

**Hint system affects eligibility:** Completing with zero hints allows proceeding to the oath and Hall of Fame. Any hint usage locks that session out of the oath flow.

**Android edge-to-edge:** On Android, `NavigationBar.setPositionAsync('absolute')` and transparent background are set in `App.js` `useEffect` to achieve true edge-to-edge. The bottom nav bar uses `Math.max(insets.bottom, 30)` for safe area padding.

**Web variant:** `App.web.js` and `HallOfFame.web.js` exist as web-specific overrides (Metro resolves `.web.js` over `.js` on web platform).

**Web parity rule:** The web app must always mirror the mobile app in features and UI. Whenever a component or feature is added/changed in the mobile `.js` file, the corresponding `.web.js` file must be updated in the same commit. Key differences between web and mobile versions are implementation-only (e.g. `react-select` instead of `react-native-country-picker-modal`, `localStorage` instead of `AsyncStorage`) — never feature differences. If you touch `HallOfFame.js`, you must also update `HallOfFame.web.js`.

## Religious Content Rule (non-negotiable)

This app teaches religion. A wrong or invented sentence is worse than a missing one.

- **Allowed sources only:** the Quran (verbatim Arabic plus a named published translation), hadith with collection, number and grading (sahih or hasan only), and Hisn al-Muslim for adhkar.
- **Never write religious text from memory.** Arabic text, translations, hadith wording, hadith numbers, gradings and ayah references must be copied from a fetched primary source in the same session, with the URL or edition recorded. If the source cannot be fetched, leave the field empty and say so.
- **Never generate** virtues, benefits, rewards, repetition counts, reflections, explanations or tafsir. Counts appear only where the cited hadith itself states them.
- **Every displayed religious string carries a source record:** source, reference, grading, where it was copied from, and `verified_by`. Anything with an empty `verified_by` must not ship.
- **Translations are copied, not produced.** Do not translate Quran, hadith or adhkar yourself, and do not paraphrase them.
- **A human verifies before release.** Passing tests is not verification. List every new or changed religious string for Ali to check against the source.
- **When in doubt, leave it out** and flag it. Never fill a gap to make a screen look complete.

## Versions and Deployment

- Current version: `1.0.20` (in `package.json` and `i18n.js` dedication strings)
- EAS project configured in `eas.json` with `development`, `preview` (APK), and `production` profiles
- API deployed at `husna.alibazlamit.com` behind a reverse proxy (Express trust proxy enabled)

## Update: December 2026 autonomous run

The sections above describe the app before this run. What changed:

- **Navigation** is now five tabs held in `currentView`: `today`, `adhkar`, `names`, `practice`, `community` (plus `oath`). `TodayScreen`, `PracticeScreen` and `CommunityScreen` are the new containers. `MemorizeMode` and `QuizMode` live inside `PracticeScreen`; `HallOfFame`, `FamilyGroupCard` and `Dedication` live inside `CommunityScreen`.
- **Religious content** is governed by `data/ledger.json`, `data/sources.json` and `utils/contentGate.js`. Read the Religious Content Rule before touching any of it. `npm run check:sources` must pass; `npm run verify:list` regenerates `docs/VERIFY.md`.
- **Unverified content is hidden in release builds.** `EXPO_PUBLIC_SHOW_UNVERIFIED` is inlined at build time and Metro caches it, so always pass `--clear` when changing it. `npm run build:web` does this and refuses to run with the flag set to 1.
- **The original content is not gated.** Ali decided on 2026-12-05 that the 99 names, their meanings and the dedication dua stay visible; verification applies to hadith, adhkar and Quran text. Their origin is on record in `data/legacyRecords.json`. Never add an allowance for a weak hadith.
- **Exact-match check:** `npm run check:exact` compares every adhkar and Quran string with the downloaded source in `sources/raw/` and each source file with its hash in `sources/raw-hashes.json`. Ali is not a scholar and delegated sign-off on 2026-12-05: the assistant may sign with `node scripts/sign-off.js adhkar|ayat "..."` only after `check:exact` passes and it has reviewed the script-made links, and the signature must say it was an exact-match check and not a scholar review. New sources or new kinds of content still need Ali's go-ahead first.
- **Generated data:** `data/adhkar.json` (`scripts/build-adhkar.js`) and `data/ayat.json` (`scripts/build-ayat.js`). Do not edit them by hand, except to fill `verified_by`.
- **New UI strings** live in `i18nExtra.js`, `i18nReview.js`, `i18nAyah.js`, `i18nSocial.js`, `i18nNav.js` and are merged into `i18n.js` at startup.
- **API:** `husna-api/groups.js` adds family groups. Tests: `cd husna-api && npm test` (uses a temp database through `HUSNA_DB_PATH`).
- **Run log:** `docs/decisions.md`, `docs/progress.md`, `docs/superpowers/specs/2026-12-05-p*.md`.

## Update: release 1.2.0 (2026-12-05)

- **Adhkar translations** come from three places, each checked by `npm run check:exact`: published IslamHouse books (`sources/hisn-translations/*.json`, book text in the ignored `sources/raw/hisn-translations/`), Tanzil for the three Quran passages, and Google Translate output (`sources/machine/*.json`, fetched by `scripts/fetch-machine-translations.js`). Machine passages show a "Machine translation" note. A machine passage found wrong is listed in `sources/machine/review.json` and the app shows the English; never correct one by hand.
- **Five adhkar (14, 75, 81, 82, 89) are left out as weak** (`sources/hisn-gradings.json`), by Ali's decision.
- **Reminders:** `utils/notifLogic.js` (pure, tested), `utils/notifications.js` (+ `.web.js` stub), `components/NotificationSettings.js`, labels in `i18nNotif.js`. All local, no push; `remove-push-entitlement-plugin.js` must stay before `expo-notifications` in `app.json` or the iOS build fails.
- **Release path:** push to `main` runs the Play internal build (workflow needs Node 22). iOS: `eas build -p ios --profile production --non-interactive --auto-submit`. Web deploys from `main` through Vercel. The API deploy workflow needs the `API_SSH_*` secrets, which are not set.
