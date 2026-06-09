# Rating Prompt Feature Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a friendly, localized "rate Husna" modal (plus a permanent Rate button) that channels users to the Play Store review flow, and prep release 1.0.20.

**Architecture:** A rewritten `utils/ratingPrompt.js` owns eligibility state (AsyncStorage `@rating_state`) and exposes a handler registry; `App.js` registers a handler that shows a new `RatingModal` component. Existing trigger call sites (`maybeAskForRating()` in QuizMode/HallOfFame) stay untouched. `App.web.js` wraps the shared `HusnaApp`, so web parity is automatic.

**Tech Stack:** Expo / React Native, `expo-store-review`, AsyncStorage, i18next (9 languages). No unit-test framework exists in `husna-mobile` — verification is `npx expo export -p web` as a compile check plus manual Metro testing by the user (per project workflow).

**Spec:** `docs/superpowers/specs/2026-06-09-rating-prompt-design.md`

---

### Task 1: Rewrite `utils/ratingPrompt.js`

**Files:**
- Modify: `husna-mobile/utils/ratingPrompt.js` (replace entire file)

- [ ] **Step 1: Replace the file contents with:**

```js
import { Platform, Linking } from 'react-native';
import * as StoreReview from 'expo-store-review';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STATE_KEY = '@rating_state';
const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_ASKS = 5;
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.alibazlamit.husnamobile';
const MARKET_URL = 'market://details?id=com.alibazlamit.husnamobile';

let showPromptHandler = null;

export function setRatingPromptHandler(fn) {
  showPromptHandler = fn;
}

async function getState() {
  try {
    const raw = await AsyncStorage.getItem(STATE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { status: 'pending', lastAsked: null, askCount: 0 };
}

async function setState(state) {
  try {
    await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch (_) {}
}

export async function maybeAskForRating() {
  try {
    if (!showPromptHandler) return;
    const state = await getState();
    if (state.status !== 'pending') return;
    if (state.askCount >= MAX_ASKS) return;
    if (state.lastAsked && Date.now() - state.lastAsked < COOLDOWN_MS) return;
    await setState({ ...state, lastAsked: Date.now(), askCount: state.askCount + 1 });
    showPromptHandler();
  } catch (_) {}
}

export async function rateApp() {
  try {
    if (Platform.OS !== 'web') {
      const available = await StoreReview.isAvailableAsync();
      const hasAction = await StoreReview.hasAction();
      if (available && hasAction) {
        await StoreReview.requestReview();
        return;
      }
    }
  } catch (_) {}
  try {
    if (Platform.OS === 'web') {
      window.open(PLAY_STORE_URL, '_blank');
    } else {
      await Linking.openURL(MARKET_URL).catch(() => Linking.openURL(PLAY_STORE_URL));
    }
  } catch (_) {}
}

export async function markRated() {
  const state = await getState();
  await setState({ ...state, status: 'rated' });
}

export async function markDeclined() {
  const state = await getState();
  await setState({ ...state, status: 'declined' });
}
```

Notes:
- The legacy `@rating_asked` key is deliberately ignored (existing users get one friendly ask).
- "Maybe later" needs no mark function: `maybeAskForRating()` already records `lastAsked`/`askCount` when it shows the modal, which is what the cooldown keys off.
- The existing call sites (`HallOfFame.js:137`, `HallOfFame.web.js:126`, `QuizMode.js:75`) import `maybeAskForRating` — signature unchanged, no edits needed there.

- [ ] **Step 2: Commit**

```bash
git add husna-mobile/utils/ratingPrompt.js
git commit -m "feat: rating prompt state machine with cooldown and store fallback"
```

---

### Task 2: Create `components/RatingModal.js`

**Files:**
- Create: `husna-mobile/components/RatingModal.js`

- [ ] **Step 1: Create the file with:**

