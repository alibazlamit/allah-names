const { canShow } = require('./contentGate');

function ayahForName(items, nameId, showUnverified) {
  const item = items.find(i => i.name_id === nameId);
  return item && canShow(item.source, showUnverified) ? item : null;
}

function ayahTranslation(item, lang, showUnverified) {
  if (!item || lang === 'ar') return null;
  for (const l of [lang, 'en']) {
    const tr = item.translations && item.translations[l];
    if (tr && canShow(tr.source, showUnverified)) return tr;
  }
  return null;
}

function shuffled(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function buildAyahQuestions(items, allNameIds, showUnverified, count = 10, random = Math.random) {
  const visible = items.filter(i => canShow(i.source, showUnverified));
  const byRef = new Map();
  for (const item of shuffled(visible, random)) {
    if (!byRef.has(item.reference)) byRef.set(item.reference, item);
  }
  const questions = [];
  for (const item of byRef.values()) {
    const present = new Set([item.name_id, ...(item.names_present || [])]);
    const pool = allNameIds.filter(id => !present.has(id));
    if (pool.length < 3) continue;
    const distractors = shuffled(pool, random).slice(0, 3);
    questions.push({ item, answer: item.name_id, options: shuffled([item.name_id, ...distractors], random) });
    if (questions.length >= count) break;
  }
  return questions;
}

module.exports = { ayahForName, ayahTranslation, buildAyahQuestions };
