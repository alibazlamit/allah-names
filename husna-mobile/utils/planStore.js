import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@plan30';

export async function getPlan() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

export async function savePlan(plan) {
  try {
    if (plan) await AsyncStorage.setItem(KEY, JSON.stringify(plan));
    else await AsyncStorage.removeItem(KEY);
  } catch (_) {}
}