```js
import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

const RatingModal = ({ visible, onRate, onLater, onNever }) => {
  const { t } = useTranslation();
  return (
    <Modal visible={visible} transparent={true} animationType="fade" statusBarTranslucent={true} onRequestClose={onLater}>
      <View style={styles.overlay}>
        <View style={styles.content}>
          <Text style={styles.ornament}>۞</Text>
          <Text style={styles.title}>{t('rating.title')}</Text>
          <Text style={styles.message}>{t('rating.message')}</Text>
          <TouchableOpacity style={styles.rateBtn} onPress={onRate}>
            <Text style={styles.rateBtnText}>⭐ {t('rating.rateNow')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.laterBtn} onPress={onLater}>
            <Text style={styles.laterBtnText}>{t('rating.later')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.neverBtn} onPress={onNever}>
            <Text style={styles.neverText}>{t('rating.never')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#1E1E1E',
    width: '85%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  ornament: {
    fontSize: 28,
    color: '#d4af37',
    opacity: 0.8,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d4af37',
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontSize: 15,
    color: '#b0b3b8',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  rateBtn: {
    backgroundColor: '#d4af37',
    borderRadius: 25,
    paddingVertical: 14,
    paddingHorizontal: 30,
    width: '100%',
    alignItems: 'center',
  },
  rateBtnText: {
    color: '#121212',
    fontSize: 16,
    fontWeight: 'bold',
  },
  laterBtn: {
    marginTop: 14,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
    width: '100%',
    alignItems: 'center',
  },
  laterBtnText: {
    color: '#d4af37',
    fontSize: 15,
    fontWeight: '600',
  },
  neverBtn: {
    marginTop: 14,
    padding: 8,
  },
  neverText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
  },
});

export default RatingModal;
```

- [ ] **Step 2: Commit**

```bash
git add husna-mobile/components/RatingModal.js
git commit -m "feat: RatingModal component"
```

---

### Task 3: Wire RatingModal into `App.js`

**Files:**
- Modify: `husna-mobile/App.js` (imports at ~line 14, state at ~line 31, new useEffect after `checkFirstUse` effect at ~line 129, render after `<HelpModal />` at ~line 314)

- [ ] **Step 1: Add imports** (after the `QuizMode` import on line 14):

```js
import RatingModal from './components/RatingModal';
import { setRatingPromptHandler, rateApp, markRated, markDeclined } from './utils/ratingPrompt';
```

- [ ] **Step 2: Add state** (next to `helpModalVisible` on line 29):

```js
const [ratingModalVisible, setRatingModalVisible] = useState(false);
```

- [ ] **Step 3: Register the prompt handler** (new useEffect, after the `checkFirstUse` useEffect at lines 129-131):

```js
useEffect(() => {
  setRatingPromptHandler(() => setRatingModalVisible(true));
  return () => setRatingPromptHandler(null);
}, []);
```

- [ ] **Step 4: Render the modal** (immediately after the `<HelpModal ... />` element at lines 311-314):

```jsx
<RatingModal
  visible={ratingModalVisible}
  onRate={() => { setRatingModalVisible(false); markRated(); rateApp(); }}
  onLater={() => setRatingModalVisible(false)}
  onNever={() => { setRatingModalVisible(false); markDeclined(); }}
/>
```

- [ ] **Step 5: Compile check**

Run: `cd husna-mobile && npx expo export -p web`
Expected: export completes without errors.

- [ ] **Step 6: Commit**

```bash
git add husna-mobile/App.js
git commit -m "feat: show rating modal from app root"
```

Note: `App.web.js` imports `HusnaApp` from `App.js`, so the web app gets the modal automatically — no `.web.js` change needed (web parity preserved).

---

### Task 4: Permanent Rate button in `Dedication.js`

**Files:**
- Modify: `husna-mobile/components/Dedication.js`

- [ ] **Step 1: Update imports** (line 2 — add `TouchableOpacity`; new import for `rateApp`):

