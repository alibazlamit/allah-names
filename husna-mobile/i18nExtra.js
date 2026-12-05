import review from './i18nReview';
import ayah from './i18nAyah';
import social from './i18nSocial';
import nav from './i18nNav';
import notif from './i18nNotif';

const extra = {
    en: {
        navigation: { adhkar: 'Adhkar' },
        adhkar: {
            title: 'Daily Adhkar',
            subtitle: 'Read them together, one at a time.',
            morning: 'Morning',
            evening: 'Evening',
            before_prayer: 'Before prayer',
            after_prayer: 'After prayer',
            progress: '{{done}} of {{total}}',
            completedToday: 'Completed today',
            startAgain: 'Start again',
            source: 'Hisn al-Muslim, no. {{n}}',
            machine: 'Machine translation',
            sourceNote: 'Text from Hisn al-Muslim (Fortress of the Muslim).',
            section: { beforeWudu: 'Before wudu', afterWudu: 'After wudu', adhan: 'When hearing the adhan' },
        },
    },
    ar: {
        navigation: { adhkar: 'الأذكار' },
        adhkar: {
            title: 'أذكار اليوم',
            subtitle: 'اقرؤوها معًا، ذكرًا بعد ذكر.',
            morning: 'الصباح',
            evening: 'المساء',
            before_prayer: 'قبل الصلاة',
            after_prayer: 'بعد الصلاة',
            progress: '{{done}} من {{total}}',
            completedToday: 'اكتمل اليوم',
            startAgain: 'ابدأ من جديد',
            source: 'حصن المسلم، رقم {{n}}',
            machine: 'ترجمة آلية',
            sourceNote: 'النص من كتاب حصن المسلم.',
            section: { beforeWudu: 'قبل الوضوء', afterWudu: 'بعد الوضوء', adhan: 'عند سماع الأذان' },
        },
    },
    bs: {
        navigation: { adhkar: 'Zikr' },
        adhkar: {
            title: 'Dnevni zikr',
            subtitle: 'Čitajte zajedno, jedan po jedan.',
            morning: 'Jutro',
            evening: 'Večer',
            before_prayer: 'Prije namaza',
            after_prayer: 'Poslije namaza',
            progress: '{{done}} od {{total}}',
            completedToday: 'Završeno danas',
            startAgain: 'Počni ponovo',
            source: 'Hisnul-Muslim, br. {{n}}',
            machine: 'Mašinski prijevod',
            sourceNote: 'Tekst iz knjige Hisnul-Muslim (Tvrđava muslimana).',
            section: { beforeWudu: 'Prije abdesta', afterWudu: 'Poslije abdesta', adhan: 'Kada se čuje ezan' },
        },
    },
    tr: {
        navigation: { adhkar: 'Zikirler' },
        adhkar: {
            title: 'Günlük Zikirler',
            subtitle: 'Birlikte, sırayla okuyun.',
            morning: 'Sabah',
            evening: 'Akşam',
            before_prayer: 'Namazdan önce',
            after_prayer: 'Namazdan sonra',
            progress: '{{done}} / {{total}}',
            completedToday: 'Bugün tamamlandı',
            startAgain: 'Yeniden başla',
            source: 'Hısnul Müslim, no. {{n}}',
            machine: 'Makine çevirisi',
            sourceNote: 'Metin Hısnul Müslim kitabından alınmıştır.',
            section: { beforeWudu: 'Abdestten önce', afterWudu: 'Abdestten sonra', adhan: 'Ezanı duyunca' },
        },
    },
    ur: {
        navigation: { adhkar: 'اذکار' },
        adhkar: {
            title: 'روزانہ کے اذکار',
            subtitle: 'مل کر پڑھیں، ایک ایک کر کے۔',
            morning: 'صبح',
            evening: 'شام',
            before_prayer: 'نماز سے پہلے',
            after_prayer: 'نماز کے بعد',
            progress: '{{total}} میں سے {{done}}',
            completedToday: 'آج مکمل ہو گیا',
            startAgain: 'دوبارہ شروع کریں',
            source: 'حصن المسلم، نمبر {{n}}',
            machine: 'مشینی ترجمہ',
            sourceNote: 'متن کتاب حصن المسلم سے لیا گیا ہے۔',
            section: { beforeWudu: 'وضو سے پہلے', afterWudu: 'وضو کے بعد', adhan: 'اذان سن کر' },
        },
    },
    id: {
        navigation: { adhkar: 'Dzikir' },
        adhkar: {
            title: 'Dzikir Harian',
            subtitle: 'Baca bersama, satu per satu.',
            morning: 'Pagi',
            evening: 'Petang',
            before_prayer: 'Sebelum shalat',
            after_prayer: 'Setelah shalat',
            progress: '{{done}} dari {{total}}',
            completedToday: 'Selesai hari ini',
            startAgain: 'Mulai lagi',
            source: 'Hisnul Muslim, no. {{n}}',
            machine: 'Terjemahan mesin',
            sourceNote: 'Teks dari kitab Hisnul Muslim.',
            section: { beforeWudu: 'Sebelum wudhu', afterWudu: 'Setelah wudhu', adhan: 'Saat mendengar adzan' },
        },
    },
    bn: {
        navigation: { adhkar: 'যিকির' },
        adhkar: {
            title: 'প্রতিদিনের যিকির',
            subtitle: 'একসাথে পড়ুন, একটি একটি করে।',
            morning: 'সকাল',
            evening: 'সন্ধ্যা',
            before_prayer: 'নামাযের আগে',
            after_prayer: 'নামাযের পরে',
            progress: '{{total}} এর মধ্যে {{done}}',
            completedToday: 'আজ সম্পন্ন হয়েছে',
            startAgain: 'আবার শুরু করুন',
            source: 'হিসনুল মুসলিম, নং {{n}}',
            machine: 'যান্ত্রিক অনুবাদ',
            sourceNote: 'লেখাটি হিসনুল মুসলিম গ্রন্থ থেকে নেওয়া।',
            section: { beforeWudu: 'ওযুর আগে', afterWudu: 'ওযুর পরে', adhan: 'আযান শুনে' },
        },
    },
    fa: {
        navigation: { adhkar: 'اذکار' },
        adhkar: {
            title: 'اذکار روزانه',
            subtitle: 'با هم بخوانید، یکی یکی.',
            morning: 'صبح',
            evening: 'شام',
            before_prayer: 'پیش از نماز',
            after_prayer: 'پس از نماز',
            progress: '{{done}} از {{total}}',
            completedToday: 'امروز کامل شد',
            startAgain: 'شروع دوباره',
            source: 'حصن المسلم، شماره {{n}}',
            machine: 'ترجمه ماشینی',
            sourceNote: 'متن از کتاب حصن المسلم است.',
            section: { beforeWudu: 'پیش از وضو', afterWudu: 'پس از وضو', adhan: 'هنگام شنیدن اذان' },
        },
    },
    fr: {
        navigation: { adhkar: 'Adhkar' },
        adhkar: {
            title: 'Adhkar du jour',
            subtitle: 'Lisez-les ensemble, un par un.',
            morning: 'Matin',
            evening: 'Soir',
            before_prayer: 'Avant la prière',
            after_prayer: 'Après la prière',
            progress: '{{done}} sur {{total}}',
            completedToday: "Terminé aujourd'hui",
            startAgain: 'Recommencer',
            source: 'Hisn al-Muslim, n° {{n}}',
            machine: 'Traduction automatique',
            sourceNote: 'Texte tiré de Hisn al-Muslim (La Citadelle du musulman).',
            section: { beforeWudu: 'Avant les ablutions', afterWudu: 'Après les ablutions', adhan: "En entendant l'adhan" },
        },
    },
};

export function mergeExtra(resources) {
    const merge = (target, source) => {
        Object.keys(source).forEach(k => {
            if (source[k] && typeof source[k] === 'object') {
                target[k] = target[k] || {};
                merge(target[k], source[k]);
            } else {
                target[k] = source[k];
            }
        });
    };
    [extra, review, ayah, social, nav, notif].forEach(bundle => {
        Object.keys(bundle).forEach(lang => {
            if (resources[lang]) merge(resources[lang].translation, bundle[lang]);
        });
    });
    return resources;
}

export default extra;
