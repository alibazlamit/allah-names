import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import Select from 'react-select';
import countryList from 'react-select-country-list';
import hmacSHA256 from 'crypto-js/hmac-sha256';
import Hex from 'crypto-js/enc-hex';
import { Ionicons } from '@expo/vector-icons';
import { maybeAskForRating } from '../utils/ratingPrompt';

const API_URL = 'https://husna.alibazlamit.com';
const API_SECRET = 'husna-secret-key-2026';

const formatTime = (seconds) => {
    if (!seconds && seconds !== 0) return '';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m}:${s.toString().padStart(2, '0')}`;
};

const HallOfFame = ({ initialMode, timeTaken, onOathComplete, quizResult, initialSection }) => {
    const { t } = useTranslation();
    const countryOptions = React.useMemo(() => countryList().getData(), []);

    // ── Section ─────────────────────────────────────────────────────────────────
    const [section, setSection] = useState(initialSection || 'memorize');

    useEffect(() => {
        if (initialSection) setSection(initialSection);
    }, [initialSection]);

    // ── Memorize state ───────────────────────────────────────────────────────────
    const [mode, setMode] = useState(initialMode || 'leaderboard');
    const [tab, setTab] = useState('country');
    const [name, setName] = useState('');
    const [country, setCountry] = useState(null);
    const [sworeOath, setSworeOath] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [leaderboard, setLeaderboard] = useState([]);
    const [userUuid, setUserUuid] = useState(null);
    const [userRank, setUserRank] = useState(null);

    // ── Quiz state ───────────────────────────────────────────────────────────────
    const [quizName, setQuizName] = useState('');
    const [quizCountry, setQuizCountry] = useState(null);
    const [quizSubmitted, setQuizSubmitted] = useState(false);
    const [quizLoading, setQuizLoading] = useState(false);
    const [quizError, setQuizError] = useState('');
    const [quizLeaderboard, setQuizLeaderboard] = useState([]);
    const [quizLbLoading, setQuizLbLoading] = useState(false);

    useEffect(() => { loadUserIdentity(); }, []);

    useEffect(() => {
        if (initialMode) setMode(initialMode);
    }, [initialMode]);

    useEffect(() => {
        if (section === 'memorize' && mode === 'leaderboard') {
            fetchLeaderboard();
            if (tab === 'names') fetchUserRank();
        }
        if (section === 'quiz') fetchQuizLeaderboard();
    }, [section, mode, tab]);

    const loadUserIdentity = () => {
        let uuid = localStorage.getItem('user_uuid');
        if (!uuid) {
            uuid = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
            localStorage.setItem('user_uuid', uuid);
        }
        setUserUuid(uuid);
        const savedName = localStorage.getItem('user_name');
        if (savedName) { setName(savedName); setQuizName(savedName); }
    };

    const fetchLeaderboard = async () => {
        setLoading(true); setError('');
        try {
            const res = await fetch(`${API_URL}/api/leaderboard?type=${tab}`);
            const data = await res.json();
            if (data.data) setLeaderboard(data.data);
        } catch { setError(t('hall.networkError') || 'Network error.'); }
        finally { setLoading(false); }
    };

    const fetchUserRank = async () => {
        if (!userUuid) return;
        try {
            const res = await fetch(`${API_URL}/api/leaderboard/rank/${userUuid}`);
            const data = await res.json();
            if (data.rank) setUserRank(data);
        } catch (err) { console.error(err); }
    };

    const fetchQuizLeaderboard = async () => {
        setQuizLbLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/quiz-leaderboard`);
            const data = await res.json();
            if (data.data) setQuizLeaderboard(data.data);
        } catch { }
        finally { setQuizLbLoading(false); }
    };

    const handleOathSubmit = async () => {
        if (!sworeOath) { setError('You must swear the oath to proceed.'); return; }
        if (!name.trim() || !country) { setError('Please provide your name and select your country.'); return; }
        setLoading(true); setError('');
        try {
            localStorage.setItem('user_name', name.trim());
            const timestamp = Math.floor(Date.now() / 1000).toString();
            const payload = `${timestamp}${name.trim()}${country.label}${timeTaken || ''}`;
            const signature = hmacSHA256(payload, API_SECRET).toString(Hex);
            const res = await fetch(`${API_URL}/api/leaderboard`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-husna-signature': signature, 'x-husna-timestamp': timestamp },
                body: JSON.stringify({ name: name.trim(), country: country.label, sworeOath: true, user_uuid: userUuid, time_taken: timeTaken })
            });
            const data = await res.json();
            if (res.ok) {
                if (onOathComplete) onOathComplete();
                maybeAskForRating();
                setMode('leaderboard');
                setTab('names');
                fetchLeaderboard();
            } else { setError(data.error || 'Submission failed.'); }
        } catch { setError('Network error syncing with server.'); }
        finally { setLoading(false); }
    };

    const handleQuizSubmit = async () => {
        if (!quizName.trim() || !quizCountry) { setQuizError('Please enter your name and select your country.'); return; }
        if (!quizResult) return;
        setQuizLoading(true); setQuizError('');
        try {
            localStorage.setItem('user_name', quizName.trim());
            const timestamp = Math.floor(Date.now() / 1000).toString();
            const payload = `${timestamp}${quizName.trim()}${quizCountry.label}${quizResult.score}${quizResult.timeTaken}`;
            const signature = hmacSHA256(payload, API_SECRET).toString(Hex);
            const res = await fetch(`${API_URL}/api/quiz-leaderboard`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-husna-signature': signature, 'x-husna-timestamp': timestamp },
                body: JSON.stringify({ name: quizName.trim(), country: quizCountry.label, user_uuid: userUuid, score: quizResult.score, time_taken: quizResult.timeTaken })
            });
            const data = await res.json();
            if (res.ok) { setQuizSubmitted(true); fetchQuizLeaderboard(); }
            else { setQuizError(data.error || 'Submission failed.'); }
        } catch { setQuizError('Network error. Please try again.'); }
        finally { setQuizLoading(false); }
    };

    // ── Section Switcher ─────────────────────────────────────────────────────────
    const SectionSwitcher = () => (
        <View style={styles.sectionSwitcher}>
            <TouchableOpacity
                style={[styles.sectionBtn, section === 'memorize' && styles.sectionBtnActive]}
                onPress={() => setSection('memorize')}
            >
                <Text style={[styles.sectionBtnText, section === 'memorize' && styles.sectionBtnTextActive]}>{t('navigation.memorize')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.sectionBtn, section === 'quiz' && styles.sectionBtnActive]}
                onPress={() => setSection('quiz')}
            >
                <Text style={[styles.sectionBtnText, section === 'quiz' && styles.sectionBtnTextActive]}>{t('navigation.quiz')}</Text>
            </TouchableOpacity>
        </View>
    );

    // ── Memorize: Oath ───────────────────────────────────────────────────────────
    if (section === 'memorize' && mode === 'oath') {
        return (
            <View style={styles.container}>
                <SectionSwitcher />
                <View style={styles.oathContainer}>
                    <View style={styles.oathCard}>
                        <Text style={styles.oathTitle}>{t('hall.oathTitle')}</Text>
                        <Text style={styles.oathDesc}>{t('hall.oathText')}</Text>
                        <View style={styles.formContainer}>
                            <TextInput style={styles.input} placeholder={t('hall.namePlaceholder')} placeholderTextColor="#888" value={name} onChangeText={setName} />
                            <View style={styles.selectWrap}>
                                <Select options={countryOptions} value={country} onChange={setCountry}
                                    placeholder={t('hall.selectCountry') || 'Select your country...'}
                                    styles={selectStyles} menuPortalTarget={document.body} menuPlacement="auto" />
                            </View>
                            <TouchableOpacity style={styles.checkboxWrapper} onPress={() => setSworeOath(!sworeOath)}>
                                <View style={[styles.checkbox, sworeOath && styles.checkboxChecked]} />
                                <Text style={styles.checkboxLabel}>{t('hall.oathPrompt')}</Text>
                            </TouchableOpacity>
                            {!!error && <Text style={styles.errorMsg}>{error}</Text>}
                            <TouchableOpacity style={styles.submitBtn} onPress={handleOathSubmit} disabled={loading}>
                                <Text style={styles.submitBtnText}>{loading ? t('hall.submitting') : t('hall.signOath')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        );
    }

    // ── Memorize: Leaderboard ────────────────────────────────────────────────────
    if (section === 'memorize') {
        return (
            <View style={styles.container}>
                <SectionSwitcher />
                <View style={styles.leaderboardHeader}>
                    <Text style={styles.leaderboardTitle}>{t('hall.title')}</Text>
                    <Text style={styles.leaderboardSubtitle}>{t('hall.memorizeSubtitle')}</Text>
                    <View style={styles.tabContainer}>
                        <TouchableOpacity style={[styles.tabItem, tab === 'country' && styles.tabItemActive]} onPress={() => setTab('country')}>
                            <Text style={[styles.tabLabel, tab === 'country' && styles.tabLabelActive]}>{t('hall.countriesTab') || 'Countries'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.tabItem, tab === 'names' && styles.tabItemActive]} onPress={() => setTab('names')}>
                            <Text style={[styles.tabLabel, tab === 'names' && styles.tabLabelActive]}>{t('hall.fastestTab') || 'Fastest'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                {loading ? <Text style={styles.loadingText}>{t('hall.loading')}</Text> : (
                    <ScrollView style={styles.rankingsList} contentContainerStyle={{ paddingBottom: 100 }}>
                        {leaderboard.length === 0 ? (
                            <View style={styles.emptyContainer}><Text style={styles.emptyMsg}>{t('hall.noEntries')}</Text></View>
                        ) : leaderboard.map((item, idx) => (
                            <View key={idx} style={styles.rankingCard}>
                                <Text style={styles.rankNum}>#{idx + 1}</Text>
                                <View style={styles.rankInfo}>
                                    <Text style={styles.rankMainText}>{tab === 'country' ? item.country : item.name}</Text>
                                    <Text style={styles.rankSubText}>{tab === 'country' ? `${item.count} ${t('hall.memorizers')}` : item.country}</Text>
                                </View>
                                {tab === 'names' && item.time_taken && <Text style={styles.rankMetric}>{formatTime(item.time_taken)}</Text>}
                            </View>
                        ))}
                    </ScrollView>
                )}
            </View>
        );
    }

    // ── Quiz section ─────────────────────────────────────────────────────────────
    return (
        <View style={styles.container}>
            <SectionSwitcher />
            <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                <Text style={styles.leaderboardTitle}>{t('hall.quizChampions')}</Text>
                <Text style={styles.leaderboardSubtitle}>{t('hall.quizSubtitle')}</Text>

                {quizResult && !quizSubmitted && (
                    <View style={styles.quizSubmitCard}>
                        <View style={styles.quizResultRow}>
                            <View style={styles.quizResultStat}>
                                <Text style={styles.quizResultValue}>{quizResult.score}/99</Text>
                                <Text style={styles.quizResultLabel}>{t('hall.score')}</Text>
                            </View>
                            <View style={styles.quizResultDivider} />
                            <View style={styles.quizResultStat}>
                                <Text style={styles.quizResultValue}>{formatTime(quizResult.timeTaken)}</Text>
                                <Text style={styles.quizResultLabel}>{t('hall.time')}</Text>
                            </View>
                        </View>
                        <Text style={styles.quizSubmitTitle}>{t('hall.enterHof')}</Text>
                        <TextInput style={styles.input} placeholder={t('hall.namePlaceholder')} placeholderTextColor="#888" value={quizName} onChangeText={setQuizName} />
                        <View style={styles.selectWrap}>
                            <Select options={countryOptions} value={quizCountry} onChange={setQuizCountry}
                                placeholder={t('hall.selectCountry')} styles={selectStyles}
                                menuPortalTarget={document.body} menuPlacement="auto" />
                        </View>
                        {!!quizError && <Text style={styles.errorMsg}>{quizError}</Text>}
                        <TouchableOpacity style={styles.submitBtn} onPress={handleQuizSubmit} disabled={quizLoading}>
                            <Text style={styles.submitBtnText}>{quizLoading ? t('hall.submitting') : t('hall.submitScore')}</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {quizSubmitted && (
                    <View style={styles.quizSubmittedBanner}>
                        <Text style={styles.quizSubmittedText}>✓  {t('hall.scoreSubmitted')}</Text>
                    </View>
                )}

                <View style={styles.quizLbSection}>
                    <Text style={styles.quizLbHeader}>{t('hall.topQuizPlayers')}</Text>
                    {quizLbLoading ? (
                        <Text style={styles.loadingText}>{t('hall.loading')}</Text>
                    ) : quizLeaderboard.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyMsg}>{t('hall.noQuizEntries')}</Text>
                        </View>
                    ) : quizLeaderboard.map((item, idx) => (
                        <View key={idx} style={styles.rankingCard}>
                            <Text style={styles.rankNum}>#{idx + 1}</Text>
                            <View style={styles.rankInfo}>
                                <Text style={styles.rankMainText}>{item.name}</Text>
                                <Text style={styles.rankSubText}>{item.country}</Text>
                            </View>
                            <View style={{ alignItems: 'flex-end' }}>
                                <Text style={styles.rankMetric}>{item.score}/99</Text>
                                {item.time_taken && <Text style={{ color: '#b0b3b8', fontSize: 11, marginTop: 2 }}>{formatTime(item.time_taken)}</Text>}
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </View>
    );
};

const selectStyles = {
    control: (base, state) => ({ ...base, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '12px', border: state.isFocused ? '1px solid #d4af37' : '1px solid rgba(255,255,255,0.1)', padding: '4px', boxShadow: 'none', minHeight: 54, '&:hover': { borderColor: '#d4af37' } }),
    menu: (base) => ({ ...base, backgroundColor: '#1a1a1a', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '12px', marginTop: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }),
    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
    option: (base, state) => ({ ...base, backgroundColor: state.isSelected ? '#d4af37' : state.isFocused ? 'rgba(212,175,55,0.1)' : 'transparent', color: state.isSelected ? '#000' : '#fff', padding: '12px 20px', cursor: 'pointer', fontSize: '14px' }),
    placeholder: (base) => ({ ...base, color: '#888', fontSize: '14px' }),
    singleValue: (base) => ({ ...base, color: '#fff', fontSize: '16px' }),
    input: (base) => ({ ...base, color: '#fff' }),
    dropdownIndicator: (base) => ({ ...base, color: '#d4af37' }),
    indicatorSeparator: () => ({ display: 'none' }),
};

const styles = StyleSheet.create({
    container: { flex: 1, maxWidth: 600, alignSelf: 'center', width: '100%' },

    sectionSwitcher: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, margin: 16, marginBottom: 8, padding: 4 },
    sectionBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 10, cursor: 'pointer' },
    sectionBtnActive: { backgroundColor: '#d4af37' },
    sectionBtnText: { color: '#b0b3b8', fontSize: 14, fontWeight: '600' },
    sectionBtnTextActive: { color: '#121212' },

    leaderboardHeader: { paddingHorizontal: 20, paddingTop: 4, marginBottom: 16 },
    leaderboardTitle: { color: '#d4af37', fontSize: 26, fontWeight: 'bold', marginBottom: 4, textAlign: 'center' },
    leaderboardSubtitle: { color: '#b0b3b8', fontSize: 12, textAlign: 'center', marginBottom: 16 },
    tabContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 4 },
    tabItem: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10, cursor: 'pointer' },
    tabItemActive: { backgroundColor: '#d4af37' },
    tabLabel: { color: '#b0b3b8', fontSize: 14, fontWeight: '600' },
    tabLabelActive: { color: '#000' },

    oathContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    oathCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(212,175,55,0.3)', borderRadius: 16, padding: 25, width: '100%', alignItems: 'center' },
    oathTitle: { color: '#d4af37', fontSize: 22, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
    oathDesc: { color: '#b0b3b8', fontSize: 13, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
    formContainer: { width: '100%' },

    input: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, color: '#fff', padding: 15, fontSize: 16, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', outlineStyle: 'none' },
    selectWrap: { marginBottom: 15 },
    checkboxWrapper: { flexDirection: 'row', alignItems: 'center', marginBottom: 30, cursor: 'pointer' },
    checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#d4af37', marginRight: 12 },
    checkboxChecked: { backgroundColor: '#d4af37' },
    checkboxLabel: { color: '#b0b3b8', fontSize: 13, flex: 1, lineHeight: 18 },
    errorMsg: { color: '#ff4d4d', fontSize: 14, marginBottom: 15, textAlign: 'center' },
    submitBtn: { backgroundColor: '#d4af37', borderRadius: 12, padding: 18, width: '100%', alignItems: 'center', cursor: 'pointer' },
    submitBtnText: { color: '#000', fontSize: 16, fontWeight: 'bold' },

    loadingText: { color: '#b0b3b8', textAlign: 'center', marginTop: 40 },
    rankingsList: { flex: 1, paddingHorizontal: 16 },
    rankingCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(212,175,55,0.1)' },
    rankNum: { color: '#d4af37', fontSize: 18, fontWeight: 'bold', width: 45 },
    rankInfo: { flex: 1 },
    rankMainText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    rankSubText: { color: '#b0b3b8', fontSize: 12, marginTop: 2 },
    rankMetric: { color: '#d4af37', fontSize: 16, fontWeight: 'bold' },
    emptyContainer: { padding: 40, alignItems: 'center' },
    emptyMsg: { color: '#b0b3b8', textAlign: 'center' },

    quizSubmitCard: { marginHorizontal: 16, marginBottom: 20, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: 'rgba(212,175,55,0.3)' },
    quizResultRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    quizResultStat: { alignItems: 'center', flex: 1 },
    quizResultValue: { fontSize: 28, fontWeight: '800', color: '#d4af37' },
    quizResultLabel: { fontSize: 11, color: '#b0b3b8', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 },
    quizResultDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.1)' },
    quizSubmitTitle: { color: '#f8f9fa', fontSize: 16, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
    quizSubmittedBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(52,199,89,0.1)', borderRadius: 12, marginHorizontal: 16, padding: 14, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(52,199,89,0.25)' },
    quizSubmittedText: { color: '#34c759', fontSize: 14, fontWeight: '600' },
    quizLbSection: { paddingHorizontal: 16 },
    quizLbHeader: { color: '#b0b3b8', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 12 },
});

export default HallOfFame;
