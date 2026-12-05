import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import './i18n';
import App from './App';
import records from './data/legacyRecords.json';
import { canShow } from './utils/contentGate';
import { SHOW_UNVERIFIED } from './utils/showUnverified';

const ALL_SIGNED = records.items.every(r => !r.rejected && canShow(r.source, SHOW_UNVERIFIED));

const Awaiting = () => {
  const { t } = useTranslation();
  return (
    <View style={styles.box}>
      <Text style={styles.text}>{t('gate.awaiting', 'This content is being reviewed. Please check back soon.')}</Text>
    </View>
  );
};

const GatedRoot = () => (ALL_SIGNED ? <App /> : <Awaiting />);

const styles = StyleSheet.create({
  box: { flex: 1, backgroundColor: '#121212', alignItems: 'center', justifyContent: 'center', padding: 40 },
  text: { color: '#f8f9fa', fontSize: 17, textAlign: 'center', lineHeight: 26 },
});

export default GatedRoot;
