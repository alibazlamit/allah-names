const social = {
    en: {
        plan: { title: '30-day plan', intro: 'Learn all 99 names in 30 days, three or four a day. A good fit for Ramadan.', start: 'Start the plan', day: 'Day {{day}} of {{total}}', markDone: "I learned today's names", doneToday: 'Done for today', finished: 'Plan finished: {{done}} of {{total}} days completed', restart: 'Start again' },
        family: { title: 'Family group', intro: 'Learn together. Everyone in the group sees each other\'s progress.', create: 'Create', join: 'Join', cancel: 'Cancel', yourName: 'Your name', groupName: 'Group name', code: 'Group code', notFound: 'No group has that code', full: 'This group is full', failed: 'Something went wrong. Please try again.', leave: 'Leave group', invite: 'Join our Husna group "{{name}}" with code {{code}}' },
        share: { button: 'Share', copied: 'Copied' },
    },
    ar: {
        plan: { title: 'خطة الثلاثين يومًا', intro: 'تعلّم الأسماء الـ99 في 30 يومًا، ثلاثة أو أربعة كل يوم. مناسبة لشهر رمضان.', start: 'ابدأ الخطة', day: 'اليوم {{day}} من {{total}}', markDone: 'تعلمت أسماء اليوم', doneToday: 'اكتمل اليوم', finished: 'انتهت الخطة: أكملت {{done}} من {{total}} يومًا', restart: 'ابدأ من جديد' },
        family: { title: 'مجموعة العائلة', intro: 'تعلّموا معًا. يرى كل فرد في المجموعة تقدم الآخرين.', create: 'إنشاء', join: 'انضمام', cancel: 'إلغاء', yourName: 'اسمك', groupName: 'اسم المجموعة', code: 'رمز المجموعة', notFound: 'لا توجد مجموعة بهذا الرمز', full: 'هذه المجموعة ممتلئة', failed: 'حدث خطأ. حاول مرة أخرى.', leave: 'مغادرة المجموعة', invite: 'انضم إلى مجموعتنا "{{name}}" في تطبيق حسنى بالرمز {{code}}' },
        share: { button: 'مشاركة', copied: 'تم النسخ' },
    },
    bs: {
        plan: { title: 'Plan od 30 dana', intro: 'Nauči svih 99 imena za 30 dana, tri ili četiri dnevno. Pogodno za ramazan.', start: 'Počni plan', day: 'Dan {{day}} od {{total}}', markDone: 'Naučio sam današnja imena', doneToday: 'Završeno za danas', finished: 'Plan završen: {{done}} od {{total}} dana', restart: 'Počni ponovo' },
        family: { title: 'Porodična grupa', intro: 'Učite zajedno. Svi u grupi vide napredak ostalih.', create: 'Napravi', join: 'Pridruži se', cancel: 'Odustani', yourName: 'Tvoje ime', groupName: 'Naziv grupe', code: 'Kod grupe', notFound: 'Nema grupe s tim kodom', full: 'Ova grupa je puna', failed: 'Došlo je do greške. Pokušaj ponovo.', leave: 'Napusti grupu', invite: 'Pridruži se našoj Husna grupi "{{name}}" kodom {{code}}' },
        share: { button: 'Podijeli', copied: 'Kopirano' },
    },
    tr: {
        plan: { title: '30 günlük plan', intro: '99 ismin tamamını 30 günde, günde üç dört isimle öğren. Ramazan için uygun.', start: 'Plana başla', day: '{{total}} günün {{day}}. günü', markDone: 'Bugünün isimlerini öğrendim', doneToday: 'Bugün tamamlandı', finished: 'Plan bitti: {{total}} günün {{done}} günü tamamlandı', restart: 'Yeniden başla' },
        family: { title: 'Aile grubu', intro: 'Birlikte öğrenin. Gruptaki herkes birbirinin ilerlemesini görür.', create: 'Oluştur', join: 'Katıl', cancel: 'Vazgeç', yourName: 'Adın', groupName: 'Grup adı', code: 'Grup kodu', notFound: 'Bu kodla bir grup yok', full: 'Bu grup dolu', failed: 'Bir sorun oluştu. Lütfen tekrar dene.', leave: 'Gruptan ayrıl', invite: 'Husna grubumuza katıl: "{{name}}", kod {{code}}' },
        share: { button: 'Paylaş', copied: 'Kopyalandı' },
    },
    ur: {
        plan: { title: '30 دن کا منصوبہ', intro: 'تمام 99 نام 30 دن میں سیکھیں، روزانہ تین یا چار۔ رمضان کے لیے موزوں۔', start: 'منصوبہ شروع کریں', day: 'دن {{day}}، کل {{total}}', markDone: 'میں نے آج کے نام سیکھ لیے', doneToday: 'آج مکمل ہو گیا', finished: 'منصوبہ مکمل: {{total}} میں سے {{done}} دن پورے ہوئے', restart: 'دوبارہ شروع کریں' },
        family: { title: 'خاندانی گروپ', intro: 'مل کر سیکھیں۔ گروپ میں ہر کوئی دوسروں کی پیش رفت دیکھتا ہے۔', create: 'بنائیں', join: 'شامل ہوں', cancel: 'منسوخ', yourName: 'آپ کا نام', groupName: 'گروپ کا نام', code: 'گروپ کوڈ', notFound: 'اس کوڈ کا کوئی گروپ نہیں', full: 'یہ گروپ بھر چکا ہے', failed: 'کچھ غلط ہو گیا۔ دوبارہ کوشش کریں۔', leave: 'گروپ چھوڑیں', invite: 'ہمارے حسنیٰ گروپ "{{name}}" میں کوڈ {{code}} سے شامل ہوں' },
        share: { button: 'شیئر کریں', copied: 'کاپی ہو گیا' },
    },
    id: {
        plan: { title: 'Rencana 30 hari', intro: 'Pelajari 99 nama dalam 30 hari, tiga atau empat sehari. Cocok untuk Ramadan.', start: 'Mulai rencana', day: 'Hari {{day}} dari {{total}}', markDone: 'Saya sudah belajar nama hari ini', doneToday: 'Selesai untuk hari ini', finished: 'Rencana selesai: {{done}} dari {{total}} hari', restart: 'Mulai lagi' },
        family: { title: 'Grup keluarga', intro: 'Belajar bersama. Semua anggota grup melihat kemajuan satu sama lain.', create: 'Buat', join: 'Gabung', cancel: 'Batal', yourName: 'Nama Anda', groupName: 'Nama grup', code: 'Kode grup', notFound: 'Tidak ada grup dengan kode itu', full: 'Grup ini penuh', failed: 'Terjadi kesalahan. Silakan coba lagi.', leave: 'Keluar dari grup', invite: 'Gabung ke grup Husna kami "{{name}}" dengan kode {{code}}' },
        share: { button: 'Bagikan', copied: 'Disalin' },
    },
    bn: {
        plan: { title: '৩০ দিনের পরিকল্পনা', intro: '৩০ দিনে ৯৯টি নাম শিখুন, প্রতিদিন তিন বা চারটি। রমযানের জন্য উপযোগী।', start: 'পরিকল্পনা শুরু করুন', day: '{{total}} দিনের মধ্যে {{day}} নম্বর দিন', markDone: 'আজকের নামগুলো শিখেছি', doneToday: 'আজ সম্পন্ন হয়েছে', finished: 'পরিকল্পনা শেষ: {{total}} দিনের মধ্যে {{done}} দিন সম্পন্ন', restart: 'আবার শুরু করুন' },
        family: { title: 'পারিবারিক গ্রুপ', intro: 'একসাথে শিখুন। গ্রুপের সবাই একে অপরের অগ্রগতি দেখতে পায়।', create: 'তৈরি করুন', join: 'যোগ দিন', cancel: 'বাতিল', yourName: 'আপনার নাম', groupName: 'গ্রুপের নাম', code: 'গ্রুপ কোড', notFound: 'এই কোডে কোনো গ্রুপ নেই', full: 'এই গ্রুপটি পূর্ণ', failed: 'কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।', leave: 'গ্রুপ ছেড়ে দিন', invite: 'আমাদের হুসনা গ্রুপ "{{name}}"-এ যোগ দিন, কোড {{code}}' },
        share: { button: 'শেয়ার করুন', copied: 'কপি হয়েছে' },
    },
    fa: {
        plan: { title: 'برنامه ۳۰ روزه', intro: 'هر ۹۹ نام را در ۳۰ روز بیاموزید، روزی سه یا چهار نام. مناسب ماه رمضان.', start: 'شروع برنامه', day: 'روز {{day}} از {{total}}', markDone: 'نام‌های امروز را یاد گرفتم', doneToday: 'امروز انجام شد', finished: 'برنامه تمام شد: {{done}} روز از {{total}} روز', restart: 'شروع دوباره' },
        family: { title: 'گروه خانواده', intro: 'با هم یاد بگیرید. همه اعضای گروه پیشرفت یکدیگر را می‌بینند.', create: 'ساختن', join: 'پیوستن', cancel: 'انصراف', yourName: 'نام شما', groupName: 'نام گروه', code: 'کد گروه', notFound: 'گروهی با این کد وجود ندارد', full: 'این گروه پر است', failed: 'مشکلی پیش آمد. دوباره تلاش کنید.', leave: 'ترک گروه', invite: 'با کد {{code}} به گروه حُسنی ما «{{name}}» بپیوندید' },
        share: { button: 'اشتراک‌گذاری', copied: 'کپی شد' },
    },
    fr: {
        plan: { title: 'Plan de 30 jours', intro: 'Apprenez les 99 noms en 30 jours, trois ou quatre par jour. Idéal pour le Ramadan.', start: 'Commencer le plan', day: 'Jour {{day}} sur {{total}}', markDone: "J'ai appris les noms du jour", doneToday: "Terminé pour aujourd'hui", finished: 'Plan terminé : {{done}} jours sur {{total}}', restart: 'Recommencer' },
        family: { title: 'Groupe familial', intro: 'Apprenez ensemble. Chaque membre voit les progrès des autres.', create: 'Créer', join: 'Rejoindre', cancel: 'Annuler', yourName: 'Votre nom', groupName: 'Nom du groupe', code: 'Code du groupe', notFound: 'Aucun groupe avec ce code', full: 'Ce groupe est complet', failed: "Une erreur s'est produite. Réessayez.", leave: 'Quitter le groupe', invite: 'Rejoignez notre groupe Husna « {{name}} » avec le code {{code}}' },
        share: { button: 'Partager', copied: 'Copié' },
    },
};

export default social;
