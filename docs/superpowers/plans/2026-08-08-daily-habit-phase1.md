# Daily Habit Loop Phase 1 (Name of the Day + Streak) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A featured "Name of the Day" card above the Learn list that everyone sees for the same name worldwide, with a local streak counter that increments when the user opens that day's name detail.

**Architecture:** Two pure utility modules (`nameOfTheDay`, `streakLogic`) hold all date math and are unit-tested with Node's built-in test runner. A thin AsyncStorage wrapper (`streak.js`) persists the streak (AsyncStorage is localStorage-backed on web, so one implementation serves both platforms). A new `NameOfTheDayCard` component renders as the `ListHeaderComponent` of the existing Learn FlatList and opens the existing `NameDetailModal` on tap.

**Tech Stack:** React Native (Expo SDK 54), i18next, @react-native-async-storage/async-storage, Node built-in test runner (`node --test`, zero new dependencies).

## Global Constraints

- Work on branch `feature/daily-habit-loop`. Commit locally after every task. **Never `git push`** (repo rule: user tests on Metro before any push).
- Zero code comments unless explaining a non-obvious why (repo style rule).
- Web parity rule: `LearnMode.js` has no `.web.js` counterpart, it is shared by web and mobile, so changes automatically apply to both. Do NOT create a `.web.js` variant. `HallOfFame` is untouched by this plan.
- Storage keys exactly: `@streak_count`, `@streak_last_day`. Dates stored as local `YYYY-MM-DD` strings.
- Epoch for the global date cycle: **local midnight of 2026-01-01**. Everyone worldwide sees the same name on the same local date.
- Supported UI languages (i18n.js blocks, in this order): `en, ar, bs, tr, ur, id, bn, fa, fr`.
- Gold accent color used across the app: `#d4af37`.

---

### Task 1: Test infrastructure + `nameOfTheDay` utility

**Files:**
- Create: `husna-mobile/utils/nameOfTheDay.js`
- Create: `husna-mobile/tests/nameOfTheDay.test.js`
- Modify: `husna-mobile/package.json` (add `test` script to `scripts`)

**Interfaces:**
- Consumes: nothing (pure module, no imports).
- Produces: `getNameOfTheDay(date = new Date())` returning `{ nameId, cycleDay }`. `nameId` is 1-99 (matches `id` in `data/names.json`), `cycleDay` is 1-99 (position in the current 99-day cycle, equal to `nameId`). Later tasks import it as `import { getNameOfTheDay } from '../utils/nameOfTheDay'`.

- [ ] **Step 1: Add the test script**

In `husna-mobile/package.json`, add to `"scripts"`:

```json
"test": "node --test tests/"
```

- [ ] **Step 2: Write the failing tests**

Create `husna-mobile/tests/nameOfTheDay.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert');
const { getNameOfTheDay } = require('../utils/nameOfTheDay');

test('epoch day is name 1', () => {
  const r = getNameOfTheDay(new Date(2026, 0, 1, 12, 0));
  assert.deepStrictEqual(r, { nameId: 1, cycleDay: 1 });
});

test('second day is name 2', () => {
  const r = getNameOfTheDay(new Date(2026, 0, 2, 0, 0, 1));
  assert.deepStrictEqual(r, { nameId: 2, cycleDay: 2 });
});

test('same name all day until local midnight', () => {
  const morning = getNameOfTheDay(new Date(2026, 2, 5, 0, 0));
  const night = getNameOfTheDay(new Date(2026, 2, 5, 23, 59, 59));
  assert.deepStrictEqual(morning, night);
});

test('day 99 is name 99 and day 100 wraps to name 1', () => {
  const d99 = getNameOfTheDay(new Date(2026, 3, 9, 12, 0));
  const d100 = getNameOfTheDay(new Date(2026, 3, 10, 12, 0));
  assert.strictEqual(d99.nameId, 99);
  assert.strictEqual(d100.nameId, 1);
});

test('dates before the epoch still return a valid 1-99 id', () => {
  const r = getNameOfTheDay(new Date(2025, 11, 30, 12, 0));
  assert.ok(r.nameId >= 1 && r.nameId <= 99);
  assert.strictEqual(r.nameId, r.cycleDay);
});
```

