import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import namesData from '../data/names.json';
import { KINDS, TARGETS, normalise, planNotifications } from './notifLogic';
import { getStreak } from './streak';
import { localDayString } from './streakLogic';

const SETTINGS_KEY = '@notif_settings';
const LEGACY_KEY = '@reminder_enabled';
const PROMPTED_KEY = '@notif_prompted';

export const notificationsSupported = true;

const api = () => require('expo-notifications');

export function initNotifications() {
  try {
    api().setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
      }),
    });
  } catch (_) {}
}

export async function getNotifSettings() {
  try {
    const [raw, legacy] = await Promise.all([AsyncStorage.getItem(SETTINGS_KEY), AsyncStorage.getItem(LEGACY_KEY)]);
    return normalise(raw ? JSON.parse(raw) : null, legacy === 'true');
  } catch (_) {
    return normalise(null, false);
  }
}

export async function requestNotifPermission() {
  try {
    return (await api().requestPermissionsAsync()).status === 'granted';
  } catch (_) {
    return false;
  }
}

async function schedule(settings, t, kinds) {
  const N = api();
  const streak = await getStreak();
  const now = new Date();
  const planned = planNotifications(settings, now, { doneToday: streak.lastDay === localDayString(now), kinds });
  await N.cancelAllScheduledNotificationsAsync();
  if (Platform.OS === 'android') {
    for (const kind of new Set(planned.map(p => p.kind))) {
      await N.setNotificationChannelAsync(kind, {
        name: t(`notif.kinds.${kind}.label`),
        importance: N.AndroidImportance.DEFAULT,
      });
    }
  }
  for (const p of planned) {
    const name = p.nameId ? namesData.find(n => n.id === p.nameId) : null;
    await N.scheduleNotificationAsync({
      content: {
        title: t(`notif.kinds.${p.kind}.title`),
        body: t(`notif.kinds.${p.kind}.body`, { name: name ? name.transliteration : '' }),
        data: TARGETS[p.kind],
      },
      trigger: p.daily
        ? { type: N.SchedulableTriggerInputTypes.DAILY, hour: p.daily.hour, minute: p.daily.minute, channelId: p.kind }
        : { type: N.SchedulableTriggerInputTypes.DATE, date: p.at, channelId: p.kind },
    });
  }
}

export async function saveNotifSettings(settings, t, kinds = KINDS) {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    await schedule(settings, t, kinds);
    return true;
  } catch (_) {
    return false;
  }
}

export async function refreshNotifications(t, kinds = KINDS) {
  try {
    const settings = await getNotifSettings();
    if (!KINDS.some(k => settings[k].on)) return;
    await schedule(settings, t, kinds);
  } catch (_) {}
}

export async function wasNotifPrompted() {
  try {
    return (await AsyncStorage.getItem(PROMPTED_KEY)) === 'true';
  } catch (_) {
    return true;
  }
}

export async function markNotifPrompted() {
  try {
    await AsyncStorage.setItem(PROMPTED_KEY, 'true');
  } catch (_) {}
}

export function onNotificationOpened(handler) {
  try {
    const N = api();
    N.getLastNotificationResponseAsync()
      .then(r => { if (r) handler(r.notification.request.content.data || {}); })
      .catch(() => {});
    const sub = N.addNotificationResponseReceivedListener(r => handler(r.notification.request.content.data || {}));
    return () => sub.remove();
  } catch (_) {
    return () => {};
  }
}
