import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import HallOfFame from './HallOfFame';
import FamilyGroupCard from './FamilyGroupCard';
import Dedication from './Dedication';

const CommunityScreen = ({ quizResult }) => {
  const { t } = useTranslation();
  const [segment, setSegment] = useState('hall');
  const [familyAvailable, setFamilyAvailable] = useState(false);

  useEffect(() => {
    if (quizResult) setSegment('hall');
  }, [quizResult]);

  const segments = ['hall', ...(familyAvailable ? ['family'] : []), 'about'];

  return (
    <View style={styles.container}>
      <View style={styles.segments}>
        {segments.map(s => (
          <TouchableOpacity key={s} style={[styles.segment, segment === s && styles.segmentOn]} onPress={() => setSegment(s)}>
            <Text style={[styles.segmentText, segment === s && styles.segmentTextOn]}>{t(`community.${s}`)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.fill, { display: segment === 'hall' ? 'flex' : 'none' }]}>
        <HallOfFame initialMode="leaderboard" quizResult={quizResult} initialSection={quizResult ? 'quiz' : 'memorize'} />
      </View>

      <View style={[styles.fill, { display: segment === 'family' ? 'flex' : 'none' }]}>
        <ScrollView contentContainerStyle={styles.familyContent}>
          <FamilyGroupCard onAvailability={setFamilyAvailable} />
        </ScrollView>
      </View>

      <View style={[styles.fill, { display: segment === 'about' ? 'flex' : 'none' }]}>
        <Dedication />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  fill: { flex: 1 },
  segments: {
    flexDirection: 'row', marginHorizontal: 15, marginTop: 16, marginBottom: 4, padding: 4,
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 22,
  },
  segment: { flex: 1, paddingVertical: 9, borderRadius: 18, alignItems: 'center' },
  segmentOn: { backgroundColor: '#d4af37' },
  segmentText: { color: '#b0b3b8', fontWeight: '700', fontSize: 13 },
  segmentTextOn: { color: '#121212' },
  familyContent: { paddingTop: 16, paddingHorizontal: 15, paddingBottom: 220 },
});

export default CommunityScreen;
