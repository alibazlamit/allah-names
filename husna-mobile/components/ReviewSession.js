import React, { useState, useMemo, useEffect } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import namesData from '../data/names.json';
import { getGloss } from '../utils/glosses';
import { buildOptions } from '../utils/reviewLogic';

const ALL_IDS = namesData.map(n => n.id);
const nameOf = id => namesData.find(n => n.id === id);

const ReviewSession = ({ visible, session, onAnswer, onFinish, onClose }) => {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);

  const steps = useMemo(() => {
    if (!session) return [];
    return [
      ...session.fresh.map(id => ({ type: 'intro', id })),
      ...session.queue.map(id => ({ type: 'question', id, options: buildOptions(id, ALL_IDS) })),
    ];
  }, [session]);

  useEffect(() => {
    if (visible) {
      setIndex(0);
      setPicked(null);
      setCorrectCount(0);
    }
  }, [visible, session]);

  if (!visible || !session) return null;

  const step = steps[index];
  const finished = index >= steps.length;
  const total = session.queue.length;

  const next = () => {
    setPicked(null);
    const nextIndex = index + 1;
    setIndex(nextIndex);
    if (nextIndex >= steps.length) onFinish();
  };

  const choose = (optionId) => {
    if (picked !== null) return;
    const correct = optionId === step.id;
    setPicked(optionId);
    if (correct) setCorrectCount(c => c + 1);
    onAnswer(step.id, correct);
  };

  let body;
  if (finished) {
    body = (
      <View style={styles.center}>
        <Ionicons name="checkmark-circle" size={64} color="#d4af37" />
        <Text style={styles.doneTitle}>{t('review.doneTitle')}</Text>
        <Text style={styles.doneLine}>{t('review.doneLine', { correct: correctCount, total })}</Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={onClose}>
          <Text style={styles.primaryBtnText}>{t('review.close')}</Text>
        </TouchableOpacity>
      </View>
    );
  } else {
    const name = nameOf(step.id);
    if (step.type === 'intro') {
      body = (
        <View style={styles.center}>
          <Text style={styles.tag}>{t('review.newName')}</Text>
          <Text style={styles.arabic}>{name.arabic}</Text>
          <Text style={styles.translit}>{name.transliteration}</Text>
          <Text style={styles.meaning}>{getGloss(lang, name.id)}</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={next}>
            <Text style={styles.primaryBtnText}>{t('review.next')}</Text>
          </TouchableOpacity>
        </View>
      );
    } else {
      body = (
        <ScrollView contentContainerStyle={styles.questionWrap}>
          <Text style={styles.tag}>{t('review.question')}</Text>
          <Text style={styles.arabic}>{name.arabic}</Text>
          <Text style={styles.translit}>{name.transliteration}</Text>
          {step.options.map(optionId => {
            const isAnswer = optionId === step.id;
            const state = picked === null ? null : isAnswer ? 'right' : optionId === picked ? 'wrong' : null;
            return (
              <TouchableOpacity
                key={optionId}
                style={[styles.option, state === 'right' && styles.optionRight, state === 'wrong' && styles.optionWrong]}
                onPress={() => choose(optionId)}
                activeOpacity={0.8}
              >
                <Text style={styles.optionText}>{getGloss(lang, optionId)}</Text>
              </TouchableOpacity>
            );
          })}
          {picked !== null && (
            <TouchableOpacity style={styles.primaryBtn} onPress={next}>
              <Text style={styles.primaryBtnText}>{t('review.next')}</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      );
    }
  }

  return (
    <Modal visible transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.headerText}>
              {finished ? '' : `${Math.min(index + 1, steps.length)} / ${steps.length}`}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#b0b3b8" />
            </TouchableOpacity>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${steps.length ? (Math.min(index, steps.length) / steps.length) * 100 : 0}%` }]} />
          </View>
          {body}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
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
  barTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.08)', marginHorizontal: 16, borderRadius: 3 },
  barFill: { height: 6, backgroundColor: '#d4af37', borderRadius: 3 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  questionWrap: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 24, paddingBottom: 40 },
  tag: { color: '#d4af37', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 14 },
  arabic: { fontSize: 54, color: '#d4af37', textAlign: 'center', marginBottom: 10 },
  translit: { fontSize: 20, fontWeight: '600', color: '#f8f9fa', marginBottom: 18 },
  meaning: { fontSize: 18, color: '#d0d3d8', textAlign: 'center', marginBottom: 28 },
  option: {
    width: '100%', padding: 16, borderRadius: 14, marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  optionRight: { backgroundColor: 'rgba(76,175,80,0.25)', borderColor: '#4caf50' },
  optionWrong: { backgroundColor: 'rgba(244,67,54,0.2)', borderColor: '#f44336' },
  optionText: { color: '#f8f9fa', fontSize: 16, textAlign: 'center' },
  primaryBtn: { marginTop: 14, backgroundColor: '#d4af37', paddingHorizontal: 40, paddingVertical: 14, borderRadius: 24 },
  primaryBtnText: { color: '#121212', fontWeight: '800', fontSize: 16 },
  doneTitle: { color: '#f8f9fa', fontSize: 24, fontWeight: 'bold', marginTop: 14 },
  doneLine: { color: '#b0b3b8', fontSize: 16, marginTop: 6, marginBottom: 20 },
});

export default ReviewSession;
