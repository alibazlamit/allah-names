const { canShow } = require('./contentGate');

const MOMENTS = ['morning', 'evening', 'before_prayer', 'after_prayer'];

function itemsFor(items, moment, showUnverified) {
  return items.filter(i => i.moments.includes(moment) && canShow(i.source, showUnverified));
}

function availableMoments(items, showUnverified) {
  return MOMENTS.filter(m => itemsFor(items, m, showUnverified).length > 0);
}

function translationFor(item, lang, showUnverified) {
  if (lang === 'ar') return null;
  for (const l of [lang, 'en']) {
    const tr = item.translations && item.translations[l];
    if (tr && canShow(tr.source, showUnverified)) {
      const en = item.translations.en;
      const translit = tr.transliteration || (en && canShow(en.source, showUnverified) ? en.transliteration : '');
      return { ...tr, transliteration: translit, lang: l };
    }
  }
  return null;
}

const keyOf = (moment, id) => `${moment}:${id}`;

function emptyProgress(day) {
  return { day, counts: {}, completed: [] };
}

function loadProgress(stored, today) {
  if (stored && stored.day === today && stored.counts && Array.isArray(stored.completed)) return stored;
  return emptyProgress(today);
}

function countOf(progress, moment, item) {
  return progress.counts[keyOf(moment, item.id)] || 0;
}

function isItemDone(progress, moment, item) {
  return countOf(progress, moment, item) >= item.repeat;
}

function tapItem(progress, moment, item) {
  if (isItemDone(progress, moment, item)) return progress;
  const k = keyOf(moment, item.id);
  return { ...progress, counts: { ...progress.counts, [k]: countOf(progress, moment, item) + 1 } };
}

function doneCount(progress, moment, items) {
  return items.filter(i => isItemDone(progress, moment, i)).length;
}

function isMomentDone(progress, moment, items) {
  return items.length > 0 && doneCount(progress, moment, items) === items.length;
}

function markCompleted(progress, moment) {
  if (progress.completed.includes(moment)) return progress;
  return { ...progress, completed: [...progress.completed, moment] };
}

function resetMoment(progress, moment) {
  const counts = {};
  for (const [k, v] of Object.entries(progress.counts)) {
    if (!k.startsWith(moment + ':')) counts[k] = v;
  }
  return { ...progress, counts };
}

module.exports = {
  MOMENTS, itemsFor, availableMoments, translationFor, emptyProgress, loadProgress,
  countOf, isItemDone, tapItem, doneCount, isMomentDone, markCompleted, resetMoment,
};
