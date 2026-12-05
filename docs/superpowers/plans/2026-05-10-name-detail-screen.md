# Name Detail Screen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tapping any name card in Learn mode slides up a rich detail modal with scholarly content (meaning, Quran mentions, Hadith, reflection) in all 9 supported languages.

**Architecture:** Static JSON files (`data/details/base.json` + one per language) ship with the app. `LearnMode.js` wraps each card in a `TouchableOpacity`; tapping sets `selectedName` state which renders `NameDetailModal.js`. No backend changes, no new native dependencies.

**Tech Stack:** React Native Modal, expo-speech (reused), i18next (reused), existing dark/gold design tokens

**Branch:** `feature/name-detail-screen`

---

### Task 1: Create `data/details/base.json`

Language-neutral data: Quran mention count and related name IDs for all 99 names.

**Files:**
- Create: `husna-mobile/data/details/base.json`

- [ ] **Step 1: Create the file**

```json
{
  "1":  { "quran_count": 57,  "related": [2, 83] },
  "2":  { "quran_count": 95,  "related": [1, 83] },
  "3":  { "quran_count": 5,   "related": [84] },
  "4":  { "quran_count": 2,   "related": [5] },
  "5":  { "quran_count": 1,   "related": [4, 6] },
  "6":  { "quran_count": 1,   "related": [7] },
  "7":  { "quran_count": 1,   "related": [6, 38] },
  "8":  { "quran_count": 94,  "related": [53, 54] },
  "9":  { "quran_count": 1,   "related": [10] },
  "10": { "quran_count": 1,   "related": [9, 36] },
  "11": { "quran_count": 8,   "related": [12, 13] },
  "12": { "quran_count": 2,   "related": [11, 13] },
  "13": { "quran_count": 1,   "related": [11, 12] },
  "14": { "quran_count": 5,   "related": [34, 82] },
  "15": { "quran_count": 6,   "related": [9, 81] },
  "16": { "quran_count": 3,   "related": [17, 89] },
  "17": { "quran_count": 1,   "related": [16, 39] },
  "18": { "quran_count": 1,   "related": [28, 29] },
  "19": { "quran_count": 140, "related": [31, 46] },
  "20": { "quran_count": 1,   "related": [21] },
  "21": { "quran_count": 1,   "related": [20] },
  "22": { "quran_count": 0,   "related": [23] },
  "23": { "quran_count": 0,   "related": [22] },
  "24": { "quran_count": 0,   "related": [25] },
  "25": { "quran_count": 0,   "related": [24] },
  "26": { "quran_count": 45,  "related": [27] },
  "27": { "quran_count": 42,  "related": [26] },
  "28": { "quran_count": 1,   "related": [29, 46] },
  "29": { "quran_count": 0,   "related": [28, 86] },
  "30": { "quran_count": 7,   "related": [31, 1] },
  "31": { "quran_count": 45,  "related": [19, 30] },
  "32": { "quran_count": 15,  "related": [34, 80] },
  "33": { "quran_count": 7,   "related": [37, 41] },
  "34": { "quran_count": 91,  "related": [14, 82] },
  "35": { "quran_count": 4,   "related": [56] },
  "36": { "quran_count": 8,   "related": [37, 78] },
  "37": { "quran_count": 6,   "related": [33, 36] },
  "38": { "quran_count": 3,   "related": [7, 63] },
  "39": { "quran_count": 1,   "related": [17, 38] },
  "40": { "quran_count": 3,   "related": [57] },
  "41": { "quran_count": 0,   "related": [33, 42] },
  "42": { "quran_count": 2,   "related": [41, 56] },
  "43": { "quran_count": 2,   "related": [50, 27] },
  "44": { "quran_count": 1,   "related": [52] },
  "45": { "quran_count": 9,   "related": [19, 46] },
  "46": { "quran_count": 97,  "related": [19, 28] },
  "47": { "quran_count": 2,   "related": [83, 1] },
  "48": { "quran_count": 2,   "related": [41, 65] },
  "49": { "quran_count": 0,   "related": [60, 62] },
  "50": { "quran_count": 18,  "related": [43, 27] },
  "51": { "quran_count": 8,   "related": [66, 67] },
  "52": { "quran_count": 14,  "related": [38, 55] },
  "53": { "quran_count": 9,   "related": [8, 54] },
  "54": { "quran_count": 1,   "related": [53, 63] },
  "55": { "quran_count": 11,  "related": [52, 7] },
  "56": { "quran_count": 17,  "related": [35, 42] },
  "57": { "quran_count": 0,   "related": [40, 19] },
  "58": { "quran_count": 0,   "related": [11, 59] },
  "59": { "quran_count": 0,   "related": [58, 49] },
  "60": { "quran_count": 0,   "related": [62, 49] },
  "61": { "quran_count": 0,   "related": [60, 62] },
  "62": { "quran_count": 5,   "related": [63, 60] },
  "63": { "quran_count": 3,   "related": [62, 54] },
  "64": { "quran_count": 0,   "related": [45, 88] },
  "65": { "quran_count": 0,   "related": [48, 33] },
  "66": { "quran_count": 2,   "related": [67, 51] },
  "67": { "quran_count": 1,   "related": [66, 68] },
  "68": { "quran_count": 1,   "related": [67, 88] },
  "69": { "quran_count": 12,  "related": [70, 53] },
  "70": { "quran_count": 4,   "related": [69, 53] },
  "71": { "quran_count": 0,   "related": [72] },
  "72": { "quran_count": 0,   "related": [71] },
  "73": { "quran_count": 1,   "related": [74] },
  "74": { "quran_count": 1,   "related": [73] },
  "75": { "quran_count": 1,   "related": [76] },
  "76": { "quran_count": 1,   "related": [75] },
  "77": { "quran_count": 2,   "related": [55, 52] },
  "78": { "quran_count": 1,   "related": [36, 10] },
  "79": { "quran_count": 1,   "related": [79, 42] },
  "80": { "quran_count": 11,  "related": [32, 82] },
  "81": { "quran_count": 3,   "related": [15, 29] },
  "82": { "quran_count": 5,   "related": [14, 34] },
  "83": { "quran_count": 10,  "related": [1, 2] },
  "84": { "quran_count": 1,   "related": [3, 85] },
  "85": { "quran_count": 2,   "related": [84, 41] },
  "86": { "quran_count": 0,   "related": [29, 87] },
  "87": { "quran_count": 2,   "related": [86, 49] },
  "88": { "quran_count": 18,  "related": [89, 68] },
  "89": { "quran_count": 1,   "related": [88, 16] },
  "90": { "quran_count": 0,   "related": [91, 92] },
  "91": { "quran_count": 0,   "related": [92, 90] },
  "92": { "quran_count": 0,   "related": [91, 94] },
  "93": { "quran_count": 1,   "related": [94, 30] },
  "94": { "quran_count": 1,   "related": [93, 46] },
  "95": { "quran_count": 2,   "related": [11, 13] },
  "96": { "quran_count": 0,   "related": [62, 97] },
  "97": { "quran_count": 3,   "related": [96, 3] },
  "98": { "quran_count": 0,   "related": [94, 46] },
  "99": { "quran_count": 0,   "related": [32, 80] }
}
```

