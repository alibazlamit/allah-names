const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'data', 'legacyRecords.json');
const LANGS = ['en', 'ar', 'bs', 'tr', 'ur', 'id', 'bn', 'fa', 'fr'];
const TIRMIDHI_URL = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-tirmidhi/3507.json';

function build(previous = []) {
  const prev = new Map(previous.map(r => [r.id, r]));
  const keep = (id, text) => {
    const p = prev.get(id);
    return p && (p.text || p.arabic) === text ? p.source.verified_by || '' : '';
  };
  const names = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'names.json'), 'utf8'));
  const audit = JSON.parse(fs.readFileSync(path.join(ROOT, 'sources', 'names-audit.json'), 'utf8'));
  const absent = new Set(audit.not_found.map(n => n.id));
  const items = [];

  for (const n of names) {
    const id = `name-${n.id}`;
    items.push({
      id, group: 'names', name_id: n.id, arabic: n.arabic, transliteration: n.transliteration,
      rejected: 'The only source on record is graded Daif. Never shown until a sahih or hasan source or an ayah is recorded for it.',
      ...(absent.has(n.id) ? { note: 'Not found in the fetched hadith text by exact spelling. See sources/names-audit.json.' } : {}),
      source: {
        source_id: 'tirmidhi', reference: '3507',
        grading: 'Daif (Al-Albani, Ahmad Shakir, Zubair Ali Zai)',
        copied_from: TIRMIDHI_URL, verified_by: '',
      },
    });
  }

  for (const lang of LANGS) {
    const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'translations', `${lang}.json`), 'utf8'));
    for (const n of names) {
      const text = map[String(n.id)];
      if (!text) continue;
      const id = `gloss-${lang}-${n.id}`;
      items.push({
        id, group: `gloss-${lang}`, lang, name_id: n.id, text,
        source: {
          source_id: 'allahin99ismi', reference: `name ${n.id}`, grading: '',
          copied_from: 'https://allahin99ismi.com/ (per in-app credit; not re-fetched or compared)',
          verified_by: keep(id, text),
        },
      });
    }
  }

  const i18n = fs.readFileSync(path.join(ROOT, 'i18n.js'), 'utf8');
  const grab = key => [...i18n.matchAll(new RegExp(`${key}: ("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')`, 'g'))].map(m => eval(m[1]));
  const arabic = grab('duaArabic');
  const translated = grab('duaTranslation');
  const duaSource = (id, text) => ({
    source_id: 'unknown_legacy', reference: 'dedication page', grading: '',
    copied_from: 'unknown', verified_by: keep(id, text),
  });
  items.push({
    id: 'dedication-dua', group: 'dedication', arabic: arabic[0],
    note: 'Reads like the funeral supplication put in the plural, so it is adapted and not verbatim. No source on record. Also covers the basmala shown above it.',
    source: duaSource('dedication-dua', arabic[0]),
  });
  LANGS.forEach((lang, i) => {
    if (!translated[i] || lang === 'ar') return;
    const id = `dedication-dua-${lang}`;
    items.push({ id, group: 'dedication', lang, text: translated[i], source: duaSource(id, translated[i]) });
  });
  return { items };
}

module.exports = { build, OUT };

if (require.main === module) {
  const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')).items : [];
  const out = build(previous);
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
  const groups = {};
  out.items.forEach(r => { groups[r.group] = (groups[r.group] || 0) + 1; });
  console.log('legacy records:', JSON.stringify(groups));
}
