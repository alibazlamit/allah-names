import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import adhkarData from '../data/adhkar.json';
import namesData from '../data/names.json';
import NameDetailModal from './NameDetailModal';
import { SHOW_UNVERIFIED } from '../utils/showUnverified';
import {
  itemsFor, availableMoments, translationFor, countOf, isItemDone, tapItem,
  doneCount, isMomentDone, markCompleted, resetMoment, emptyProgress,
} from '../utils/adhkarLogic';
import { getAdhkarProgress, saveAdhkarProgress } from '../utils/adhkarStore';
import { getStreak, markTodayDone } from '../utils/streak';
import { localDayString } from '../utils/streakLogic';

const MOMENT_ICONS = {
  morning: 'sunny-outline',
  evening: 'moon-outline',
  before_prayer: 'water-outline',
  after_prayer: 'hand-left-outline',
};
const REPEATABLE = ['before_prayer', 'after_prayer'];

export const ADHKAR_MOMENTS = availableMoments(adhkarData.items, SHOW_UNVERIFIED);

const AdhkarMode = ({ isActive, request }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [progress, setProgress] = useState(() => emptyProgress(localDayString(new Date())));
  const [moment, setMoment] = useState(null);
  const [showTranslit, setShowTranslit] = useState(false);
  const [selectedName, setSelectedName] = useState(null);
  const [streakCount, setStreakCount] = useState(0);

  useEffect(() => {
    if (!isActive) return;
    getAdhkarProgress().then(setProgress);
    getStreak().then(s => setStreakCount(s.count));
  }, [isActive]);

  useEffect(() => {
    if (request && ADHKAR_MOMENTS.includes(request.moment)) setMoment(request.moment);
  }, [request]);

  const lists = useMemo(() => {
    const out = {};
    ADHKAR_MOMENTS.forEach(m => { out[m] = itemsFor(adhkarData.items, m, SHOW_UNVERIFIED); });
    return out;
  }, []);

  const update = useCallback((next) => {
    setProgress(next);
    saveAdhkarProgress(next);
  }, []);

  const handleTap = useCallback(async (item) => {
    let next = tapItem(progress, moment, item);
    if (next === progress) return;
    const finished = isMomentDone(next, moment, lists[moment]) && !next.completed.includes(moment);
    if (finished) next = markCompleted(next, moment);
    update(next);
    if (finished) setStreakCount(await markTodayDone());
  }, [progress, moment, lists, update]);

  if (!moment) {
    return (
      <ScrollView contentContainerStyle={styles.home}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{t('adhkar.title')}</Text>
          <View style={styles.streakBadge}>
            <Text style={styles.streakText}>🔥 {streakCount}</Text>
          </View>
        </View>
        <Text style={styles.subtitle}>{t('adhkar.subtitle')}</Text>
        {ADHKAR_MOMENTS.map(m => {
          const total = lists[m].length;
          const done = doneCount(progress, m, lists[m]);
          const completed = progress.completed.includes(m);
          return (
            <TouchableOpacity key={m} style={styles.momentCard} onPress={() => setMoment(m)} activeOpacity={0.8}>
              <View style={styles.momentIcon}>
                <Ionicons name={MOMENT_ICONS[m]} size={28} color="#d4af37" />
              </View>
              <View style={styles.momentBody}>
                <Text style={styles.momentLabel}>{t(`adhkar.${m}`)}</Text>
                <Text style={styles.momentProgress}>
                  {completed ? t('adhkar.completedToday') : t('adhkar.progress', { done, total })}
                </Text>
              </View>
              <Ionicons
                name={completed ? 'checkmark-circle' : 'chevron-forward'}
                size={26}
                color={completed ? '#d4af37' : '#b0b3b8'}
              />
            </TouchableOpacity>
          );
        })}
        <Text style={styles.sourceNote}>{t('adhkar.sourceNote')}</Text>
      </ScrollView>
    );
  }

  const items = lists[moment];
  const done = doneCount(progress, moment, items);
  const allDone = isMomentDone(progress, moment, items);

  const renderItem = ({ item, index }) => {
    const itemDone = isItemDone(progress, moment, item);
    const count = countOf(progress, moment, item);
    const tr = translationFor(item, lang, SHOW_UNVERIFIED);
    const names = (item.names || []).map(id => namesData.find(n => n.id === id)).filter(Boolean);
    const newSection = item.section && (index === 0 || items[index - 1].section !== item.section);
    return (
      <View>
        {newSection && <Text style={styles.sectionHeader}>{t(`adhkar.section.${item.section}`)}</Text>}
        <View style={[styles.card, itemDone && styles.cardDone]}>
          <Text style={styles.arabic}>{item.arabic}</Text>
          {showTranslit && !!tr?.transliteration && (
            <Text style={styles.translit}>{tr.transliteration}</Text>
          )}
          {!!tr && <Text style={styles.translation}>{tr.text}</Text>}
          {!!tr?.machine && <Text style={styles.machineNote}>{t('adhkar.machine')}</Text>}
          {names.length > 0 && (
            <View style={styles.chips}>
              {names.map(n => (
                <TouchableOpacity key={n.id} style={styles.chip} onPress={() => setSelectedName(n)}>
                  <Text style={styles.chipText}>{n.arabic}  {n.transliteration}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <View style={styles.cardFooter}>
            <Text style={styles.sourceText}>{t('adhkar.source', { n: item.id })}</Text>
            <TouchableOpacity
              style={[styles.counter, itemDone && styles.counterDone]}
              onPress={() => handleTap(item)}
              disabled={itemDone}
              activeOpacity={0.7}
            >
              {itemDone
                ? <Ionicons name="checkmark" size={30} color="#121212" />
                : <Text style={styles.counterText}>{item.repeat > 1 ? `${count}/${item.repeat}` : '✓'}</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.detailHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => setMoment(null)}>
          <Ionicons name="chevron-back" size={24} color="#d4af37" />
        </TouchableOpacity>
        <View style={styles.detailTitleWrap}>
          <Text style={styles.detailTitle}>{t(`adhkar.${moment}`)}</Text>
          <Text style={styles.momentProgress}>{t('adhkar.progress', { done, total: items.length })}</Text>
        </View>
        {lang !== 'ar' && (
          <TouchableOpacity
            style={[styles.translitBtn, showTranslit && styles.translitBtnOn]}
            onPress={() => setShowTranslit(v => !v)}
          >
            <Text style={[styles.translitBtnText, showTranslit && styles.translitBtnTextOn]}>Aa</Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${items.length ? (done / items.length) * 100 : 0}%` }]} />
      </View>
      <FlatList
        data={items}
        keyExtractor={item => String(item.id)}
        renderItem={renderItem}
        extraData={[progress, showTranslit, lang]}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={allDone ? (
          <View style={styles.doneBox}>
            <Ionicons name="checkmark-circle" size={36} color="#d4af37" />
            <Text style={styles.doneText}>{t('adhkar.completedToday')}</Text>
            {REPEATABLE.includes(moment) && (
              <TouchableOpacity style={styles.againBtn} onPress={() => update(resetMoment(progress, moment))}>
                <Text style={styles.againText}>{t('adhkar.startAgain')}</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : null}
      />
      <NameDetailModal name={selectedName} onClose={() => setSelectedName(null)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 20 },
  home: { paddingTop: 30, paddingHorizontal: 20, paddingBottom: 220 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f8f9fa' },
  subtitle: { color: '#b0b3b8', marginTop: 6, marginBottom: 22, fontSize: 15 },
  streakBadge: {
    backgroundColor: 'rgba(212,175,55,0.12)', paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 14, borderWidth: 1, borderColor: 'rgba(212,175,55,0.25)',
  },
  streakText: { color: '#d4af37', fontWeight: '700', fontSize: 14 },
  momentCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 18, padding: 18, marginBottom: 14,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  momentIcon: {
    width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.12)', marginRight: 16,
  },
  momentBody: { flex: 1 },
  momentLabel: { fontSize: 20, fontWeight: '700', color: '#f8f9fa' },
  momentProgress: { fontSize: 13, color: '#b0b3b8', marginTop: 3 },
  sourceNote: { color: 'rgba(176,179,184,0.7)', fontSize: 12, textAlign: 'center', marginTop: 10 },
  detailHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.1)',
  },
  detailTitleWrap: { flex: 1, marginHorizontal: 12 },
  detailTitle: { fontSize: 22, fontWeight: 'bold', color: '#f8f9fa' },
  translitBtn: {
    width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.3)',
  },
  translitBtnOn: { backgroundColor: '#d4af37' },
  translitBtnText: { color: '#d4af37', fontWeight: '700' },
  translitBtnTextOn: { color: '#121212' },
  barTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.08)', marginHorizontal: 16, borderRadius: 3, marginBottom: 12 },
  barFill: { height: 6, backgroundColor: '#d4af37', borderRadius: 3 },
  listContent: { paddingHorizontal: 15, paddingBottom: 220 },
  sectionHeader: {
    color: '#d4af37', fontSize: 13, fontWeight: '700', textTransform: 'uppercase',
    letterSpacing: 1, marginTop: 10, marginBottom: 8, marginLeft: 4,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 18, padding: 20, marginBottom: 14,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  cardDone: { opacity: 0.55 },
  arabic: { fontSize: 26, lineHeight: 48, color: '#f8f9fa', textAlign: 'right', writingDirection: 'rtl' },
  translit: { fontSize: 15, lineHeight: 23, color: '#d4af37', marginTop: 14, fontStyle: 'italic' },
  translation: { fontSize: 16, lineHeight: 25, color: '#d0d3d8', marginTop: 14 },
  machineNote: { fontSize: 11, color: 'rgba(176,179,184,0.7)', marginTop: 6, fontStyle: 'italic' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  chip: {
    backgroundColor: 'rgba(212,175,55,0.12)', paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 16, borderWidth: 1, borderColor: 'rgba(212,175,55,0.25)',
  },
  chipText: { color: '#d4af37', fontSize: 13, fontWeight: '600' },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 },
  sourceText: { color: 'rgba(176,179,184,0.7)', fontSize: 11, flex: 1 },
  counter: {
    minWidth: 64, height: 64, borderRadius: 32, paddingHorizontal: 10,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#d4af37', backgroundColor: 'rgba(212,175,55,0.1)',
  },
  counterDone: { backgroundColor: '#d4af37' },
  counterText: { color: '#d4af37', fontSize: 18, fontWeight: '800' },
  doneBox: { alignItems: 'center', paddingVertical: 24 },
  doneText: { color: '#f8f9fa', fontSize: 18, fontWeight: '700', marginTop: 8 },
  againBtn: {
    marginTop: 14, paddingHorizontal: 22, paddingVertical: 10, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.4)',
  },
  againText: { color: '#d4af37', fontWeight: '700' },
});

export default AdhkarMode;
