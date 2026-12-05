const fs = require('fs');
const path = require('path');
const { fetchRaw } = require('./lib/fetchRaw');
const { findNames } = require('./lib/nameMatch');

const BASE = 'https://www.hisnmuslim.com/api';
const CHAPTERS = [
  { chapter: 27, moment: 'daily' },
  { chapter: 8, moment: 'before_prayer', section: 'beforeWudu' },
  { chapter: 9, moment: 'before_prayer', section: 'afterWudu' },
  { chapter: 15, moment: 'before_prayer', section: 'adhan' },
  { chapter: 25, moment: 'after_prayer' },
];
const OUT = path.join(__dirname, '..', 'data', 'adhkar.json');
const SOURCES = path.join(__dirname, '..', 'sources');
const LANGS = ['bs', 'tr', 'id', 'bn', 'fa', 'fr'];
const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const { parseTanzil } = require('./lib/exactCheck');

const range = (sura, n) => Array.from({ length: n }, (_, i) => sura + ':' + (i + 1));
const THREE_SURAHS = [...range(112, 4), ...range(113, 5), ...range(114, 6)];
const QURAN_PASSAGES = { 70: THREE_SURAHS, 71: ['2:255'], 76: THREE_SURAHS };
const TANZIL = {
  bs: 'bs.korkut', tr: 'tr.diyanet', id: 'id.indonesian', bn: 'bn.bengali',
  fa: 'fa.makarem', fr: 'fr.hamidullah', ur: 'ur.jalandhry',
};

const gradings = readJson(path.join(SOURCES, 'hisn-gradings.json')).items;
const WEAK = new Set(Object.keys(gradings).filter(id => gradings[id].note.includes('ضعيف')).map(Number));
const MACHINE_LANGS = ['bs', 'tr', 'ur', 'id', 'bn', 'fa', 'fr'];
const machineFile = l => path.join(SOURCES, 'machine', l + '.json');
const machine = Object.fromEntries(MACHINE_LANGS.filter(l => fs.existsSync(machineFile(l))).map(l => [l, readJson(machineFile(l))]));
const rejected = readJson(path.join(SOURCES, 'machine', 'review.json')).rejected;
const published = Object.fromEntries(LANGS.map(l => [l, readJson(path.join(SOURCES, 'hisn-translations', l + '.json'))]));

// The matcher only compares spelling. These two hits are ordinary words, not Names:
// no. 83 'the Throne, the Great' and no. 73 'after the salam of the prayer'.
const NOT_A_NAME = { 83: [33], 73: [5] };

const MORNING_ONLY = /\([^()]*إذا أصبحَ?\)\.?\s*$/;
const EVENING_ONLY = /\([^()]*إذا أمسى\)\.?\s*$/;

function momentsFor(moment, arabic) {
  if (moment !== 'daily') return [moment];
  if (MORNING_ONLY.test(arabic)) return ['morning'];
  if (EVENING_ONLY.test(arabic)) return ['evening'];
  return ['morning', 'evening'];
}

async function chapter(lang, id) {
  const url = `${BASE}/${lang}/${id}.json`;
  const json = JSON.parse(await fetchRaw(url, `hisn/${lang}-${id}.json`));
  return { url, rows: Object.values(json)[0] };
}