```js
import { View, Text, StyleSheet, ScrollView, Animated, Dimensions, Platform, TouchableOpacity } from 'react-native';
import { rateApp } from '../utils/ratingPrompt';
```

- [ ] **Step 2: Add the button** between the bottom ornament (lines 59-61) and the footer text (line 63):

```jsx
<TouchableOpacity style={styles.rateButton} onPress={rateApp}>
  <Text style={styles.rateButtonText}>⭐ {t('rating.rateNow')}</Text>
</TouchableOpacity>
```

- [ ] **Step 3: Add styles** to the StyleSheet (after `versionText`):

```js
rateButton: {
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.5)',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 30,
    marginBottom: 20,
},
rateButtonText: {
    color: '#d4af37',
    fontSize: 15,
    fontWeight: '600',
},
```

- [ ] **Step 4: Commit**

```bash
git add husna-mobile/components/Dedication.js
git commit -m "feat: permanent rate button on dedication screen"
```

Note: `Dedication.js` has no `.web.js` variant — shared on both platforms, parity automatic.

---

### Task 5: i18n strings (9 languages)

**Files:**
- Modify: `husna-mobile/i18n.js` — add a `rating` block inside each language's `translation` object, right after the `common` block. There are exactly 9 `common` blocks (one per language: en, ar, bs, tr, ur, id, bn, fa, fr — in that file order).

- [ ] **Step 1: Add to `en`** (after the `common` block ending near line 112):

```js
rating: {
    title: 'Enjoying Husna?',
    message: 'Your review helps more people discover and learn the 99 Names of Allah — share the reward of spreading good!',
    rateNow: 'Rate Husna',
    later: 'Maybe later',
    never: 'No thanks',
},
```

- [ ] **Step 2: Add to `ar`:**

```js
rating: {
    title: 'هل أعجبك تطبيق حُسنى؟',
    message: 'تقييمك يساعد المزيد من الناس على اكتشاف وتعلّم أسماء الله الحسنى — شارك في أجر نشر الخير!',
    rateNow: 'قيّم حُسنى',
    later: 'لاحقًا',
    never: 'لا، شكرًا',
},
```

- [ ] **Step 3: Add to `bs`:**

```js
rating: {
    title: 'Sviđa li vam se Husna?',
    message: 'Vaša recenzija pomaže da više ljudi otkrije i nauči 99 Allahovih imena — podijelite nagradu širenja dobra!',
    rateNow: 'Ocijenite Husnu',
    later: 'Možda kasnije',
    never: 'Ne, hvala',
},
```

- [ ] **Step 4: Add to `tr`:**

```js
rating: {
    title: "Husna'yı beğendiniz mi?",
    message: "Yorumunuz daha fazla insanın Allah'ın 99 ismini keşfedip öğrenmesine yardımcı olur — hayrı yaymanın sevabına ortak olun!",
    rateNow: "Husna'yı Değerlendir",
    later: 'Belki daha sonra',
    never: 'Hayır, teşekkürler',
},
```

- [ ] **Step 5: Add to `ur`:**

```js
rating: {
    title: 'کیا آپ کو حُسنیٰ پسند آئی؟',
    message: 'آپ کا تبصرہ مزید لوگوں کو اللہ کے 99 ناموں کو دریافت کرنے اور سیکھنے میں مدد دیتا ہے — نیکی پھیلانے کے اجر میں شریک ہوں!',
    rateNow: 'حُسنیٰ کی درجہ بندی کریں',
    later: 'شاید بعد میں',
    never: 'نہیں، شکریہ',
},
```

- [ ] **Step 6: Add to `id`:**

```js
rating: {
    title: 'Suka dengan Husna?',
    message: 'Ulasan Anda membantu lebih banyak orang menemukan dan mempelajari 99 Nama Allah — raih pahala menyebarkan kebaikan!',
    rateNow: 'Beri Nilai Husna',
    later: 'Mungkin nanti',
    never: 'Tidak, terima kasih',
},
```