(2026-01-01 + 98 days = 2026-04-09, hence the April dates for the wraparound test.)

- [ ] **Step 3: Run tests to verify they fail**

Run (from `husna-mobile/`): `npm test`
Expected: FAIL with `Cannot find module '../utils/nameOfTheDay'`

- [ ] **Step 4: Implement `nameOfTheDay.js`**

Create `husna-mobile/utils/nameOfTheDay.js`:

```js
const EPOCH = { year: 2026, month: 0, day: 1 };
const DAY_MS = 86400000;

function localMidnight(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function getNameOfTheDay(date = new Date()) {
  const epochMidnight = new Date(EPOCH.year, EPOCH.month, EPOCH.day).getTime();
  const days = Math.round((localMidnight(date) - epochMidnight) / DAY_MS);
  const dayIndex = ((days % 99) + 99) % 99;
  return { nameId: dayIndex + 1, cycleDay: dayIndex + 1 };
}
```

`Math.round` (not floor) absorbs the one-hour offset a DST transition introduces between two local midnights. The double-modulo keeps pre-epoch dates positive.

Note: `node --test` runs this file as CommonJS, but the file uses `export`. Make it dual-loadable the same way the rest of the repo can consume it: use this exact pattern instead if `npm test` fails to parse `export`:

```js
function getNameOfTheDay(date = new Date()) { /* body as above */ }
module.exports = { getNameOfTheDay };
```

Metro resolves `module.exports` fine with `import { getNameOfTheDay } from ...`, so prefer the CommonJS form for compatibility with the test runner.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test`
Expected: 5 passing tests.

- [ ] **Step 6: Commit**

```bash
git add husna-mobile/utils/nameOfTheDay.js husna-mobile/tests/nameOfTheDay.test.js husna-mobile/package.json
git commit -m "feat: name-of-the-day selection util with node:test infra"
```

---

### Task 2: Pure streak transition logic

**Files:**
- Create: `husna-mobile/utils/streakLogic.js`
- Create: `husna-mobile/tests/streakLogic.test.js`

**Interfaces:**
- Consumes: nothing (pure module).
- Produces (CommonJS exports, same dual-load reasoning as Task 1):
  - `localDayString(date)` → `'YYYY-MM-DD'` in local time, zero-padded.
  - `computeNext(count, lastDay, todayStr)` → `{ count, lastDay }`. `count` is a number, `lastDay`/`todayStr` are `'YYYY-MM-DD'` strings; `lastDay` may be `null` (never marked).

- [ ] **Step 1: Write the failing tests**

Create `husna-mobile/tests/streakLogic.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert');
const { localDayString, computeNext } = require('../utils/streakLogic');

test('localDayString zero-pads', () => {
  assert.strictEqual(localDayString(new Date(2026, 0, 5)), '2026-01-05');
  assert.strictEqual(localDayString(new Date(2026, 10, 23)), '2026-11-23');
});

test('first ever view starts streak at 1', () => {
  assert.deepStrictEqual(computeNext(0, null, '2026-08-08'),
    { count: 1, lastDay: '2026-08-08' });
});

test('viewing again same day is a no-op', () => {
  assert.deepStrictEqual(computeNext(5, '2026-08-08', '2026-08-08'),
    { count: 5, lastDay: '2026-08-08' });
});

test('yesterday-to-today increments', () => {
  assert.deepStrictEqual(computeNext(5, '2026-08-07', '2026-08-08'),
    { count: 6, lastDay: '2026-08-08' });
});

test('increment works across a month boundary', () => {
  assert.deepStrictEqual(computeNext(2, '2026-07-31', '2026-08-01'),
    { count: 3, lastDay: '2026-08-01' });
});

