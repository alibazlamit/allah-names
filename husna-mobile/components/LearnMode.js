import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer } from 'expo-audio';
import namesData from '../data/names.json';
import nameAudio from '../data/nameAudio';
import NameDetailModal from './NameDetailModal';
import NameOfTheDayCard from './NameOfTheDayCard';
import ReviewCard from './ReviewCard';
import AyahQuizCard from './AyahQuizCard';
import PlanCard from './PlanCard';
import FamilyGroupCard from './FamilyGroupCard';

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

const LearnMode = ({ onPlayNasheed, isNasheedPlaying, onShowHelp, onShowLang }) => {
    const { t, i18n } = useTranslation();
    const [selectedName, setSelectedName] = useState(null);
    const [playingId, setPlayingId] = useState(null);
    const flatListRef = useRef(null);

    const player = useAudioPlayer(playingId ? nameAudio[playingId] : null);

    // Play after the player re-creates with the new source (state update → re-render → new player)
    React.useEffect(() => {
        if (playingId) {
            try { player.play(); } catch (_) {}
        }
    }, [player]);

    const playNameAudio = (nameId) => {
        setPlayingId(nameId);
    };

    const scrollToName = (nameId) => {
        const index = namesData.findIndex(n => n.id === nameId);
        if (index !== -1 && flatListRef.current) {
            flatListRef.current.scrollToIndex({ index, animated: true, viewPosition: 0.3 });
        }
    };

    const renderItem = ({ item }) => {
        const lang = i18n.language;
        const localizedMeaning = translations[lang]?.[item.id] || translations['en']?.[item.id] || '';

        return (
            <TouchableOpacity style={styles.card} onPress={() => setSelectedName(item)} activeOpacity={0.75}>
                <View style={styles.cardHeader}>
                    <View style={styles.numberBadge}>
                        <Text style={styles.numberText}>{item.id}</Text>
                    </View>
                    <TouchableOpacity style={styles.playBtn} onPress={() => playNameAudio(item.id)}>
                        <Text style={styles.playIcon}>▶</Text>
                    </TouchableOpacity>
                </View>
                <Text style={styles.arabicText}>{item.arabic}</Text>
                <Text style={styles.transliterationText}>{item.transliteration}</Text>
                <Text style={styles.meaningText}>{localizedMeaning}</Text>
                <Text style={styles.tapHint}>{t('learn.tapHint')}</Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                <View style={styles.topBtns}>
                    <TouchableOpacity style={styles.iconBtn} onPress={onShowHelp}>
                        <Ionicons name="help-circle-outline" size={26} color="#d4af37" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconBtn} onPress={onShowLang}>
                        <Ionicons name="globe-outline" size={26} color="#d4af37" />
                    </TouchableOpacity>
                </View>
                <Text style={styles.headerTitle}>{t('learn.title')}</Text>
                <Text style={styles.headerDesc}>{t('learn.subtitle')}</Text>

                {!isNasheedPlaying && (
                    <TouchableOpacity
                        style={styles.nasheedMenuBtn}
                        onPress={onPlayNasheed}
                    >
                        <Text style={styles.nasheedBtnMenuText}>
                            🎵 {t('learn.playNasheed')}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
            <FlatList
                ref={flatListRef}
                data={namesData}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                ListHeaderComponent={
                    <View>
                        <NameOfTheDayCard onOpenName={setSelectedName} />
                        <ReviewCard onOpenName={setSelectedName} />
                        <AyahQuizCard />
                        <PlanCard onOpenName={setSelectedName} />
                        <FamilyGroupCard />
                    </View>
                }
                contentContainerStyle={styles.listContent}
                onScrollToIndexFailed={({ index }) => {
                    setTimeout(() => flatListRef.current?.scrollToIndex({ index, animated: true }), 200);
                }}
            />
            <NameDetailModal
                name={selectedName}
                onClose={() => setSelectedName(null)}
                onScrollToName={scrollToName}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 20,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 20,
        paddingHorizontal: 20,
        position: 'relative',
    },
    topBtns: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        width: '100%',
        gap: 15,
        marginBottom: 5,
    },
    iconBtn: {
        padding: 8,
        backgroundColor: 'rgba(212, 175, 55, 0.1)',
        borderRadius: 20,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#f8f9fa',
        marginBottom: 5,
    },
    headerDesc: {
        color: '#b0b3b8',
        textAlign: 'center',
        marginBottom: 15,
    },
    nasheedMenuBtn: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    nasheedBtnMenuText: {
        color: '#f8f9fa',
        fontWeight: '600',
    },
    listContent: {
        paddingHorizontal: 15,
        paddingBottom: 220, // space for global player
    },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 16,
        padding: 24,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: 'rgba(212, 175, 55, 0.2)',
        alignItems: 'center',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        marginBottom: 15,
    },
    numberBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
    },
    numberText: {
        color: '#b0b3b8',
        fontSize: 12,
        fontWeight: 'bold',
    },
    playBtn: {
        backgroundColor: 'rgba(212, 175, 55, 0.2)',
        width: 35,
        height: 35,
        borderRadius: 17.5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    playIcon: {
        color: '#d4af37',
        fontSize: 14,
        marginLeft: 3,
    },
    arabicText: {
        fontSize: 40,
        color: '#d4af37',
        marginBottom: 10,
        textAlign: 'center',
    },
    transliterationText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#f8f9fa',
        marginBottom: 5,
    },
    meaningText: {
        fontSize: 14,
        color: '#b0b3b8',
        textAlign: 'center',
    },
    tapHint: {
        fontSize: 11,
        color: 'rgba(212,175,55,0.35)',
        marginTop: 10,
        letterSpacing: 0.5,
    },
});

export default LearnMode;
