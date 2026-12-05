import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import namesData from '../data/names.json';
import { PLAN_DAYS, planStatus, startPlan, markDayDone } from '../utils/planLogic';
import { getPlan, savePlan } from '../utils/planStore';
import { markTodayDone } from '../utils/streak';
import { localDayString } from '../utils/streakLogic';

const PlanCard = ({ onOpenName }) => {
  const { t } = useTranslation();
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    getPlan().then(setPlan);
  }, []);

  const today = localDayString(new Date());
  const status = planStatus(plan, today);

  const update = useCallback((next) => {
    setPlan(next);
    savePlan(next);
  }, []);

  const finishDay = useCallback(() => {
    update(markDayDone(plan, localDayString(new Date())));
    markTodayDone();
  }, [plan, update]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('plan.title')}</Text>

      {status.state === 'not_started' && (
        <View>
          <Text style={styles.line}>{t('plan.intro')}</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => update(startPlan(today))}>
            <Text style={styles.primaryText}>{t('plan.start')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {status.state === 'active' && (
        <View>
          <Text style={styles.line}>{t('plan.day', { day: status.day, total: PLAN_DAYS })}</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${(status.daysDone / PLAN_DAYS) * 100}%` }]} />
          </View>
          <View style={styles.chips}>
            {status.ids.map(id => {
              const name = namesData.find(n => n.id === id);
              return (
                <TouchableOpacity key={id} style={styles.chip} onPress={() => onOpenName(name)}>
                  <Text style={styles.chipArabic}>{name.arabic}</Text>
                  <Text style={styles.chipText}>{name.transliteration}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {status.doneToday ? (
            <View style={styles.doneRow}>
              <Ionicons name="checkmark-circle" size={20} color="#d4af37" />
              <Text style={styles.doneText}>{t('plan.doneToday')}</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.primaryBtn} onPress={finishDay}>
              <Text style={styles.primaryText}>{t('plan.markDone')}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {status.state === 'finished' && (
        <View>
          <Text style={styles.line}>{t('plan.finished', { done: status.daysDone, total: PLAN_DAYS })}</Text>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => update(startPlan(today))}>
            <Text style={styles.secondaryText}>{t('plan.restart')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 18, marginBottom: 15,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  title: { color: '#d4af37', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2 },
  line: { color: '#f8f9fa', fontSize: 15, marginTop: 8 },
  barTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, marginTop: 10 },
  barFill: { height: 6, backgroundColor: '#d4af37', borderRadius: 3 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: {
    alignItems: 'center', backgroundColor: 'rgba(212,175,55,0.12)', paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 14, borderWidth: 1, borderColor: 'rgba(212,175,55,0.25)',
  },
  chipArabic: { color: '#d4af37', fontSize: 20 },
  chipText: { color: '#f8f9fa', fontSize: 12, marginTop: 2 },
  primaryBtn: { marginTop: 12, backgroundColor: '#d4af37', paddingVertical: 12, borderRadius: 22, alignItems: 'center' },
  primaryText: { color: '#121212', fontWeight: '800', fontSize: 15 },
  secondaryBtn: {
    marginTop: 12, paddingVertical: 10, borderRadius: 22, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.4)',
  },
  secondaryText: { color: '#d4af37', fontWeight: '700' },
  doneRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 6 },
  doneText: { color: '#f8f9fa', fontWeight: '600' },
});

export default PlanCard;
