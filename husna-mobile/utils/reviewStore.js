import AsyncStorage from '@react-native-async-storage/async-storage';

const STATE_KEY = '@review_state';
const INTRO_KEY = '@review_introduced';

async function read(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

async function write(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (_) {}
}

export const getReviewState = () => read(STATE_KEY, {});
export const saveReviewState = state => write(STATE_KEY, state);
export const getIntroduced = () => read(INTRO_KEY, null);
export const saveIntroduced = value => write(INTRO_KEY, value);
