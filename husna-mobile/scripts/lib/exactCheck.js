function parseTanzil(text) {
  const map = new Map();
  for (const line of text.split('\n')) {
    const m = line.match(/^(\d+)\|(\d+)\|(.*)$/);
    if (m) map.set(`${m[1]}:${m[2]}`, m[3].trim());
  }
  return map;
}

function same(problems, where, stored, source) {
  if (source === undefined) problems.push(`${where}: not found in the downloaded source`);
  else if (stored !== source) problems.push(`${where}: differs from the downloaded source`);
}

const squash = s => s.replace(/\s+/g, ' ').trim();

function inOrder(book, parts) {
  let pos = -1;
  for (const p of parts) {
    if (!p || p !== squash(p)) return false;
    const i = book.indexOf(p, pos + 1);
    if (i < 0) return false;
    pos = i + p.length - 1;
  }
  return true;
}

function checkAdhkar(items, rowsFor, bookFor, quranFor, machineFor) {
  const problems = [];
  let compared = 0;
  for (const item of items) {
    const where = `adhkar no. ${item.id}`;
    const ar = (rowsFor('ar', item.chapter) || []).find(r => r.ID === item.id);
    if (!ar) { problems.push(`${where}: not found in the downloaded source`); continue; }
    same(problems, `${where} arabic`, item.arabic, ar.ARABIC_TEXT.trim());
    same(problems, `${where} repeat`, item.repeat, Number(ar.REPEAT) || 1);
    compared += 2;
    const en = item.translations && item.translations.en;
    if (en) {
      const row = (rowsFor('en', item.chapter) || []).find(r => r.ID === item.id);
      same(problems, `${where} english`, en.text, row && row.TRANSLATED_TEXT.trim());
      same(problems, `${where} transliteration`, en.transliteration, row && (row.LANGUAGE_ARABIC_TRANSLATED_TEXT || '').trim());
      compared += 2;
    }
    for (const [lang, t] of Object.entries(item.translations || {})) {
      if (lang === 'en') continue;
      if (t.machine) {
        const m = machineFor ? machineFor(lang) : null;
        const got = m && m.items[item.id];
        const ok = got && !(m.rejected || {})[item.id] && en && got.source_text === en.text;
        same(problems, `${where} ${lang} (machine)`, t.text, ok ? got.text : undefined);
        compared++;
        continue;
      }
      if (t.verses) {
        const map = quranFor ? quranFor(lang) : null;
        const parts = t.verses.map(v => (map ? map.get(v) : undefined));
        same(problems, `${where} ${lang}`, t.text, parts.includes(undefined) ? undefined : parts.join(' '));
        compared++;
        continue;
      }
      const book = bookFor ? bookFor(lang) : null;
      if (book === null || book === undefined) problems.push(`${where} ${lang}: not found in the downloaded source`);
      else if (!t.text || !inOrder(squash(book), t.parts || [t.text]) || t.text !== (t.parts || [t.text]).join(' ')) {
        problems.push(`${where} ${lang}: is not an exact passage of the downloaded book`);
      }
      compared++;
    }
  }
  return { problems, compared };
}

function checkAyat(items, arabicMap, translationMaps) {
  const problems = [];
  let compared = 0;
  for (const item of items) {
    const where = `ayah ${item.reference} (name ${item.name_id})`;
    same(problems, `${where} arabic`, item.arabic, arabicMap.get(item.reference));
    compared++;
    for (const [lang, t] of Object.entries(item.translations || {})) {
      const map = translationMaps[lang];
      same(problems, `${where} ${lang}`, t.text, map ? map.get(item.reference) : undefined);
      compared++;
    }
  }
  return { problems, compared };
}

module.exports = { parseTanzil, checkAdhkar, checkAyat };