test('a missed day resets to 1', () => {
  assert.deepStrictEqual(computeNext(9, '2026-08-05', '2026-08-08'),
    { count: 1, lastDay: '2026-08-08' });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: `streakLogic` tests FAIL with `Cannot find module '../utils/streakLogic'` (Task 1 tests still pass).

- [ ] **Step 3: Implement `streakLogic.js`**

Create `husna-mobile/utils/streakLogic.js`:

```js
function localDayString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function yesterdayOf(dayStr) {
  const [y, m, d] = dayStr.split('-').map(Number);
  return localDayString(new Date(y, m - 1, d - 1));
}

function computeNext(count, lastDay, todayStr) {
  if (lastDay === todayStr) return { count, lastDay };
  if (lastDay === yesterdayOf(todayStr)) return { count: count + 1, lastDay: todayStr };
  return { count: 1, lastDay: todayStr };
}

module.exports = { localDayString, computeNext };
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: all 11 tests passing.

- [ ] **Step 5: Commit**

```bash
git add husna-mobile/utils/streakLogic.js husna-mobile/tests/streakLogic.test.js
git commit -m "feat: pure streak transition logic"
```

---

### Task 3: Streak storage wrapper

**Files:**
- Create: `husna-mobile/utils/streak.js`

**Interfaces:**
- Consumes: `computeNext`, `localDayString` from `utils/streakLogic.js`; `AsyncStorage` (localStorage-backed on web, no platform fork needed — this is how the repo already persists `@app_language` and `@rating_state`).
- Produces:
  - `getStreak()` → `Promise<{ count: number, lastDay: string|null }>`
  - `markTodayDone(date = new Date())` → `Promise<number>` (the new count)

No unit test: the module is a thin I/O wrapper around already-tested logic; RN's AsyncStorage cannot load under `node --test`. It is exercised manually in Task 5's verification.

- [ ] **Step 1: Implement `streak.js`**

Create `husna-mobile/utils/streak.js` (mirror the defensive try/catch style of `utils/ratingPrompt.js`):

```js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { computeNext, localDayString } from './streakLogic';

const COUNT_KEY = '@streak_count';
const LAST_DAY_KEY = '@streak_last_day';

export async function getStreak() {
  try {
    const [count, lastDay] = await Promise.all([
      AsyncStorage.getItem(COUNT_KEY),
      AsyncStorage.getItem(LAST_DAY_KEY),
    ]);
    return { count: parseInt(count, 10) || 0, lastDay: lastDay || null };
  } catch (_) {
    return { count: 0, lastDay: null };
  }
}

export async function markTodayDone(date = new Date()) {
  const prev = await getStreak();
  const next = computeNext(prev.count, prev.lastDay, localDayString(date));
  try {
    await AsyncStorage.multiSet([
      [COUNT_KEY, String(next.count)],
      [LAST_DAY_KEY, next.lastDay],
    ]);
  } catch (_) {}
  return next.count;
}
```

- [ ] **Step 2: Run the test suite to confirm nothing broke**

Run: `npm test`
Expected: still 11 passing (this file is not imported by any test).

- [ ] **Step 3: Commit**

```bash
git add husna-mobile/utils/streak.js
git commit -m "feat: streak persistence over AsyncStorage"
```

---

### Task 4: i18n strings for the card

**Files:**
- Modify: `husna-mobile/i18n.js` (each of the 9 language blocks)

**Interfaces:**
- Produces: two new keys inside every language's existing `learn: { ... }` object, consumed by Task 5 via `t('learn.nameOfDay')` and `t('learn.dayOfCycle', { n })`:
  - `nameOfDay` — card title
  - `dayOfCycle` — "Day {{n}} of 99" marker (i18next `{{n}}` interpolation)

- [ ] **Step 1: Add the keys to each language block**

In `husna-mobile/i18n.js`, inside each language's `learn: {` object, add these two lines (exact strings per language):

```js
// en
nameOfDay: 'Name of the Day',
dayOfCycle: 'Day {{n}} of 99',
// ar
nameOfDay: 'اسم اليوم',
dayOfCycle: 'اليوم {{n}} من 99',
// bs
nameOfDay: 'Ime dana',
dayOfCycle: 'Dan {{n}} od 99',
// tr
nameOfDay: 'Günün İsmi',
dayOfCycle: 'Gün {{n}} / 99',
// ur
nameOfDay: 'آج کا نام',
dayOfCycle: 'دن {{n}} از 99',
// id
nameOfDay: 'Nama Hari Ini',
dayOfCycle: 'Hari {{n}} dari 99',
// bn
nameOfDay: 'আজকের নাম',
dayOfCycle: 'দিন {{n}} / 99',
// fa
nameOfDay: 'نام امروز',
dayOfCycle: 'روز {{n}} از 99',
// fr
nameOfDay: 'Nom du jour',
dayOfCycle: 'Jour {{n}} sur 99',
```

Find each block by searching for `learn: {` occurrences in order; the language is identifiable from the surrounding block (`en` first, then `ar`, `bs`, `tr`, `ur`, `id`, `bn`, `fa`, `fr`).

- [ ] **Step 2: Sanity-check the file parses**

Run (from `husna-mobile/`): `node -e "require('@babel/core')" 2>$null; npx babel i18n.js --presets babel-preset-expo -o NUL`

If that babel invocation is awkward on the machine, an acceptable alternative: start Metro (`npx expo start`) and confirm no red-screen syntax error, as part of Task 5 verification. In that case skip straight to commit.

- [ ] **Step 3: Commit**

```bash
git add husna-mobile/i18n.js
git commit -m "feat: name-of-the-day strings in 9 languages"
```

---

### Task 5: NameOfTheDayCard component + Learn tab integration

**Files:**
- Create: `husna-mobile/components/NameOfTheDayCard.js`
- Modify: `husna-mobile/components/LearnMode.js` (import card, render as `ListHeaderComponent`, wire tap to the existing detail modal)

**Interfaces:**
- Consumes:
  - `getNameOfTheDay` from `utils/nameOfTheDay` (Task 1)
  - `getStreak`, `markTodayDone` from `utils/streak` (Task 3)
  - `t('learn.nameOfDay')`, `t('learn.dayOfCycle', { n })` (Task 4)
  - `names.json` entry shape: `{ id, arabic, transliteration }`
  - `LearnMode`'s existing `translations` map for the localized meaning and `setSelectedName(item)` for opening `NameDetailModal`
- Produces: `<NameOfTheDayCard onOpenName={fn} />` where `onOpenName` receives the full name object from `names.json`.

- [ ] **Step 1: Create the card component**

Create `husna-mobile/components/NameOfTheDayCard.js`:

```js
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import namesData from '../data/names.json';
import { getNameOfTheDay } from '../utils/nameOfTheDay';
import { getStreak, markTodayDone } from '../utils/streak';

const translations = {
    en: require('../data/translations/en.json'),
    ar: require('../data/translations/ar.json'),
    bs: require('../data/translations/bs.json'),
    tr: require('../data/translations/tr.json'),
    ur: require('../data/translations/ur.json'),
    id: require('../data/translations/id.json'),
    bn: require('../data/translations/bn.json'),
    fa: require('../data/translations/fa.json'),
    fr: require('../data/translations/fr.json'),
};

const NameOfTheDayCard = ({ onOpenName }) => {
    const { t, i18n } = useTranslation();
    const [streakCount, setStreakCount] = useState(0);

    useEffect(() => {
        getStreak().then(s => setStreakCount(s.count));
    }, []);

    const { nameId, cycleDay } = getNameOfTheDay();
    const name = namesData.find(n => n.id === nameId);
    if (!name) return null;

    const lang = i18n.language;
    const meaning = translations[lang]?.[name.id] || translations['en']?.[name.id] || '';

    const handlePress = useCallback(async () => {
        const newCount = await markTodayDone();
        setStreakCount(newCount);
        onOpenName(name);
    }, [name, onOpenName]);

    return (
        <TouchableOpacity style={styles.card} onPress={handlePress} activeOpacity={0.8}>
            <View style={styles.topRow}>
                <Text style={styles.title}>{t('learn.nameOfDay')}</Text>
                <View style={styles.streakBadge}>
                    <Text style={styles.streakText}>🔥 {streakCount}</Text>
                </View>
            </View>
            <Text style={styles.arabic}>{name.arabic}</Text>
            <Text style={styles.transliteration}>{name.transliteration}</Text>
            <Text style={styles.meaning}>{meaning}</Text>
            <Text style={styles.cycle}>{t('learn.dayOfCycle', { n: cycleDay })}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#20242c',
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#d4af37',
        marginHorizontal: 16,
        marginBottom: 14,
        paddingVertical: 18,
        paddingHorizontal: 16,
        alignItems: 'center',
    },
    topRow: {
        flexDirection: 'row',
        alignSelf: 'stretch',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    title: {
        color: '#d4af37',
        fontSize: 13,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
    },
    streakBadge: {
        backgroundColor: 'rgba(212, 175, 55, 0.15)',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 3,
    },
    streakText: {
        color: '#d4af37',
        fontSize: 14,
        fontWeight: '700',
    },
    arabic: {
        color: '#d4af37',
        fontSize: 42,
        marginVertical: 6,
    },
    transliteration: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '700',
    },
    meaning: {
        color: '#b0b0b0',
        fontSize: 15,
        marginTop: 2,
        textAlign: 'center',
    },
    cycle: {
        color: '#7a7a7a',
        fontSize: 12,
        marginTop: 10,
    },
});

export default NameOfTheDayCard;
```

Before finalizing styles, open `LearnMode.js` styles and match the exact card background color used there (the list cards); if the list uses a different dark tone than `#20242c`, reuse the list's value so the featured card differs only by the gold border.

- [ ] **Step 2: Integrate into LearnMode**

In `husna-mobile/components/LearnMode.js`:

Add the import next to the other component imports:

```js
import NameOfTheDayCard from './NameOfTheDayCard';
```

Add `ListHeaderComponent` to the existing FlatList (`husna-mobile/components/LearnMode.js:95-104`):

```js
<FlatList
    ref={flatListRef}
    data={namesData}
    keyExtractor={(item) => item.id.toString()}
    renderItem={renderItem}
    ListHeaderComponent={<NameOfTheDayCard onOpenName={setSelectedName} />}
    contentContainerStyle={styles.listContent}
    onScrollToIndexFailed={({ index }) => {
        setTimeout(() => flatListRef.current?.scrollToIndex({ index, animated: true }), 200);
    }}
/>
```

`setSelectedName` is the existing state setter that `NameDetailModal` already reads (`husna-mobile/components/LearnMode.js:24,105-109`); passing the name object opens the modal exactly like tapping a list card. Note `scrollToIndex` still works: with a header component the item indexes are unchanged.

- [ ] **Step 3: Run the unit test suite**

Run: `npm test`
Expected: 11 passing, no regressions.

- [ ] **Step 4: Manual verification on Metro (user does this)**

Start: `npx expo start`, open in Expo Go, check:
1. Learn tab shows the gold-bordered card above name #1 with today's Arabic name, transliteration, localized meaning, `🔥 0`, and "Day N of 99".
2. Tapping the card opens the detail modal for that name; closing it shows `🔥 1`.
3. Tapping again the same day stays at `🔥 1`.
4. Switch language (globe icon): card title, meaning, and day marker follow the language.
5. `npx expo start --web`: same card renders and the streak persists across a page reload.
6. Device clock moved to tomorrow (optional): card shows the next name; tapping bumps streak to 2.

- [ ] **Step 5: Commit**

```bash
git add husna-mobile/components/NameOfTheDayCard.js husna-mobile/components/LearnMode.js
git commit -m "feat: name-of-the-day card with streak in Learn tab"
```

---

## Self-Review Notes

- Spec coverage: selection util (Task 1), streak rules + keys (Tasks 2-3), card content/placement/tap behavior (Task 5), i18n (Task 4), web parity (shared LearnMode + AsyncStorage-on-web, stated in constraints), unit tests for date boundaries and streak transitions (Tasks 1-2). Phase 2 notification and Phase 3 widget are explicitly out of this plan.
- The spec's "identical web/mobile" holds without `.web.js` files because `LearnMode` is single-source; verified in the repo before planning.
- Type consistency: `getNameOfTheDay` → `{nameId, cycleDay}` used in Task 5; `computeNext(count, lastDay, todayStr)` signature matches between Tasks 2 and 3; storage keys identical in Task 3 and constraints.
