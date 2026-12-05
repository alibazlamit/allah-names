const test = require('node:test');
const assert = require('node:assert');
const { visibility } = require('../utils/legacyGateLogic');

const src = v => ({ source_id: 's', reference: 'r', copied_from: 'u', verified_by: v });
const make = (namesBy, enBy, frBy, duaBy) => [
  { id: 'name-1', group: 'names', source: src(namesBy) },
  { id: 'name-2', group: 'names', source: src(namesBy) },
  { id: 'gloss-en-1', group: 'gloss-en', source: src(enBy) },
  { id: 'gloss-fr-1', group: 'gloss-fr', source: src(frBy) },
  { id: 'dedication-dua', group: 'dedication', source: src(duaBy) },
  { id: 'dedication-dua-en', group: 'dedication', source: src(duaBy) },
];
const LANGS = ['en', 'fr'];

test('release hides every legacy group until it is signed', () => {
  const v = visibility(make('', '', '', ''), LANGS, false);
  assert.deepStrictEqual([v.names, v.gloss.en, v.gloss.fr, v.core, v.dedicationDua], [false, false, false, false, false]);
});

test('dev shows unsigned legacy content', () => {
  const v = visibility(make('', '', '', ''), LANGS, true);
  assert.deepStrictEqual([v.names, v.gloss.en, v.core, v.dedicationDua], [true, true, true, true]);
});

test('the app core needs both the names and the English meanings signed', () => {
  assert.strictEqual(visibility(make('Ali', '', '', ''), LANGS, false).core, false);
  assert.strictEqual(visibility(make('', 'Ali', '', ''), LANGS, false).core, false);
  assert.strictEqual(visibility(make('Ali', 'Ali', '', ''), LANGS, false).core, true);
});

test('one unsigned name keeps the whole list hidden', () => {
  const records = make('Ali', 'Ali', '', '');
  records[1].source.verified_by = '';
  assert.strictEqual(visibility(records, LANGS, false).names, false);
});

test('each language and the dedication dua are signed separately', () => {
  const v = visibility(make('Ali', 'Ali', '', 'Ali'), LANGS, false);
  assert.strictEqual(v.gloss.fr, false);
  assert.strictEqual(v.dedicationDua, true);
  assert.strictEqual(v.dedicationDuaText('en'), true);
  assert.strictEqual(v.dedicationDuaText('fr'), false);
});

test('a rejected record is never shown, even signed and in dev', () => {
  const records = make('Ali', 'Ali', 'Ali', 'Ali');
  records[0].rejected = 'weak source';
  assert.strictEqual(visibility(records, LANGS, true).names, false);
  assert.strictEqual(visibility(records, LANGS, true).core, false);
  assert.strictEqual(visibility(records, LANGS, false).gloss.en, true);
});