- [ ] **Step 2: Commit**
```bash
git add husna-mobile/data/details/base.json
git commit -m "feat: add name details base data (quran counts + related names)"
```

---

### Task 2: Create `data/details/en.json`

Full English scholarly content for all 99 names.

**Files:**
- Create: `husna-mobile/data/details/en.json`

- [ ] **Step 1: Create the file** (see file content — all 99 entries with 5 prose fields each)

The file is created as part of plan execution. See `husna-mobile/data/details/en.json`.

- [ ] **Step 2: Commit**
```bash
git add husna-mobile/data/details/en.json
git commit -m "feat: add English name detail content for all 99 names"
```

---

### Task 3: Create translated detail files (8 languages)

**Files:**
- Create: `husna-mobile/data/details/ar.json`
- Create: `husna-mobile/data/details/bs.json`
- Create: `husna-mobile/data/details/tr.json`
- Create: `husna-mobile/data/details/ur.json`
- Create: `husna-mobile/data/details/id.json`
- Create: `husna-mobile/data/details/bn.json`
- Create: `husna-mobile/data/details/fa.json`
- Create: `husna-mobile/data/details/fr.json`

- [ ] **Step 1: Create all 8 translated files**

Each file follows the same structure as `en.json` with the same 5 prose fields translated into the target language, using established Islamic terminology for that language community.

