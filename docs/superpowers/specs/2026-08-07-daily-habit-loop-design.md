# Daily Habit Loop — Design Spec

**Date:** 2026-08-07
**Status:** Approved direction from brainstorm; phased implementation
**Goal:** Bring users back to Husna every day through a Name of the Day, a daily
notification, a streak, and (later) a home screen widget.

## Decisions made during brainstorm

- **Priority:** daily habit over growth/content/polish for this round.
- **Scope:** full loop designed now, implemented in phases. Phase 1 ships first.
- **Selection:** global date cycle. Everyone worldwide sees the same name on the
  same day. No backend, no stored state, survives reinstalls, identical web/mobile.
- **Streak rule:** viewing today's name detail keeps the streak alive. Not app
  opens, not quizzes.
- **Placement:** featured card pinned above the 99-name list in the Learn tab.

## 1. Name of the Day selection

Pure function, no state:

```
dayIndex = floor((localMidnight(today) - epoch 2026-01-01) / 86400000) % 99
nameId   = dayIndex + 1
```

- Lives in `husna-mobile/utils/nameOfTheDay.js`. Shared by the card, the
  notification content, and the future widget.
- Uses the device's local date, so the name flips at local midnight.
- Also exports `cycleDay` (1-99) for the "day N of 99" marker.

## 2. Phase 1: Name of the Day card + streak

**Card (`components/NameOfTheDayCard.js`):**
- Rendered as `ListHeaderComponent` of the Learn tab FlatList.
- Shows: today's Arabic name, transliteration, localized meaning (reuses
  `data/translations/*.json`), streak flame with count, "day N of 99".
- Tap opens the existing `NameDetailModal` for that name. Opening it from the
  card marks today as done for the streak.

**Streak (`utils/streak.js`):**
- Storage keys `@streak_count` and `@streak_last_day` (AsyncStorage on mobile,
  localStorage on web). Dates stored as local `YYYY-MM-DD` strings.
- Transition on marking today done:
  - last day == today: no-op
  - last day == yesterday: count + 1
  - anything else (including first ever): count = 1
- Display only. No loss messaging, no guilt copy; a missed day just resets the
  flame quietly.

**Web parity:** card and streak fully mirrored in the `.web.js` counterparts in
the same commit, per the repo parity rule.

**Testing:** `nameOfTheDay` and the streak transition are pure functions; unit
test date boundaries (midnight flip, 99-day wraparound, missed day, same-day
double view). UI verified manually on Metro.

## 3. Phase 2: daily notification (mobile only)

- `expo-notifications`, local repeating daily notification, default 09:00.
- Localized title/body via i18n, e.g. "Today's Name: Ar-Rahman".
- Permission asked in context: after the user first views the card, offer
  "Get a daily reminder?" — no on-launch permission grab.
- Tapping the notification opens the app on Learn with today's detail modal
  auto-opened.
- Web gets no notification (browser push would need backend infrastructure;
  implementation limitation, not a feature difference).
- iOS and Android both supported; ship after the iOS pipeline exists so both
  platforms are tested together.

## 4. Phase 3: Android home screen widget (deferred)

Widget showing today's name. Requires a dev build and a config plugin
(`react-native-android-widget`), leaving the pure managed workflow. Gets its own
brainstorm and spec once phases 1-2 are live and stable. Reuses
`utils/nameOfTheDay.js` for selection.

## Out of scope

- Per-name progress tracking / progress-driven selection
- Streak leaderboards or any server-side streak state
- Push notification infrastructure
