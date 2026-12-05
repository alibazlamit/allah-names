import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import namesData from '../data/names.json';
import {
  groupsAvailable, getSavedGroup, createGroup, joinGroup, reportProgress, leaveGroup,
} from '../utils/groupsApi';
import { getReviewState } from '../utils/reviewStore';
import { summary } from '../utils/reviewLogic';
import { getStreak } from '../utils/streak';
import { shareText } from '../utils/share';

const ALL_IDS = namesData.map(n => n.id);

const FamilyGroupCard = ({ onAvailability }) => {
  const { t } = useTranslation();
  const [available, setAvailable] = useState(false);
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [mode, setMode] = useState(null);
  const [displayName, setDisplayName] = useState('');
  const [groupName, setGroupName] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const sync = useCallback(async (saved) => {
    const [state, streak] = await Promise.all([getReviewState(), getStreak()]);
    const result = await reportProgress(saved.code, summary(state, ALL_IDS).mastered, streak.count);
    if (result.ok) setMembers(result.data.members);
    else if (result.status === 403) setGroup(null);
  }, []);

  useEffect(() => {
    (async () => {
      if (!(await groupsAvailable())) return;
      setAvailable(true);
      if (onAvailability) onAvailability(true);
      const savedName = await AsyncStorage.getItem('user_name');
      if (savedName) setDisplayName(savedName);
      const saved = await getSavedGroup();
      if (saved) {
        setGroup(saved);
        sync(saved);
      }
    })();
  }, [sync]);

  const submit = useCallback(async () => {
    const name = displayName.trim();
    if (!name || (mode === 'create' ? !groupName.trim() : !code.trim())) return;
    setBusy(true);
    setError('');
    try {
      const result = mode === 'create' ? await createGroup(groupName.trim(), name) : await joinGroup(code, name);
      if (result.ok) {
        const saved = { code: result.data.code, name: result.data.name };
        setGroup(saved);
        setMembers(result.data.members);
        setMode(null);
        sync(saved);
      } else {
        setError(result.status === 404 ? t('family.notFound') : result.status === 409 ? t('family.full') : t('family.failed'));
      }
    } catch (_) {
      setError(t('family.failed'));
    }
    setBusy(false);
  }, [mode, displayName, groupName, code, sync, t]);

  const leave = useCallback(async () => {
    setBusy(true);
    try { await leaveGroup(group.code); } catch (_) {}
    setGroup(null);
    setMembers([]);
    setBusy(false);
  }, [group]);

  if (!available) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t('family.title')}</Text>

      {!group && !mode && (
        <View>
          <Text style={styles.line}>{t('family.intro')}</Text>
          <View style={styles.row}>
            <TouchableOpacity style={[styles.primaryBtn, styles.half]} onPress={() => setMode('create')}>
              <Text style={styles.primaryText}>{t('family.create')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.secondaryBtn, styles.half]} onPress={() => setMode('join')}>
              <Text style={styles.secondaryText}>{t('family.join')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {!group && !!mode && (
        <View>
          <TextInput
            style={styles.input} value={displayName} onChangeText={setDisplayName} maxLength={30}
            placeholder={t('family.yourName')} placeholderTextColor="#777"
          />
          {mode === 'create' ? (
            <TextInput
              style={styles.input} value={groupName} onChangeText={setGroupName} maxLength={30}
              placeholder={t('family.groupName')} placeholderTextColor="#777"
            />
          ) : (
            <TextInput
              style={styles.input} value={code} onChangeText={setCode} maxLength={6} autoCapitalize="characters"
              placeholder={t('family.code')} placeholderTextColor="#777"
            />
          )}
          {!!error && <Text style={styles.error}>{error}</Text>}
          <View style={styles.row}>
            <TouchableOpacity style={[styles.primaryBtn, styles.half]} onPress={submit} disabled={busy}>
              {busy ? <ActivityIndicator color="#121212" /> : (
                <Text style={styles.primaryText}>{t(mode === 'create' ? 'family.create' : 'family.join')}</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={[styles.secondaryBtn, styles.half]} onPress={() => { setMode(null); setError(''); }}>
              <Text style={styles.secondaryText}>{t('family.cancel')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {!!group && (
        <View>
          <View style={styles.groupHeader}>
            <Text style={styles.groupName}>{group.name}</Text>
            <TouchableOpacity
              style={styles.codeBadge}
              onPress={() => shareText(t('family.invite', { name: group.name, code: group.code }))}
            >
              <Text style={styles.codeText}>{group.code}</Text>
              <Ionicons name="share-outline" size={14} color="#d4af37" />
            </TouchableOpacity>
          </View>
          {members.map((m, i) => (
            <View key={`${m.display_name}-${i}`} style={styles.member}>
              <Text style={styles.memberName} numberOfLines={1}>{m.display_name}</Text>
              <Text style={styles.memberStat}>🔥 {m.streak}</Text>
              <Text style={styles.memberStat}>{m.mastered}/99</Text>
            </View>
          ))}
          <TouchableOpacity onPress={leave} disabled={busy} style={styles.leaveBtn}>
            <Text style={styles.leaveText}>{t('family.leave')}</Text>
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
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  half: { flex: 1 },
  primaryBtn: { backgroundColor: '#d4af37', paddingVertical: 12, borderRadius: 22, alignItems: 'center' },
  primaryText: { color: '#121212', fontWeight: '800', fontSize: 15 },
  secondaryBtn: {
    paddingVertical: 11, borderRadius: 22, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.4)',
  },
  secondaryText: { color: '#d4af37', fontWeight: '700' },
  input: {
    marginTop: 10, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 11, color: '#f8f9fa', fontSize: 15,
  },
  error: { color: '#ff6b6b', marginTop: 8, fontSize: 13 },
  groupHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, marginBottom: 6 },
  groupName: { color: '#f8f9fa', fontSize: 18, fontWeight: '700', flex: 1 },
  codeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 14, borderWidth: 1, borderColor: 'rgba(212,175,55,0.3)',
  },
  codeText: { color: '#d4af37', fontWeight: '800', letterSpacing: 2 },
  member: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 9,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  memberName: { flex: 1, color: '#f8f9fa', fontSize: 15 },
  memberStat: { color: '#b0b3b8', fontSize: 14, marginLeft: 14, fontWeight: '600' },
  leaveBtn: { marginTop: 12, alignSelf: 'flex-start' },
  leaveText: { color: 'rgba(176,179,184,0.8)', fontSize: 13 },
});

export default FamilyGroupCard;
