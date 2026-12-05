import { resolveShowUnverified } from './contentGate';

export const SHOW_UNVERIFIED = resolveShowUnverified(
  process.env.EXPO_PUBLIC_SHOW_UNVERIFIED,
  typeof __DEV__ !== 'undefined' && __DEV__
);
