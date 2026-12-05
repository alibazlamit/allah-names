const fs = require('fs');
const path = require('path');
const { fetchRaw } = require('./lib/fetchRaw');
const names = require('../data/names.json');

const TANZIL = 'https://tanzil.net';
const TEXT_URL = type => `${TANZIL}/pub/download/index.php?quranType=${type}&outType=txt-2&agree=true`;
const TRANSLATIONS = {
  en: 'en.sahih', fr: 'fr.hamidullah', tr: 'tr.diyanet', id: 'id.indonesian',
  ur: 'ur.jalandhry', bn: 'bn.bengali', fa: 'fa.makarem', bs: 'bs.korkut',
};
const OUT = path.join(__dirname, '..', 'data', 'ayat.json');

const strip = s => s
  .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '')
  .replace(/[آأإٱ]/g, 'ا')
  .replace(/ى/g, 'ي');

function parse(text) {
  const map = new Map();
  for (const line of text.split('\n')) {
    const m = line.match(/^(\d+)\|(\d+)\|(.*)$/);
    if (m) map.set(`${m[1]}:${m[2]}`, m[3].trim());
  }
  return map;
}

const ALLAH = new Set(['الله', 'والله', 'فالله', 'لله', 'بالله', 'اللهم']);
const LORD = new Set(['ربك', 'ربي', 'ربنا', 'ربكم', 'ربهم', 'ربه']);
const HE = new Set(['هو', 'وهو', 'لهو', 'فهو']);
const NEEDS_ALLAH_BEFORE_HE = new Set(['الحق']);

const defKey = n => strip(n.arabic.trim());
const single = names.filter(n => !n.arabic.trim().includes(' ') && defKey(n).startsWith('ال'));
const byDef = new Map(single.map(n => [defKey(n), n.id]));
const byIndef = new Map(single.map(n => [defKey(n).slice(2), n.id]));
const indefId = w => byIndef.get(w) || byIndef.get(w.replace(/ا$/, ''));
const defId = w => byDef.get(w) || byDef.get(w.replace(/^و(?=ال)/, ''));

function presentIds(simple) {
  const out = new Set();
  for (const w of strip(simple).split(/s+/)) {
    const id = defId(w) || indefId(w);
    if (id) out.add(id);
  }
  return [...out].sort((a, b) => a - b);
}

function matchAyah(simple) {
  const words = strip(simple).split(/\s+/);
  const hits = new Map();
  const add = (id, rule) => { if (id && !hits.has(id)) hits.set(id, rule); };

  for (let i = 1; i < words.length; i++) {
    const id = defId(words[i]);
    if (!id) continue;
    const prev = words[i - 1];
    const strict = NEEDS_ALLAH_BEFORE_HE.has(defKey(names.find(n => n.id === id)));
    const afterAllah = ALLAH.has(prev) && !strict;
    const afterHe = HE.has(prev) && (!strict || (i >= 2 && ALLAH.has(words[i - 2])));
    const chained = !!defId(prev) && hits.has(defId(prev)) && !strict;
    if (afterAllah || afterHe || chained) add(id, afterAllah ? 'after-allah' : afterHe ? 'after-he' : 'chain');
  }

  const n = words.length;
  if (n >= 3) {
    const a = indefId(words[n - 2]);
    const b = indefId(words[n - 1]);
    const near = words.slice(Math.max(0, n - 5), n - 2);
    if (a && b && near.some(w => ALLAH.has(w) || LORD.has(w))) {
      add(a, 'closing-pair');
      add(b, 'closing-pair');
    }
    if (b && words[n - 2] === 'بالله' && words[n - 3] === 'وكفي') add(b, 'kafa-billah');
  }
  return hits;
}

(async () => {
  const uthmani = parse(await fetchRaw(TEXT_URL('uthmani'), 'quran/tanzil-uthmani.txt'));
  const simple = parse(await fetchRaw(TEXT_URL('simple'), 'quran/tanzil-simple.txt'));
  const trans = {};
  for (const [lang, id] of Object.entries(TRANSLATIONS)) {
    trans[lang] = { id, url: `${TANZIL}/trans/${id}`, map: parse(await fetchRaw(`${TANZIL}/trans/${id}`, `quran/trans-${id}.txt`)) };
  }

  const candidates = new Map();
  for (const [ref, text] of simple) {
    for (const [id, rule] of matchAyah(text)) {
      if (!candidates.has(id)) candidates.set(id, []);
      candidates.get(id).push({ ref, rule, length: text.length });
    }
  }

  const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')).items : [];
  const prevById = new Map(previous.map(i => [i.name_id, i]));
  const keep = (prevText, prevSource, text) => (prevSource && prevText === text ? prevSource.verified_by || '' : '');

  const RULE_RANK = { 'after-allah': 0, 'after-he': 0, 'chain': 1, 'closing-pair': 2, 'kafa-billah': 2 };
  const items = [];
  for (const name of names) {
    const list = candidates.get(name.id);
    if (!list) continue;
    list.sort((x, y) => RULE_RANK[x.rule] - RULE_RANK[y.rule] || x.length - y.length);
    const pick = list[0];
    const arabic = uthmani.get(pick.ref);
    const prev = prevById.get(name.id);
    const item = {
      id: name.id,
      name_id: name.id,
      reference: pick.ref,
      match_rule: pick.rule,
      names_present: presentIds(simple.get(pick.ref)),
      arabic,
      source: {
        source_id: 'quran_tanzil',
        reference: pick.ref,
        grading: '',
        copied_from: TEXT_URL('uthmani'),
        verified_by: keep(prev && prev.arabic, prev && prev.source, arabic),
      },
      translations: {},
    };
    for (const [lang, t] of Object.entries(trans)) {
      const text = t.map.get(pick.ref);
      if (!text) continue;
      const prevT = prev && prev.translations[lang];
      item.translations[lang] = {
        text,
        source: {
          source_id: `tanzil_${t.id.replace('.', '_')}`,
          reference: pick.ref,
          grading: '',
          copied_from: t.url,
          verified_by: keep(prevT && prevT.text, prevT && prevT.source, text),
        },
      };
    }
    items.push(item);
  }
  fs.writeFileSync(OUT, JSON.stringify({ items }, null, 2) + '\n');
  const missing = names.filter(n => !candidates.has(n.id));
  console.log(`ayat: ${items.length} of ${names.length} names have an ayah`);
  for (const i of items) console.log(i.name_id, names[i.name_id - 1].transliteration, i.reference, i.match_rule, '|', strip(simple.get(i.reference)).slice(-70));
  console.log('NO AYAH:', missing.map(n => `${n.id} ${n.transliteration}`).join(', '));
})().catch(e => { console.error(e); process.exit(1); });
