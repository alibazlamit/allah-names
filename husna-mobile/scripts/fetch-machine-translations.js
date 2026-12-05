// Fills the adhkar that have no published translation in a language with
// Google Translate output of the checked English text, saved as fetched.
const fs = require('fs');
const path = require('path');

const ENDPOINT = 'https://translate.googleapis.com/translate_a/single';
const LANGS = ['bs', 'tr', 'ur', 'id', 'bn', 'fa', 'fr'];
const DIR = path.join(__dirname, '..', 'sources', 'machine');
const items = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'adhkar.json'), 'utf8')).items;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function translate(text, lang) {
  const url = `${ENDPOINT}?client=gtx&sl=en&tl=${lang}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${lang}: ${res.status}`);
  return (await res.json())[0].map(seg => seg[0]).join('');
}

(async () => {
  for (const lang of LANGS) {
    const file = path.join(DIR, lang + '.json');
    const saved = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { items: {} };
    const out = { service: 'Google Translate', endpoint: ENDPOINT, from: 'en', to: lang, items: {} };
    for (const item of items) {
      const tr = item.translations[lang];
      if (tr && !tr.machine) continue;
      const source_text = item.translations.en.text;
      const old = saved.items[item.id];
      if (old && old.source_text === source_text) { out.items[item.id] = old; continue; }
      out.items[item.id] = { source_text, text: (await translate(source_text, lang)).trim(), fetched: new Date().toISOString().slice(0, 10) };
      await sleep(400);
    }
    fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
    console.log(lang, Object.keys(out.items).length);
  }
})().catch(e => { console.error(e); process.exit(1); });
