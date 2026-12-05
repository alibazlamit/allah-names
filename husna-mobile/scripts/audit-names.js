const fs = require('fs');
const path = require('path');
const { fetchRaw } = require('./lib/fetchRaw');
const { normalizeArabic } = require('./lib/arabic');

const URL = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-tirmidhi/3507.json';

(async () => {
  const raw = JSON.parse(await fetchRaw(URL, 'hadith/ara-tirmidhi-3507.json'));
  const hadith = raw.hadiths[0];
  const text = normalizeArabic(hadith.text);
  const names = require('../data/names.json');
  const missing = names.filter(n => !text.includes(normalizeArabic(n.arabic)));
  const out = {
    source_url: URL,
    hadith_number: hadith.hadithnumber,
    grades: hadith.grades,
    names_total: names.length,
    names_found_in_hadith_text: names.length - missing.length,
    not_found: missing.map(n => ({ id: n.id, arabic: n.arabic, transliteration: n.transliteration })),
  };
  fs.writeFileSync(path.join(__dirname, '..', 'sources', 'names-audit.json'), JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify(out, null, 2));
})().catch(e => { console.error(e); process.exit(1); });
