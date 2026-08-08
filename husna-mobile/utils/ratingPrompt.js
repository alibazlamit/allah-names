import { Platform, Linking } from 'react-native';
import * as StoreReview from 'expo-store-review';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STATE_KEY = '@rating_state';
const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_ASKS = 5;
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.alibazlamit.husnamobile';
const MARKET_URL = 'market://details?id=com.alibazlamit.husnamobile';
const APP_STORE_ID = '6799417808';
const APP_STORE_URL = APP_STORE_ID
  ? `https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`
  : null;

let showPromptHandler = null;

export function setRatingPromptHandler(fn) {
  showPromptHandler = fn;
}

async function getState() {
  try {
    const raw = await AsyncStorage.getItem(STATE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { status: 'pending', lastAsked: null, askCount: 0 };
}

async function setState(state) {
  try {
    await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch (_) {}
}

export async function maybeAskForRating() {
  try {
    if (!showPromptHandler) return;
    const state = await getState();
    if (state.status !== 'pending') return;
    if (state.askCount >= MAX_ASKS) return;
    if (state.lastAsked && Date.now() - state.lastAsked < COOLDOWN_MS) return;
    await setState({ ...state, lastAsked: Date.now(), askCount: state.askCount + 1 });
    showPromptHandler();
  } catch (_) {}
}

export async function rateApp() {
  try {
    if (Platform.OS !== 'web') {
      const available = await StoreReview.isAvailableAsync();
      const hasAction = await StoreReview.hasAction();
      if (available && hasAction) {
        await StoreReview.requestReview();
        return;
      }
    }
  } catch (_) {}
  try {
    if (Platform.OS === 'web') {
      window.open(PLAY_STORE_URL, '_blank');
    } else if (Platform.OS === 'ios') {
      if (APP_STORE_URL) await Linking.openURL(APP_STORE_URL);
    } else {
      await Linking.openURL(MARKET_URL).catch(() => Linking.openURL(PLAY_STORE_URL));
    }
  } catch (_) {}
}

export async function markRated() {
  const state = await getState();
  await setState({ ...state, status: 'rated' });
}

export async function markDeclined() {
  const state = await getState();
  await setState({ ...state, status: 'declined' });
}
