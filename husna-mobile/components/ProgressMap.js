import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import namesData from '../data/names.json';
import { levelOf, summary } from '../utils/reviewLogic';
import { getReviewState } from '../utils/reviewStore';

const ALL_IDS = namesData.map(n => n.id);
const LEVEL_STYLES = ['tile0', 'tile1', 'tile2', 'tile3'];
const LEGEND = ['legendNew', 'legendLearning', 'legendKnown', 'legendMastered'];

const ProgressMap = ({ onOpenName, refreshKey }) => {
  const { t } = useTranslation();
  const [state, setState] = useState({});

  useEffect(() => {
    getReviewState().then(setState);
  }, [refreshKey]);

  const counts = useMemo(() => summary(state, ALL_IDS), [state]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('review.mapTitle', { n: counts.mastered })}</Text>
      <View style={styles.map}>
        {namesData.map(n => {
          const level = levelOf(state[n.id]);
          return (
            <TouchableOpacity key={n.id} style={styles.tileWrap} onPress={() => onOpenName(n)}>
              <View style={[styles.tile, styles[LEVEL_STYLES[level]]]}>
                <Text style={[styles.tileText, level === 3 && styles.tileTextDark]}>{n.id}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={styles.legend}>
        {LEGEND.map((key, i) => (
          <View key={key} style={styles.legendItem}>
            <View style={[styles.legendDot, styles[LEVEL_STYLES[i]]]} />
            <Text style={styles.legendText}>{t(`review.${key}`)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 18, marginBottom: 15,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  title: { color: '#d4af37', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 10 },
  map: { flexDirection: 'row', flexWrap: 'wrap' },
  tileWrap: { width: '9.09%', aspectRatio: 1, padding: 2 },
  tile: { flex: 1, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  tile0: { backgroundColor: 'rgba(255,255,255,0.07)' },
  tile1: { backgroundColor: 'rgba(212,175,55,0.25)' },
  tile2: { backgroundColor: 'rgba(212,175,55,0.55)' },
  tile3: { backgroundColor: '#d4af37' },
  tileText: { color: '#d0d3d8', fontSize: 9, fontWeight: '700' },
  tileTextDark: { color: '#121212' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center' },
  legendDot: { width: 10, height: 10, borderRadius: 3, marginRight: 5 },
  legendText: { color: '#b0b3b8', fontSize: 11 },
});

export default ProgressMap;