- [ ] **Step 2: Commit**
```bash
git add husna-mobile/data/details/
git commit -m "feat: add translated name detail content for all 8 languages"
```

---

### Task 4: Create `NameDetailModal.js`

**Files:**
- Create: `husna-mobile/components/NameDetailModal.js`

- [ ] **Step 1: Create the component**

```jsx
import React from 'react';
import {
  Modal, View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView, StatusBar
} from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Speech from 'expo-speech';

const detailsMap = {
  en: require('../data/details/en.json'),
  ar: require('../data/details/ar.json'),
  bs: require('../data/details/bs.json'),
  tr: require('../data/details/tr.json'),
  ur: require('../data/details/ur.json'),
  id: require('../data/details/id.json'),
  bn: require('../data/details/bn.json'),
  fa: require('../data/details/fa.json'),
  fr: require('../data/details/fr.json'),
};
const baseData = require('../data/details/base.json');
const namesData = require('../data/names.json');

const Section = ({ label, children, italic }) => (
  <View style={styles.section}>
    <Text style={styles.sectionLabel}>{label}</Text>
    <Text style={[styles.sectionText, italic && styles.italic]}>{children}</Text>
  </View>
);

const NameDetailModal = ({ name, onClose, onScrollToName }) => {
  const { i18n } = useTranslation();
  const lang = i18n.language;

  if (!name) return null;

  const langDetails = detailsMap[lang] ?? detailsMap['en'];
  const detail = langDetails[String(name.id)] ?? detailsMap['en'][String(name.id)];
  const base = baseData[String(name.id)] ?? {};

  const playTTS = () => {
    try { Speech.speak(name.arabic, { language: 'ar-SA' }); } catch (_) {}
  };

  const relatedNames = (base.related ?? [])
    .map(id => namesData.find(n => n.id === id))
    .filter(Boolean);

  return (
    <Modal
      visible={!!name}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.dragHandle} />
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* Name hero */}
          <View style={styles.hero}>
            <Text style={styles.arabicText}>{name.arabic}</Text>
            <Text style={styles.transliteration}>{name.transliteration}</Text>
            <Text style={styles.nameNumber}>#{name.id}</Text>
            <TouchableOpacity style={styles.ttsBtn} onPress={playTTS}>
              <Text style={styles.ttsBtnText}>▶ Listen</Text>
            </TouchableOpacity>
          </View>

          {/* Quran count badge */}
          {base.quran_count > 0 && (
            <View style={styles.quranBadge}>
              <Text style={styles.quranBadgeCount}>{base.quran_count}×</Text>
              <Text style={styles.quranBadgeLabel}> in the Quran</Text>
            </View>
          )}

          {/* Content sections */}
          {detail?.extended_meaning && (
            <Section label="Meaning">{detail.extended_meaning}</Section>
          )}
          {detail?.quran_surahs && (
            <Section label="In the Quran">{detail.quran_surahs}</Section>
          )}
          {detail?.why_it_matters && (
            <Section label="Why it matters">{detail.why_it_matters}</Section>
          )}
          {detail?.hadith && (
            <Section label="Hadith" italic>{detail.hadith}</Section>
          )}
          {detail?.reflection && (
            <Section label="Reflection">{detail.reflection}</Section>
          )}

          {/* Related names */}
          {relatedNames.length > 0 && (
            <View style={styles.relatedRow}>
              <Text style={styles.sectionLabel}>Related Names</Text>
              <View style={styles.chips}>
                {relatedNames.map(related => (
                  <TouchableOpacity
                    key={related.id}
                    style={styles.chip}
                    onPress={() => { onClose(); onScrollToName(related.id); }}
                  >
                    <Text style={styles.chipText}>{related.transliteration}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1a1a2e' },
  header: { alignItems: 'center', paddingTop: 12, paddingHorizontal: 20, paddingBottom: 8 },
  dragHandle: { width: 40, height: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2, marginBottom: 12 },
  closeBtn: { position: 'absolute', right: 20, top: 12, padding: 8 },
  closeBtnText: { color: '#b0b3b8', fontSize: 18 },
  scroll: { paddingHorizontal: 20 },
  hero: { alignItems: 'center', paddingVertical: 24 },
  arabicText: { fontSize: 52, color: '#d4af37', marginBottom: 8, textAlign: 'center' },
  transliteration: { fontSize: 22, fontWeight: '700', color: '#f8f9fa', marginBottom: 4 },
  nameNumber: { fontSize: 13, color: '#b0b3b8', marginBottom: 16 },
  ttsBtn: {
    backgroundColor: 'rgba(212,175,55,0.15)',
    paddingHorizontal: 20, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, borderColor: 'rgba(212,175,55,0.3)'
  },
  ttsBtnText: { color: '#d4af37', fontWeight: '600', fontSize: 14 },
  quranBadge: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.12)',
    paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, marginBottom: 16,
    alignSelf: 'center'
  },
  quranBadgeCount: { color: '#d4af37', fontWeight: '800', fontSize: 20 },
  quranBadgeLabel: { color: '#b0b3b8', fontSize: 14 },
  section: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12, padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.1)'
  },
  sectionLabel: {
    fontSize: 10, color: '#d4af37', fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 8
  },
  sectionText: { fontSize: 14, color: '#e0e0e0', lineHeight: 22 },
  italic: { fontStyle: 'italic' },
  relatedRow: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12, padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.1)'
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: {
    backgroundColor: 'rgba(212,175,55,0.15)',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 16, borderWidth: 1, borderColor: 'rgba(212,175,55,0.3)'
  },
  chipText: { color: '#d4af37', fontSize: 13, fontWeight: '600' },
});

export default NameDetailModal;
```

