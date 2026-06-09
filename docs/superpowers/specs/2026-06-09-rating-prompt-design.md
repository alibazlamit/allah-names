# Rating Prompt Feature — Design

**Date:** 2026-06-09
**Branch:** `feature/rating-prompt` (off `main` after PR #2 merge)
**Goal:** Ask users to leave a store review with a warm, localized message so more people discover the app and learn the 99 Names of Allah.

## Background

A minimal rating prompt already exists (`husna-mobile/utils/ratingPrompt.js`): it silently fires the native in-app review dialog once ever (`@rating_asked` flag), triggered from oath submission (`HallOfFame.js` / `HallOfFame.web.js`) and quiz results with ≥2 stars (`QuizMode.js`). Weaknesses: no messaging, never re-asks, and the native dialog is heavily rate-limited by Google so it often silently shows nothing while still burning the once-ever flag.

## Design

### 1. New component: `husna-mobile/components/RatingModal.js`

A React Native `Modal` styled like the rest of the app (dark `#121212` background, gold `#d4af37` accents, ۞ ornament — follow `HelpModal.js` / `Dedication.js` styling). Content (all via i18n):

- Title: "Enjoying Husna?" style headline
- Message: review helps more people discover and learn the 99 Names — share the reward of spreading good
- Buttons:
  - **⭐ Rate Husna** (primary, gold): calls `rateApp()` (below), then records `status: 'rated'` — never shown again
  - **Maybe later** (secondary): records `lastAsked`, re-eligible after 7-day cooldown, max 5 lifetime asks
  - **No thanks** (tertiary/text): records `status: 'declined'` — never shown again

Rendered at root level in **both** `App.js` and `App.web.js` (web parity rule). Props: `visible`, `onRate`, `onLater`, `onNever`.

### 2. Rewritten `husna-mobile/utils/ratingPrompt.js`

Keeps the `maybeAskForRating()` export so the three existing call sites are unchanged. New internals:

- **State:** AsyncStorage key `@rating_state` (JSON): `{ status: 'pending'|'rated'|'declined', lastAsked: epochMs|null, askCount: number }`. The legacy `@rating_asked` key is ignored (existing users deliberately get one friendly ask).
- **Eligibility:** status is `pending`, AND (`lastAsked` is null OR older than 7 days), AND `askCount < 5`.
- **Handler registry:** `setRatingPromptHandler(fn)` — `App.js`/`App.web.js` register a function that shows the modal. `maybeAskForRating()` checks eligibility and, if eligible, increments `askCount`, sets `lastAsked`, and invokes the handler.
- **`rateApp()`:** if `StoreReview.isAvailableAsync()` and `hasAction()` → `StoreReview.requestReview()`; otherwise open the Play Store listing via `Linking.openURL` (`market://details?id=com.alibazlamit.husnamobile`, falling back to `https://play.google.com/store/apps/details?id=com.alibazlamit.husnamobile`). On web this always opens the Play Store URL in a new tab.
- **Recording helpers:** `markRated()`, `markLater()`, `markDeclined()` update `@rating_state`.
- All async/storage/store calls wrapped in try/catch — silent no-op on failure (matches existing behavior).

### 3. Trigger points (unchanged)

- After successful oath submission (`HallOfFame.js`, `HallOfFame.web.js`)
- After quiz result with ≥2 stars (`QuizMode.js`)

### 4. Permanent "⭐ Rate Husna" button in `Dedication.js`

Gold-outlined `TouchableOpacity` above the footer text that calls `rateApp()` directly (user-initiated — no eligibility check, no modal). `Dedication.js` is shared between mobile and web, so parity is automatic.

### 5. i18n

New `rating` namespace in `husna-mobile/i18n.js`, translated for all 9 languages (en, ar, bs, tr, ur, id, bn, fa, fr):

- `rating.title`
- `rating.message`
- `rating.rateNow` (also used by the Dedication button)
- `rating.later`
- `rating.never`

### 6. Release prep (1.0.20)

- `husna-mobile/package.json`: `1.0.19` → `1.0.20`
- `husna-mobile/app.json`: `version` → `1.0.20`, `versionCode` 47 → 48
- `husna-mobile/i18n.js`: all 9 `dedication.version` strings → `v1.0.20`
- `CLAUDE.md` current-version note → `1.0.20`
- Commit locally only. User tests on Metro, then user triggers push / `eas build --profile production`.

## Testing

Manual on Metro (per project workflow — no test framework in the mobile app):

1. Fresh state (clear `@rating_state`): finish a quiz with ≥2 stars → modal appears with localized text.
2. "Maybe later" → modal doesn't reappear on next trigger (cooldown).
3. "No thanks" → never reappears.
4. "Rate Husna" on web → opens Play Store listing in new tab; on Android (Expo Go) → falls back to Play Store URL since in-app review isn't available in Expo Go.
5. Dedication tab → Rate button visible and opens the listing.
6. RTL languages (ar, ur, fa) render correctly in the modal.

## Out of scope

- iOS App Store link (app currently ships Android + web only)
- Session-count or time-based triggers beyond the existing two
- Server-side tracking of review prompts
