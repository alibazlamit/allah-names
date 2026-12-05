import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import namesData from '../data/names.json';
import NameOfTheDayCard from './NameOfTheDayCard';
import NameDetailModal from './NameDetailModal';
import ReviewCard from './ReviewCard';
import PlanCard from './PlanCard';
import { ADHKAR_MOMENTS } from './AdhkarMode';
import { getAdhkarProgress } from '../utils/adhkarStore';
import NotificationSettings from './NotificationSettings';
import { KINDS, anyOn } from '../utils/notifLogic';
import {
  notificationsSupported, getNotifSettings, refreshNotifications, wasNotifPrompted, markNotifPrompted,
} from '../utils/notifications';
import { getStreak } from '../utils/streak';

const NOTIF_KINDS = KINDS.filter(k => (k !== 'morning' && k !== 'evening') || ADHKAR_MOMENTS.includes(k));

const MOMENT_ICONS = {
  morning: 'sunny-outline',
  evening: 'moon-outline',
  before_prayer: 'water-outline',
  after_prayer: 'hand-left-outline',
};

const AdhkarRow = ({ refreshKey, onOpen }) => {
  const { t } = useTranslation();
  const [completed, setCompleted] = useState([]);

  useEffect(() => {
    getAdhkarProgress().then(p => setCompleted(p.completed));
  }, [refreshKey]);

  if (ADHKAR_MOMENTS.length === 0) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{t('adhkar.title')}</Text>
      <View style={styles.momentRow}>
        {ADHKAR_MOMENTS.map(m => {
          const done = completed.includes(m);
          return (
            <TouchableOpacity key={m} style={[styles.moment, done && styles.momentDone]} onPress={() => onOpen(m)} activeOpacity={0.8}>
              <Ionicons name={done ? 'checkmark-circle' : MOMENT_ICONS[m]} size={24} color="#d4af37" />
              <Text style={styles.momentText} numberOfLines={2}>{t(`adhkar.${m}`)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const TodayScreen = ({ isActive, onOpenAdhkar, onShowHelp, onShowLang }) => {
  const { t } = useTranslation();
  const [selectedName, setSelectedName] = useState(null);
  const [visit, setVisit] = useState(0);

  const [notifOpen, setNotifOpen] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    if (isActive) setVisit(v => v + 1);
  }, [isActive]);

  useEffect(() => {
    if (!notificationsSupported) return;
    refreshNotifications(t, NOTIF_KINDS);
    Promise.all([wasNotifPrompted(), getNotifSettings(), getStreak()]).then(([prompted, settings, streak]) => {
      setShowPrompt(!prompted && !anyOn(settings) && streak.count > 0);
    });
  }, [visit]);

  const dismissPrompt = () => {
    setShowPrompt(false);
    markNotifPrompted();
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('today.title')}</Text>
          <View style={styles.headerBtns}>
            {notificationsSupported && (
              <TouchableOpacity style={styles.iconBtn} onPress={() => setNotifOpen(true)}>
                <Ionicons name="notifications-outline" size={24} color="#d4af37" />
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.iconBtn} onPress={onShowHelp}>
              <Ionicons name="help-circle-outline" size={24} color="#d4af37" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={onShowLang}>
              <Ionicons name="globe-outline" size={24} color="#d4af37" />
            </TouchableOpacity>
          </View>
        </View>
        {showPrompt && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('notif.promptTitle')}</Text>
            <Text style={styles.promptLine}>{t('notif.promptLine')}</Text>
            <View style={styles.promptRow}>
              <TouchableOpacity style={styles.promptPrimary} onPress={() => { dismissPrompt(); setNotifOpen(true); }}>
                <Text style={styles.promptPrimaryText}>{t('notif.choose')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.promptSecondary} onPress={dismissPrompt}>
                <Text style={styles.promptSecondaryText}>{t('notif.notNow')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        <NameOfTheDayCard key={`name-${visit}`} onOpenName={setSelectedName} />
        <AdhkarRow refreshKey={visit} onOpen={onOpenAdhkar} />
        <ReviewCard key={`review-${visit}`} onChanged={() => setVisit(v => v + 1)} />
        <PlanCard key={`plan-${visit}`} onOpenName={setSelectedName} />
      </ScrollView>
      <NotificationSettings visible={notifOpen} kinds={NOTIF_KINDS} onClose={() => setNotifOpen(false)} />
      <NameDetailModal
        name={selectedName}
        onClose={() => setSelectedName(null)}
        onScrollToName={id => setSelectedName(namesData.find(n => n.id === id) || null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 20, paddingHorizontal: 15, paddingBottom: 220 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingHorizontal: 5 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#f8f9fa' },
  headerBtns: { flexDirection: 'row', gap: 10 },
  iconBtn: { padding: 8, backgroundColor: 'rgba(212,175,55,0.1)', borderRadius: 20 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 18, marginBottom: 15,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  cardTitle: { color: '#d4af37', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 12 },
  momentRow: { flexDirection: 'row', gap: 8 },
  moment: {
    flex: 1, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4, borderRadius: 14,
    backgroundColor: 'rgba(212,175,55,0.08)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  promptLine: { color: '#f8f9fa', fontSize: 15 },
  promptRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  promptPrimary: { flex: 1, backgroundColor: '#d4af37', paddingVertical: 12, borderRadius: 22, alignItems: 'center' },
  promptPrimaryText: { color: '#121212', fontWeight: '800', fontSize: 15 },
  promptSecondary: {
    flex: 1, paddingVertical: 11, borderRadius: 22, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.4)',
  },
  promptSecondaryText: { color: '#d4af37', fontWeight: '700' },
  momentDone: { backgroundColor: 'rgba(212,175,55,0.2)' },
  momentText: { color: '#f8f9fa', fontSize: 11, fontWeight: '600', marginTop: 6, textAlign: 'center' },
});

export default TodayScreen;
