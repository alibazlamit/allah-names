import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import namesData from '../data/names.json';
import { getNameOfTheDay } from '../utils/nameOfTheDay';
import { getStreak, markTodayDone } from '../utils/streak';

const translations = {
    en: require('../data/translations/en.json'),
    ar: require('../data/translations/ar.json'),
    bs: require('../data/translations/bs.json'),
    tr: require('../data/translations/tr.json'),
    ur: require('../data/translations/ur.json'),
    id: require('../data/translations/id.json'),
    bn: require('../data/translations/bn.json'),
    fa: require('../data/translations/fa.json'),
    fr: require('../data/translations/fr.json'),
};

const NameOfTheDayCard = ({ onOpenName }) => {
    const { t, i18n } = useTranslation();
    const [streakCount, setStreakCount] = useState(0);

    useEffect(() => {
        getStreak().then(s => setStreakCount(s.count));
    }, []);

    const { nameId, cycleDay } = getNameOfTheDay();
    const name = namesData.find(n => n.id === nameId);

    const handlePress = useCallback(async () => {
        const newCount = await markTodayDone();
        setStreakCount(newCount);
        onOpenName(name);
    }, [name, onOpenName]);

    if (!name) return null;

    const lang = i18n.language;
    const meaning = translations[lang]?.[name.id] || translations['en']?.[name.id] || '';

    return (
        <TouchableOpacity style={styles.card} onPress={handlePress} activeOpacity={0.8}>
            <View style={styles.topRow}>
                <Text style={styles.title}>{t('learn.nameOfDay')}</Text>
                <View style={styles.streakBadge}>
                    <Text style={styles.streakText}>🔥 {streakCount}</Text>
                </View>
            </View>
            <Text style={styles.arabic}>{name.arabic}</Text>
            <Text style={styles.transliteration}>{name.transliteration}</Text>
            <Text style={styles.meaning}>{meaning}</Text>
            <Text style={styles.cycle}>{t('learn.dayOfCycle', { n: cycleDay })}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#d4af37',
        marginBottom: 15,
        paddingVertical: 18,
        paddingHorizontal: 16,
        alignItems: 'center',
    },
    topRow: {
        flexDirection: 'row',
        alignSelf: 'stretch',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    title: {
        color: '#d4af37',
        fontSize: 13,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
    },
    streakBadge: {
        backgroundColor: 'rgba(212, 175, 55, 0.15)',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 3,
    },
    streakText: {
        color: '#d4af37',
        fontSize: 14,
        fontWeight: '700',
    },
    arabic: {
        color: '#d4af37',
        fontSize: 42,
        marginVertical: 6,
    },
    transliteration: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '700',
    },
    meaning: {
        color: '#b0b0b0',
        fontSize: 15,
        marginTop: 2,
        textAlign: 'center',
    },
    cycle: {
        color: '#7a7a7a',
        fontSize: 12,
        marginTop: 10,
    },
});

export default NameOfTheDayCard;
