import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadProgress } from './adhkarLogic';
import { localDayString } from './streakLogic';

const KEY = '@adhkar_progress';

export async function getAdhkarProgress(date = new Date()) {
  const today = localDayString(date);
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return loadProgress(raw ? JSON.parse(raw) : null, today);
  } catch (_) {
    return loadProgress(null, today);
  }
}

export async function saveAdhkarProgress(progress) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(progress));
  } catch (_) {}
}
