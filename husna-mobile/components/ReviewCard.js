import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import namesData from '../data/names.json';
import ReviewSession from './ReviewSession';
import { buildSession, answer, recordIntroduced } from '../utils/reviewLogic';
import { getReviewState, saveReviewState, getIntroduced, saveIntroduced } from '../utils/reviewStore';
import { markTodayDone } from '../utils/streak';
import { localDayString } from '../utils/streakLogic';

const ALL_IDS = namesData.map(n => n.id);

const ReviewCard = ({ onChanged }) => {
  const { t } = useTranslation();
  const [state, setState] = useState({});
  const [introduced, setIntroduced] = useState(null);
  const [activeSession, setActiveSession] = useState(null);

  useEffect(() => {
    getReviewState().then(setState);
    getIntroduced().then(setIntroduced);
  }, []);

  const today = localDayString(new Date());
  const session = useMemo(() => buildSession(state, ALL_IDS, today, introduced), [state, introduced, today]);

  const handleAnswer = useCallback((id, correct) => {
    if (activeSession && activeSession.fresh.includes(id)) {
      setIntroduced(prev => {
        const next = recordIntroduced(prev, localDayString(new Date()), 1);
        saveIntroduced(next);
        return next;
      });
    }
    setState(prev => {
      const next = answer(prev, id, correct, localDayString(new Date()));
      saveReviewState(next);
      return next;
    });
  }, [activeSession]);

  const handleFinish = useCallback(() => {
    markTodayDone().then(() => onChanged && onChanged());
  }, [onChanged]);

  const hasWork = session.queue.length > 0;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('review.title')}</Text>

      <Text style={styles.line}>
        {hasWork
          ? t('review.dueLine', { due: session.due.length, fresh: session.fresh.length })
          : t('review.nothingDue')}
      </Text>
      {hasWork && (
        <TouchableOpacity style={styles.startBtn} onPress={() => setActiveSession(session)}>
          <Text style={styles.startText}>{t('review.start')}</Text>
        </TouchableOpacity>
      )}

      <ReviewSession
        visible={!!activeSession}
        session={activeSession}
        onAnswer={handleAnswer}
        onFinish={handleFinish}
        onClose={() => setActiveSession(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 18, marginBottom: 15,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  title: { color: '#d4af37', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2 },
  line: { color: '#f8f9fa', fontSize: 17, fontWeight: '600', marginTop: 10 },
  startBtn: { marginTop: 12, backgroundColor: '#d4af37', paddingVertical: 12, borderRadius: 22, alignItems: 'center' },
  startText: { color: '#121212', fontWeight: '800', fontSize: 15 },
});

export default ReviewCard;
