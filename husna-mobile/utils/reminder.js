import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import namesData from '../data/names.json';
import { upcomingReminders } from './reminderLogic';

const ENABLED_KEY = '@reminder_enabled';
const HOUR = 9;
const DAYS_AHEAD = 14;
const CHANNEL = 'daily';

export const remindersSupported = true;

function api() {
  return require('expo-notifications');
}

export async function isReminderEnabled() {
  try {
    return (await AsyncStorage.getItem(ENABLED_KEY)) === 'true';
  } catch (_) {
    return false;
  }
}

async function schedule(t) {
  const N = api();
  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync(CHANNEL, {
      name: t('review.reminder'),
      importance: N.AndroidImportance.DEFAULT,
    });
  }
  await N.cancelAllScheduledNotificationsAsync();
  for (const { at, nameId } of upcomingReminders(new Date(), DAYS_AHEAD, HOUR)) {
    const name = namesData.find(n => n.id === nameId);
    await N.scheduleNotificationAsync({
      content: {
        title: t('review.notifTitle'),
        body: t('review.notifBody', { name: name ? name.transliteration : '' }),
      },
      trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
    });
  }
}

export async function enableReminder(t) {
  try {
    const N = api();
    N.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
      }),
    });
    const { status } = await N.requestPermissionsAsync();
    if (status !== 'granted') return false;
    await schedule(t);
    await AsyncStorage.setItem(ENABLED_KEY, 'true');
    return true;
  } catch (_) {
    return false;
  }
}

export async function disableReminder() {
  try {
    await api().cancelAllScheduledNotificationsAsync();
  } catch (_) {}
  try {
    await AsyncStorage.setItem(ENABLED_KEY, 'false');
  } catch (_) {}
}

export async function refreshReminders(t) {
  if (!(await isReminderEnabled())) return;
  try {
    await schedule(t);
  } catch (_) {}
}
