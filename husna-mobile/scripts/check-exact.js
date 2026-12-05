// Compares every stored adhkar and Quran string, character for character,
// with the downloaded source file, and each source file with its recorded hash.
// Usage: node scripts/check-exact.js            check
//        node scripts/check-exact.js --record   record the hashes of the downloaded files
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { parseTanzil, checkAdhkar, checkAyat } = require('./lib/exactCheck');

const ROOT = path.join(__dirname, '..');
const RAW = path.join(ROOT, 'sources', 'raw');
const HASHES = path.join(ROOT, 'sources', 'raw-hashes.json');
const TRANSLATIONS = {
  en: 'en.sahih', fr: 'fr.hamidullah', tr: 'tr.diyanet', id: 'id.indonesian',
  ur: 'ur.jalandhry', bn: 'bn.bengali', fa: 'fa.makarem', bs: 'bs.korkut',
};

const used = new Set();
const errors = [];
const read = name => {
  const file = path.join(RAW, name);
  if (!fs.existsSync(file)) {
    errors.push(`sources/raw/${name} is missing. Download it again with the build script.`);
    return null;
  }
  used.add(name);
  return fs.readFileSync(file, 'utf8');
};
const sha = name => crypto.createHash('sha256').update(fs.readFileSync(path.join(RAW, name))).digest('hex');
const load = file => (fs.existsSync(path.join(ROOT, file)) ? JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8')).items : null);

let compared = 0;
const adhkar = load('data/adhkar.json');
if (adhkar) {
  const cache = {};
  const rowsFor = (lang, chapter) => {
    const name = `hisn/${lang}-${chapter}.json`;
    if (!(name in cache)) {
      const text = read(name);
      cache[name] = text ? Object.values(JSON.parse(text))[0] : null;
    }
    return cache[name];
  };
  const books = {};
  const bookFor = lang => (lang in books ? books[lang] : (books[lang] = read(`hisn-translations/${lang}.txt`)));
  const qmaps = {};
  const quranFor = lang => {
    if (!(lang in qmaps)) {
      const t = TRANSLATIONS[lang] && read(`quran/trans-${TRANSLATIONS[lang]}.txt`);
      qmaps[lang] = t ? parseTanzil(t) : null;
    }
    return qmaps[lang];
  };
  const machines = {};
  const machineFor = lang => {
    if (!(lang in machines)) {
      const file = path.join(ROOT, 'sources', 'machine', lang + '.json');
      const review = path.join(ROOT, 'sources', 'machine', 'review.json');
      machines[lang] = fs.existsSync(file) && fs.existsSync(review)
        ? { ...JSON.parse(fs.readFileSync(file, 'utf8')), rejected: JSON.parse(fs.readFileSync(review, 'utf8')).rejected[lang] }
        : null;
    }
    return machines[lang];
  };
  const r = checkAdhkar(adhkar, rowsFor, bookFor, quranFor, machineFor);
  errors.push(...r.problems);
  compared += r.compared;
}

const ayat = load('data/ayat.json');
if (ayat) {
  const text = read('quran/tanzil-uthmani.txt');
  const maps = {};
  for (const [lang, id] of Object.entries(TRANSLATIONS)) {
    const t = read(`quran/trans-${id}.txt`);
    if (t) maps[lang] = parseTanzil(t);
  }
  if (text) {
    const r = checkAyat(ayat, parseTanzil(text), maps);
    errors.push(...r.problems);
    compared += r.compared;
  }
}

if (process.argv.includes('--record')) {
  const out = {};
  [...used].sort().forEach(name => { out[name] = sha(name); });
  fs.writeFileSync(HASHES, JSON.stringify(out, null, 2) + '\n');
  console.log(`Recorded ${Object.keys(out).length} source file hashes.`);
} else if (used.size) {
  const recorded = fs.existsSync(HASHES) ? JSON.parse(fs.readFileSync(HASHES, 'utf8')) : {};
  for (const name of used) {
    if (!recorded[name]) errors.push(`sources/raw/${name}: no recorded hash`);
    else if (recorded[name] !== sha(name)) errors.push(`sources/raw/${name}: the file changed since its hash was recorded`);
  }
}

console.log(`Compared ${compared} stored values with ${used.size} downloaded source files.`);
if (errors.length) {
  console.error(`\nFAILED: ${errors.length} problem(s)`);
  errors.slice(0, 50).forEach(e => console.error(' - ' + e));
  process.exit(1);
}
console.log('OK: every adhkar and Quran string matches its downloaded source exactly.');