- [ ] **Step 2: Commit**
```bash
git add husna-mobile/components/NameDetailModal.js
git commit -m "feat: add NameDetailModal component"
```

---

### Task 5: Modify `LearnMode.js`

Make cards tappable, add `selectedName` state, wire modal, pass FlatList ref for scroll-to-name.

**Files:**
- Modify: `husna-mobile/components/LearnMode.js`

- [ ] **Step 1: Replace the file with the updated version**

```jsx
import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import namesData from '../data/names.json';
import NameDetailModal from './NameDetailModal';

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

const LearnMode = ({ onPlayNasheed, isNasheedPlaying, onShowHelp, onShowLang }) => {
  const { t, i18n } = useTranslation();
  const [selectedName, setSelectedName] = useState(null);
  const flatListRef = useRef(null);

  const playNameAudio = (arabicText) => {
    try { Speech.speak(arabicText, { language: 'ar-SA' }); } catch (_) {}
  };

  const scrollToName = (nameId) => {
    const index = namesData.findIndex(n => n.id === nameId);
    if (index !== -1 && flatListRef.current) {
      flatListRef.current.scrollToIndex({ index, animated: true, viewPosition: 0.3 });
    }
  };

  const renderItem = ({ item }) => {
    const lang = i18n.language;
    const localizedMeaning = translations[lang]?.[item.id] || translations['en']?.[item.id] || '';

    return (
      <TouchableOpacity style={styles.card} onPress={() => setSelectedName(item)} activeOpacity={0.75}>
        <View style={styles.cardHeader}>
          <View style={styles.numberBadge}>
            <Text style={styles.numberText}>{item.id}</Text>
          </View>
          <TouchableOpacity style={styles.playBtn} onPress={() => playNameAudio(item.arabic)}>
            <Text style={styles.playIcon}>▶</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.arabicText}>{item.arabic}</Text>
        <Text style={styles.transliterationText}>{item.transliteration}</Text>
        <Text style={styles.meaningText}>{localizedMeaning}</Text>
        <Text style={styles.tapHint}>Tap to learn more</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.topBtns}>
          <TouchableOpacity style={styles.iconBtn} onPress={onShowHelp}>
            <Ionicons name="help-circle-outline" size={26} color="#d4af37" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={onShowLang}>
            <Ionicons name="globe-outline" size={26} color="#d4af37" />
          </TouchableOpacity>
        </View>
        <Text style={styles.headerTitle}>{t('learn.title')}</Text>
        <Text style={styles.headerDesc}>{t('learn.subtitle')}</Text>

        {!isNasheedPlaying && (
          <TouchableOpacity style={styles.nasheedMenuBtn} onPress={onPlayNasheed}>
            <Text style={styles.nasheedBtnMenuText}>🎵 {t('learn.playNasheed')}</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={namesData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onScrollToIndexFailed={({ index }) => {
          setTimeout(() => flatListRef.current?.scrollToIndex({ index, animated: true }), 200);
        }}
      />

      <NameDetailModal
        name={selectedName}
        onClose={() => setSelectedName(null)}
        onScrollToName={scrollToName}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 20 },
  headerContainer: { alignItems: 'center', marginBottom: 20, paddingHorizontal: 20, position: 'relative' },
  topBtns: { flexDirection: 'row', justifyContent: 'flex-end', width: '100%', gap: 15, marginBottom: 5 },
  iconBtn: { padding: 8, backgroundColor: 'rgba(212, 175, 55, 0.1)', borderRadius: 20 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#f8f9fa', marginBottom: 5 },
  headerDesc: { color: '#b0b3b8', textAlign: 'center', marginBottom: 15 },
  nasheedMenuBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)', paddingHorizontal: 20,
    paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)'
  },
  nasheedBtnMenuText: { color: '#f8f9fa', fontWeight: '600' },
  listContent: { paddingHorizontal: 15, paddingBottom: 220 },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 16,
    padding: 24, marginBottom: 15, borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)', alignItems: 'center',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 15 },
  numberBadge: { backgroundColor: 'rgba(255, 255, 255, 0.1)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  numberText: { color: '#b0b3b8', fontSize: 12, fontWeight: 'bold' },
  playBtn: { backgroundColor: 'rgba(212, 175, 55, 0.2)', width: 35, height: 35, borderRadius: 17.5, justifyContent: 'center', alignItems: 'center' },
  playIcon: { color: '#d4af37', fontSize: 14, marginLeft: 3 },
  arabicText: { fontSize: 40, color: '#d4af37', marginBottom: 10, textAlign: 'center' },
  transliterationText: { fontSize: 18, fontWeight: '600', color: '#f8f9fa', marginBottom: 5 },
  meaningText: { fontSize: 14, color: '#b0b3b8', textAlign: 'center' },
  tapHint: { fontSize: 11, color: 'rgba(212,175,55,0.35)', marginTop: 10, letterSpacing: 0.5 },
});

export default LearnMode;
```

- [ ] **Step 2: Commit**
```bash
git add husna-mobile/components/LearnMode.js
git commit -m "feat: make learn mode cards tappable, open name detail modal"
```

---

### Task 6: Push branch and open PR

- [ ] **Step 1: Push branch**
```bash
git push -u origin feature/name-detail-screen
```

- [ ] **Step 2: Create PR**
```bash
gh pr create \
  --title "feat: Name Detail Screen — rich scholarly content for all 99 names" \
  --body "..."
```
