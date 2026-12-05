const { canShow } = require('./contentGate');

function groupVisible(records, group, showUnverified) {
  const list = records.filter(r => r.group === group);
  return list.length > 0 && list.every(r => !r.rejected && canShow(r.source, showUnverified));
}

function recordVisible(records, id, showUnverified) {
  const record = records.find(r => r.id === id);
  return !!record && !record.rejected && canShow(record.source, showUnverified);
}

function visibility(records, langs, showUnverified) {
  const gloss = {};
  langs.forEach(l => { gloss[l] = groupVisible(records, `gloss-${l}`, showUnverified); });
  const names = groupVisible(records, 'names', showUnverified);
  return {
    names,
    gloss,
    core: names && gloss.en,
    dedicationDua: recordVisible(records, 'dedication-dua', showUnverified),
    dedicationDuaText: lang => recordVisible(records, `dedication-dua-${lang}`, showUnverified),
  };
}

module.exports = { groupVisible, recordVisible, visibility };
