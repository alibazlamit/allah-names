if (process.env.EXPO_PUBLIC_SHOW_UNVERIFIED === '1') {
  console.error('EXPO_PUBLIC_SHOW_UNVERIFIED=1 is set. A release build must not show unverified religious content. Unset it and run again.');
  process.exit(1);
}
