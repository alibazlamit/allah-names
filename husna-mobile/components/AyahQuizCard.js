import React, { useState, useMemo } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import namesData from '../data/names.json';
import ayatData from '../data/ayat.json';
import { SHOW_UNVERIFIED } from '../utils/showUnverified';
import { buildAyahQuestions, ayahTranslation } from '../utils/ayahLogic';
import { markTodayDone } from '../utils/streak';

const ALL_IDS = namesData.map(n => n.id);
const nameOf = id => namesData.find(n => n.id === id);
const MIN_QUESTIONS = 4;
const AVAILABLE = buildAyahQuestions(ayatData.items, ALL_IDS, SHOW_UNVERIFIED, MIN_QUESTIONS).length >= MIN_QUESTIONS;

const AyahQuizCard = () => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);

  const q = questions && questions[index];
  const translation = useMemo(() => (q ? ayahTranslation(q.item, lang, SHOW_UNVERIFIED) : null), [q, lang]);

  if (!AVAILABLE) return null;

  const start = () => {
    setQuestions(buildAyahQuestions(ayatData.items, ALL_IDS, SHOW_UNVERIFIED, 10));
    setIndex(0);
    setPicked(null);
    setScore(0);
  };

  const choose = (id) => {
    if (picked !== null) return;
    setPicked(id);
    if (id === q.answer) setScore(s => s + 1);
  };

  const next = () => {
    setPicked(null);
    if (index + 1 >= questions.length) markTodayDone();
    setIndex(index + 1);
  };

  const finished = questions && index >= questions.length;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.body}>
          <Text style={styles.title}>{t('ayah.quizTitle')}</Text>
          <Text style={styles.line}>{t('ayah.quizLine')}</Text>
        </View>
        <TouchableOpacity style={styles.startBtn} onPress={start}>
          <Text style={styles.startText}>{t('review.start')}</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={!!questions} transparent animationType="slide" statusBarTranslucent onRequestClose={() => setQuestions(null)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Text style={styles.headerText}>{questions && !finished ? `${index + 1} / ${questions.length}` : ''}</Text>
              <TouchableOpacity onPress={() => setQuestions(null)} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color="#b0b3b8" />
              </TouchableOpacity>
            </View>
            {finished && (
              <View style={styles.center}>
                <Ionicons name="checkmark-circle" size={64} color="#d4af37" />
                <Text style={styles.doneTitle}>{t('review.doneLine', { correct: score, total: questions.length })}</Text>
                <TouchableOpacity style={styles.primaryBtn} onPress={() => setQuestions(null)}>
                  <Text style={styles.primaryBtnText}>{t('review.close')}</Text>
                </TouchableOpacity>
              </View>
            )}
            {q && (
              <ScrollView contentContainerStyle={styles.questionWrap}>
                <Text style={styles.tag}>{t('ayah.question')}</Text>
                <Text style={styles.arabic}>{q.item.arabic}</Text>
                {!!translation && <Text style={styles.translation}>{translation.text}</Text>}
                <Text style={styles.reference}>{t('ayah.reference', { ref: q.item.reference })} · {t('ayah.credit')}</Text>
                {q.options.map(id => {
                  const n = nameOf(id);
                  const state = picked === null ? null : id === q.answer ? 'right' : id === picked ? 'wrong' : null;
                  return (
                    <TouchableOpacity
                      key={id}
                      style={[styles.option, state === 'right' && styles.optionRight, state === 'wrong' && styles.optionWrong]}
                      onPress={() => choose(id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.optionArabic}>{n.arabic}</Text>
                      <Text style={styles.optionText}>{n.transliteration}</Text>
                    </TouchableOpacity>
                  );
                })}
                {picked !== null && (
                  <TouchableOpacity style={styles.primaryBtn} onPress={next}>
                    <Text style={styles.primaryBtnText}>{t('review.next')}</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 18, marginBottom: 15,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  body: { flex: 1, marginRight: 12 },
  title: { color: '#d4af37', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2 },
  line: { color: '#f8f9fa', fontSize: 15, marginTop: 6 },
  startBtn: { backgroundColor: '#d4af37', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  startText: { color: '#121212', fontWeight: '800' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  sheet: {
    width: '100%', maxWidth: 560, alignSelf: 'center',
    height: '92%', backgroundColor: '#1E1E1E', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderWidth: 1, borderBottomWidth: 0, borderColor: 'rgba(212,175,55,0.3)', paddingBottom: 30,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  headerText: { color: '#b0b3b8', fontWeight: '700' },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  questionWrap: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40 },
  tag: { color: '#d4af37', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 14, textAlign: 'center' },
  arabic: { fontSize: 26, lineHeight: 50, color: '#f8f9fa', textAlign: 'right', writingDirection: 'rtl' },
  translation: { fontSize: 15, lineHeight: 23, color: '#d0d3d8', marginTop: 12 },
  reference: { fontSize: 11, color: 'rgba(176,179,184,0.7)', marginTop: 10, marginBottom: 16 },
  option: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 14, borderRadius: 14, marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  optionRight: { backgroundColor: 'rgba(76,175,80,0.25)', borderColor: '#4caf50' },
  optionWrong: { backgroundColor: 'rgba(244,67,54,0.2)', borderColor: '#f44336' },
  optionArabic: { color: '#d4af37', fontSize: 22 },
  optionText: { color: '#f8f9fa', fontSize: 15 },
  primaryBtn: { marginTop: 14, backgroundColor: '#d4af37', paddingHorizontal: 40, paddingVertical: 14, borderRadius: 24, alignSelf: 'center' },
  primaryBtnText: { color: '#121212', fontWeight: '800', fontSize: 16 },
  doneTitle: { color: '#f8f9fa', fontSize: 22, fontWeight: 'bold', marginTop: 14, marginBottom: 20 },
});

export default AyahQuizCard;
