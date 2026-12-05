import React, { useState, useEffect, useCallback } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { KINDS, setKind, shiftTime, formatTime } from '../utils/notifLogic';
import { getNotifSettings, saveNotifSettings, requestNotifPermission } from '../utils/notifications';

const ICONS = {
  name: 'sparkles-outline',
  morning: 'sunny-outline',
  evening: 'moon-outline',
  plan: 'calendar-outline',
  streak: 'flame-outline',
};
const STEP = 30;

const NotificationSettings = ({ visible, kinds = KINDS, onClose }) => {
  const { t } = useTranslation();
  const [settings, setSettings] = useState(null);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (visible) {
      setDenied(false);
      getNotifSettings().then(setSettings);
    }
  }, [visible]);

  const apply = useCallback((next) => {
    setSettings(next);
    saveNotifSettings(next, t, kinds);
  }, [t, kinds]);

  const toggle = useCallback(async (kind, on) => {
    if (on && !(await requestNotifPermission())) {
      setDenied(true);
      return;
    }
    setDenied(false);
    apply(setKind(settings, kind, { on }));
  }, [settings, apply]);

  if (!visible) return null;

  return (
    <Modal visible transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>{t('notif.title')}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#b0b3b8" />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.intro}>{t('notif.intro')}</Text>
            {denied && <Text style={styles.denied}>{t('notif.denied')}</Text>}
            {!!settings && kinds.map(kind => {
              const entry = settings[kind];
              return (
                <View key={kind} style={styles.row}>
                  <View style={styles.rowTop}>
                    <Ionicons name={ICONS[kind]} size={22} color="#d4af37" />
                    <View style={styles.rowText}>
                      <Text style={styles.label}>{t(`notif.kinds.${kind}.label`)}</Text>
                      <Text style={styles.line}>{t(`notif.kinds.${kind}.line`)}</Text>
                    </View>
                    <Switch
                      value={entry.on}
                      onValueChange={on => toggle(kind, on)}
                      trackColor={{ false: '#3a3a3a', true: 'rgba(212,175,55,0.6)' }}
                      thumbColor={entry.on ? '#d4af37' : '#888'}
                    />
                  </View>
                  {entry.on && (
                    <View style={styles.timeRow}>
                      <TouchableOpacity style={styles.timeBtn} onPress={() => apply(setKind(settings, kind, shiftTime(entry, -STEP)))}>
                        <Ionicons name="remove" size={18} color="#d4af37" />
                      </TouchableOpacity>
                      <Text style={styles.time}>{formatTime(entry)}</Text>
                      <TouchableOpacity style={styles.timeBtn} onPress={() => apply(setKind(settings, kind, shiftTime(entry, STEP)))}>
                        <Ionicons name="add" size={18} color="#d4af37" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  sheet: {
    width: '100%', maxWidth: 560, alignSelf: 'center',
    maxHeight: '88%', backgroundColor: '#1E1E1E', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderWidth: 1, borderBottomWidth: 0, borderColor: 'rgba(212,175,55,0.3)', paddingBottom: 30,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { color: '#f8f9fa', fontSize: 20, fontWeight: 'bold' },
  closeBtn: {
    width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  body: { paddingHorizontal: 16, paddingBottom: 30 },
  intro: { color: '#b0b3b8', fontSize: 14, marginBottom: 12 },
  denied: { color: '#ff6b6b', fontSize: 13, marginBottom: 12 },
  row: {
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.2)',
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1 },
  label: { color: '#f8f9fa', fontSize: 16, fontWeight: '700' },
  line: { color: '#b0b3b8', fontSize: 13, marginTop: 2 },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 12 },
  timeBtn: {
    width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.4)',
  },
  time: { color: '#f8f9fa', fontSize: 20, fontWeight: '700', minWidth: 70, textAlign: 'center' },
});

export default NotificationSettings;
