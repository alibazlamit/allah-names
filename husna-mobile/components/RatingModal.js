import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

const RatingModal = ({ visible, onRate, onLater, onNever }) => {
  const { t } = useTranslation();
  return (
    <Modal visible={visible} transparent={true} animationType="fade" statusBarTranslucent={true} onRequestClose={onLater}>
      <View style={styles.overlay}>
        <View style={styles.content}>
          <Text style={styles.ornament}>۞</Text>
          <Text style={styles.title}>{t('rating.title')}</Text>
          <Text style={styles.message}>{t('rating.message')}</Text>
          <TouchableOpacity style={styles.rateBtn} onPress={onRate}>
            <Text style={styles.rateBtnText}>⭐ {t('rating.rateNow')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.laterBtn} onPress={onLater}>
            <Text style={styles.laterBtnText}>{t('rating.later')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.neverBtn} onPress={onNever}>
            <Text style={styles.neverText}>{t('rating.never')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#1E1E1E',
    width: '85%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  ornament: {
    fontSize: 28,
    color: '#d4af37',
    opacity: 0.8,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d4af37',
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontSize: 15,
    color: '#b0b3b8',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  rateBtn: {
    backgroundColor: '#d4af37',
    borderRadius: 25,
    paddingVertical: 14,
    paddingHorizontal: 30,
    width: '100%',
    alignItems: 'center',
  },
  rateBtnText: {
    color: '#121212',
    fontSize: 16,
    fontWeight: 'bold',
  },
  laterBtn: {
    marginTop: 14,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
    width: '100%',
    alignItems: 'center',
  },
  laterBtnText: {
    color: '#d4af37',
    fontSize: 15,
    fontWeight: '600',
  },
  neverBtn: {
    marginTop: 14,
    padding: 8,
  },
  neverText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
  },
});

export default RatingModal;