(async () => {
  const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')).items : [];
  const prevById = new Map(previous.map(i => [i.id, i]));
  const keep = (prev, text) => (prev && prev.text === text ? prev.verified_by || '' : '');

  const quran = {};
  for (const [lang, id] of Object.entries(TANZIL)) {
    quran[lang] = parseTanzil(await fetchRaw('https://tanzil.net/trans/' + id, 'quran/trans-' + id + '.txt'));
  }
  const items = [];
  for (const { chapter: ch, moment, section } of CHAPTERS) {
    const ar = await chapter('ar', ch);
    const en = await chapter('en', ch);
    for (const row of ar.rows) {
      if (WEAK.has(row.ID)) continue;
      const enRow = en.rows.find(r => r.ID === row.ID);
      const prev = prevById.get(row.ID);
      const arabic = row.ARABIC_TEXT.trim();
      const item = {
        id: row.ID,
        chapter: ch,
        moments: momentsFor(moment, arabic),
        ...(section ? { section } : {}),
        repeat: Number(row.REPEAT) || 1,
        arabic,
        names: findNames(arabic).filter(n => !(NOT_A_NAME[row.ID] || []).includes(n)),
        source: {
          source_id: 'hisn',
          reference: `chapter ${ch}, no. ${row.ID}`,
          grading: '',
          copied_from: ar.url,
          verified_by: keep(prev && { text: prev.arabic, verified_by: prev.source.verified_by }, arabic),
        },
        translations: {},
      };
      if (enRow && enRow.TRANSLATED_TEXT && enRow.TRANSLATED_TEXT.trim()) {
        const text = enRow.TRANSLATED_TEXT.trim();
        const prevEn = prev && prev.translations.en;
        item.translations.en = {
          text,
          transliteration: (enRow.LANGUAGE_ARABIC_TRANSLATED_TEXT || '').trim(),
          source: {
            source_id: 'hisn_en',
            reference: `chapter ${ch}, no. ${row.ID}`,
            grading: '',
            copied_from: en.url,
            verified_by: keep(prevEn && { text: prevEn.text, verified_by: prevEn.source.verified_by }, text),
          },
        };
      }
      for (const lang of LANGS) {
        const parts = (published[lang].joined || {})[row.ID];
        const text = published[lang].items[row.ID] || (parts && parts.join(' '));
        if (!text) continue;
        const prevTr = prev && prev.translations[lang];
        item.translations[lang] = {
          text,
          ...(parts ? { parts } : {}),
          source: {
            source_id: 'hisn_' + lang,
            reference: `no. ${row.ID}`,
            grading: '',
            copied_from: published[lang].source_url,
            verified_by: keep(prevTr && { text: prevTr.text, verified_by: prevTr.source.verified_by }, text),
          },
        };
      }
      for (const [lang, id] of Object.entries(TANZIL)) {
        const verses = QURAN_PASSAGES[row.ID];
        if (!verses || item.translations[lang]) continue;
        const text = verses.map(v => quran[lang].get(v)).join(' ');
        const prevTr = prev && prev.translations[lang];
        item.translations[lang] = {
          text,
          verses,
          source: {
            source_id: 'tanzil_' + id.replace('.', '_'),
            reference: verses.length === 1 ? verses[0] : 'surahs 112, 113, 114',
            grading: '',
            copied_from: 'https://tanzil.net/trans/' + id,
            verified_by: keep(prevTr && { text: prevTr.text, verified_by: prevTr.source.verified_by }, text),
          },
        };
      }
      for (const [lang, m] of Object.entries(machine)) {
        const got = m.items[row.ID];
        if (item.translations[lang] || !got || (rejected[lang] || {})[row.ID]) continue;
        if (!item.translations.en || got.source_text !== item.translations.en.text) continue;
        const prevTr = prev && prev.translations[lang];
        item.translations[lang] = {
          text: got.text,
          machine: true,
          source: {
            source_id: 'machine_google',
            reference: `no. ${row.ID}, from the English translation`,
            grading: '',
            copied_from: m.endpoint,
            verified_by: keep(prevTr && { text: prevTr.text, verified_by: prevTr.source.verified_by }, got.text),
          },
        };
      }
      items.push(item);
    }
  }
  fs.writeFileSync(OUT, JSON.stringify({ items }, null, 2) + '\n');
  const count = m => items.filter(i => i.moments.includes(m)).length;
  console.log(`left out as weak: ${[...WEAK].join(', ')}`);
  console.log(`adhkar: ${items.length} items. morning ${count('morning')}, evening ${count('evening')}, before prayer ${count('before_prayer')}, after prayer ${count('after_prayer')}`);
  for (const i of items) console.log(i.id, i.moments.join('+'), 'x' + i.repeat, 'names:', i.names.join(','));
})().catch(e => { console.error(e); process.exit(1); });
