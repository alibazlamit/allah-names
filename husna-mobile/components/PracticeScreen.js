import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import MemorizeMode from './MemorizeMode';
import QuizMode from './QuizMode';
import ReviewCard from './ReviewCard';
import AyahQuizCard from './AyahQuizCard';

const LaunchCard = ({ icon, title, line, onPress }) => (
  <TouchableOpacity style={styles.launch} onPress={onPress} activeOpacity={0.8}>
    <View style={styles.launchIcon}>
      <Ionicons name={icon} size={26} color="#d4af37" />
    </View>
    <View style={styles.launchBody}>
      <Text style={styles.launchTitle}>{title}</Text>
      <Text style={styles.launchLine}>{line}</Text>
    </View>
    <Ionicons name="chevron-forward" size={22} color="#b0b3b8" />
  </TouchableOpacity>
);

const PracticeScreen = ({ isActive, onShowHelp, onMemorizeComplete, onQuizComplete }) => {
  const { t } = useTranslation();
  const [sub, setSub] = useState('hub');

  return (
    <View style={styles.container}>
      <View style={[styles.fill, { display: sub === 'hub' ? 'flex' : 'none' }]}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>{t('practice.title')}</Text>
          <ReviewCard key={isActive && sub === 'hub' ? 'on' : 'off'} />
          <AyahQuizCard />
          <LaunchCard icon="bulb-outline" title={t('practice.quizTitle')} line={t('practice.quizLine')} onPress={() => setSub('quiz')} />
          <LaunchCard icon="flash-outline" title={t('practice.memorizeTitle')} line={t('practice.memorizeLine')} onPress={() => setSub('memorize')} />
        </ScrollView>
      </View>

      <View style={[styles.fill, { display: sub === 'memorize' ? 'flex' : 'none' }]}>
        <MemorizeMode isActive={isActive && sub === 'memorize'} onShowHelp={onShowHelp} onComplete={onMemorizeComplete} />
      </View>

      <View style={[styles.fill, { display: sub === 'quiz' ? 'flex' : 'none' }]}>
        <QuizMode isActive={isActive && sub === 'quiz'} onQuizComplete={onQuizComplete} />
      </View>

      {sub !== 'hub' && (
        <TouchableOpacity style={styles.back} onPress={() => setSub('hub')}>
          <Ionicons name="chevron-back" size={20} color="#d4af37" />
          <Text style={styles.backText}>{t('practice.title')}</Text>
        </TouchableOpacity>
      )}

      {__DEV__ && sub === 'memorize' && (
        <TouchableOpacity style={styles.dev} onPress={() => onMemorizeComplete(120)}>
          <Text style={styles.devText}>Test Oath</Text>
        </TouchableOpacity>
      )}
      {__DEV__ && sub === 'quiz' && (
        <TouchableOpacity style={styles.dev} onPress={() => onQuizComplete({ score: 42, timeTaken: 185 })}>
          <Text style={styles.devText}>Test Quiz HoF</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  fill: { flex: 1 },
  content: { paddingTop: 20, paddingHorizontal: 15, paddingBottom: 220 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#f8f9fa', marginBottom: 16, paddingHorizontal: 5 },
  launch: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 18, marginBottom: 15,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  launchIcon: {
    width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(212,175,55,0.12)', marginRight: 14,
  },
  launchBody: { flex: 1 },
  launchTitle: { color: '#f8f9fa', fontSize: 17, fontWeight: '700' },
  launchLine: { color: '#b0b3b8', fontSize: 13, marginTop: 3 },
  back: {
    position: 'absolute', bottom: 105, alignSelf: 'center', flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(25,30,28,0.95)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.3)', zIndex: 20,
  },
  backText: { color: '#d4af37', fontWeight: '700', marginLeft: 4, fontSize: 13 },
  dev: {
    position: 'absolute', top: 10, left: 20, backgroundColor: '#d4af37',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15, zIndex: 999,
  },
  devText: { color: '#000', fontSize: 11, fontWeight: 'bold' },
});

export default PracticeScreen;
