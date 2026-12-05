import { Share, Platform } from 'react-native';

export async function shareText(message) {
  if (Platform.OS === 'web') {
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ text: message });
        return 'shared';
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(message);
        return 'copied';
      }
    } catch (_) {}
    return 'failed';
  }
  try {
    await Share.share({ message });
    return 'shared';
  } catch (_) {
    return 'failed';
  }
}
