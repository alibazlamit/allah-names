const test = require('node:test');
const assert = require('node:assert');
const L = require('../utils/adhkarLogic');

const src = v => ({ source_id: 'hisn', reference: 'x', copied_from: 'u', verified_by: v });
const items = [
  { id: 1, moments: ['morning', 'evening'], repeat: 1, source: src('Ali'), translations: { en: { text: 'a', source: src('') } } },
  { id: 2, moments: ['morning'], repeat: 3, source: src(''), translations: {} },
  { id: 3, moments: ['after_prayer'], repeat: 1, source: {}, translations: {} },
];

test('release shows only verified items, dev shows sourced ones', () => {
  assert.deepStrictEqual(L.itemsFor(items, 'morning', false).map(i => i.id), [1]);
  assert.deepStrictEqual(L.itemsFor(items, 'morning', true).map(i => i.id), [1, 2]);
});

test('an unsourced item never shows and its moment disappears', () => {
  assert.deepStrictEqual(L.itemsFor(items, 'after_prayer', true), []);
  assert.deepStrictEqual(L.availableMoments(items, true), ['morning', 'evening']);
  assert.deepStrictEqual(L.availableMoments([], true), []);
});

test('translation is gated separately from the Arabic', () => {
  assert.strictEqual(L.translationFor(items[0], 'en', false), null);
  assert.strictEqual(L.translationFor(items[0], 'en', true).text, 'a');
  assert.strictEqual(L.translationFor(items[0], 'tr', true).lang, 'en');
  assert.strictEqual(L.translationFor(items[0], 'ar', true), null);
});

test('progress resets on a new day and survives the same day', () => {
  const p = { day: '2026-12-05', counts: { 'morning:1': 1 }, completed: ['morning'] };
  assert.strictEqual(L.loadProgress(p, '2026-12-05'), p);
  assert.deepStrictEqual(L.loadProgress(p, '2026-12-06'), L.emptyProgress('2026-12-06'));
  assert.deepStrictEqual(L.loadProgress(null, '2026-12-06'), L.emptyProgress('2026-12-06'));
  assert.deepStrictEqual(L.loadProgress({ day: '2026-12-06' }, '2026-12-06'), L.emptyProgress('2026-12-06'));
});

test('tapping counts up to the repeat and stops', () => {
  let p = L.emptyProgress('d');
  for (let i = 0; i < 5; i++) p = L.tapItem(p, 'morning', items[1]);
  assert.strictEqual(L.countOf(p, 'morning', items[1]), 3);
  assert.strictEqual(L.isItemDone(p, 'morning', items[1]), true);
});

test('the same dhikr is tracked separately for morning and evening', () => {
  const p = L.tapItem(L.emptyProgress('d'), 'morning', items[0]);
  assert.strictEqual(L.isItemDone(p, 'morning', items[0]), true);
  assert.strictEqual(L.isItemDone(p, 'evening', items[0]), false);
});

test('a moment is done when every item is done', () => {
  const list = L.itemsFor(items, 'morning', true);
  let p = L.tapItem(L.emptyProgress('d'), 'morning', items[0]);
  assert.strictEqual(L.isMomentDone(p, 'morning', list), false);
  for (let i = 0; i < 3; i++) p = L.tapItem(p, 'morning', items[1]);
  assert.strictEqual(L.isMomentDone(p, 'morning', list), true);
  assert.strictEqual(L.isMomentDone(p, 'morning', []), false);
});

test('start again clears one moment but keeps the completed mark', () => {
  let p = L.tapItem(L.emptyProgress('d'), 'morning', items[0]);
  p = L.tapItem(p, 'evening', items[0]);
  p = L.markCompleted(L.markCompleted(p, 'morning'), 'morning');
  p = L.resetMoment(p, 'morning');
  assert.deepStrictEqual(p.counts, { 'evening:1': 1 });
  assert.deepStrictEqual(p.completed, ['morning']);
});

test('a translation without its own transliteration borrows the English one when that may show', () => {
  const item = v => ({ translations: {
    en: { text: 'a', transliteration: 'nass', source: src(v) },
    tr: { text: 'b', source: src('Ali') },
  } });
  assert.deepStrictEqual([L.translationFor(item('Ali'), 'tr', false).text, L.translationFor(item('Ali'), 'tr', false).transliteration], ['b', 'nass']);
  assert.strictEqual(L.translationFor(item(''), 'tr', false).transliteration, '');
});