- [ ] **Step 7: Add to `bn`:**

```js
rating: {
    title: 'হুসনা কি আপনার ভালো লেগেছে?',
    message: 'আপনার রিভিউ আরও অনেক মানুষকে আল্লাহর ৯৯টি নাম আবিষ্কার ও শিখতে সাহায্য করে — ভালো ছড়িয়ে দেওয়ার সওয়াবে অংশ নিন!',
    rateNow: 'হুসনা রেট করুন',
    later: 'পরে হবে',
    never: 'না, ধন্যবাদ',
},
```

- [ ] **Step 8: Add to `fa`:**

```js
rating: {
    title: 'از حُسنی راضی هستید؟',
    message: 'نظر شما کمک می‌کند افراد بیشتری ۹۹ نام خدا را کشف کنند و بیاموزند — در ثواب گسترش نیکی شریک شوید!',
    rateNow: 'به حُسنی امتیاز دهید',
    later: 'شاید بعداً',
    never: 'نه، متشکرم',
},
```

- [ ] **Step 9: Add to `fr`:**

```js
rating: {
    title: 'Vous aimez Husna ?',
    message: "Votre avis aide plus de personnes à découvrir et apprendre les 99 Noms d'Allah — partagez la récompense de répandre le bien !",
    rateNow: 'Évaluer Husna',
    later: 'Peut-être plus tard',
    never: 'Non merci',
},
```

- [ ] **Step 10: Verify all 9 blocks exist**

Run: `grep -c "rateNow" husna-mobile/i18n.js`
Expected: `9`

- [ ] **Step 11: Commit**

```bash
git add husna-mobile/i18n.js
git commit -m "feat: rating prompt translations for all 9 languages"
```

---

### Task 6: Version bump to 1.0.20

**Files:**
- Modify: `husna-mobile/package.json` (`"version": "1.0.19"` → `"1.0.20"`)
- Modify: `husna-mobile/app.json` (`"version": "1.0.19"` → `"1.0.20"`, `"versionCode": 47` → `48`)
- Modify: `husna-mobile/i18n.js` (all 9 `version: "v1.0.19"` → `"v1.0.20"`)
- Modify: `CLAUDE.md` (`Current version: \`1.0.19\`` → `\`1.0.20\``)

- [ ] **Step 1: Apply all four file changes above** (i18n.js: replace-all on `v1.0.19`).

- [ ] **Step 2: Verify**

Run: `grep -rn "1\.0\.19" husna-mobile/package.json husna-mobile/app.json husna-mobile/i18n.js CLAUDE.md`
Expected: no matches.

- [ ] **Step 3: Commit**

```bash
git add husna-mobile/package.json husna-mobile/app.json husna-mobile/i18n.js CLAUDE.md
git commit -m "chore: bump version to 1.0.20"
```

---

### Task 7: Final verification (compile + smoke)

- [ ] **Step 1: Web export compile check**

Run: `cd husna-mobile && npx expo export -p web`
Expected: completes without errors (validates all touched files parse and bundle on the web platform too).

- [ ] **Step 2: Hand off to user for Metro testing** (per project rule: NO git push — user tests on Metro first). Manual checklist for the user:
  1. Fresh state: finish a quiz with ≥2 stars → modal appears, localized.
  2. "Maybe later" → no re-ask on next trigger (7-day cooldown).
  3. "No thanks" → never re-asks.
  4. "Rate Husna" → in Expo Go falls back to Play Store URL; on web opens listing in new tab.
  5. Dedication tab shows the ⭐ Rate button; tapping opens the listing.
  6. Switch to ar/ur/fa → modal text renders correctly.

  Dev tip to re-test: in DevTools/console or a temporary button, run `AsyncStorage.removeItem('@rating_state')`.

- [ ] **Step 3: After user approval (user-triggered):** push branch, open PR to main, then `eas build --profile production`.
