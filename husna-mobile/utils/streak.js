import AsyncStorage from '@react-native-async-storage/async-storage';
import { computeNext, localDayString } from './streakLogic';

const COUNT_KEY = '@streak_count';
const LAST_DAY_KEY = '@streak_last_day';

export async function getStreak() {
  try {
    const [count, lastDay] = await Promise.all([
      AsyncStorage.getItem(COUNT_KEY),
      AsyncStorage.getItem(LAST_DAY_KEY),
    ]);
    return { count: parseInt(count, 10) || 0, lastDay: lastDay || null };
  } catch (_) {
    return { count: 0, lastDay: null };
  }
}

export async function markTodayDone(date = new Date()) {
  const prev = await getStreak();
  const next = computeNext(prev.count, prev.lastDay, localDayString(date));
  try {
    await AsyncStorage.multiSet([
      [COUNT_KEY, String(next.count)],
      [LAST_DAY_KEY, next.lastDay],
    ]);
  } catch (_) {}
  return next.count;
}
