const test = require('node:test');
const assert = require('node:assert');
const { ayahForName, ayahTranslation, buildAyahQuestions } = require('../utils/ayahLogic');

const src = v => ({ source_id: 'quran_tanzil', reference: '1:1', copied_from: 'u', verified_by: v });
const mk = (id, ref, v, present = []) => ({
  id, name_id: id, reference: ref, arabic: 'x', names_present: present, source: src(v),
  translations: { en: { text: 'en', source: src(v) }, fr: { text: 'fr', source: src('') } },
});
const items = [mk(1, '1:1', 'Ali', [1, 2]), mk(2, '1:1', 'Ali', [1, 2]), mk(5, '59:23', ''), mk(8, '26:9', 'Ali')];
const ALL = Array.from({ length: 99 }, (_, i) => i + 1);

test('an unverified ayah is hidden in release and shown in dev', () => {
  assert.strictEqual(ayahForName(items, 5, false), null);
  assert.strictEqual(ayahForName(items, 5, true).reference, '59:23');
  assert.strictEqual(ayahForName(items, 77, true), null);
});

test('translation falls back to English when the language is unverified', () => {
  assert.strictEqual(ayahTranslation(items[0], 'fr', false).text, 'en');
  assert.strictEqual(ayahTranslation(items[0], 'fr', true).text, 'fr');
  assert.strictEqual(ayahTranslation(items[0], 'ar', true), null);
  assert.strictEqual(ayahTranslation(null, 'en', true), null);
});

test('each ayah is asked once even when it serves two names', () => {
  const q = buildAyahQuestions(items, ALL, true, 10);
  assert.strictEqual(q.length, 3);
  assert.strictEqual(new Set(q.map(x => x.item.reference)).size, 3);
});

test('distractors never include a name present in the ayah', () => {
  for (let run = 0; run < 50; run++) {
    for (const q of buildAyahQuestions(items, ALL, true, 10)) {
      assert.strictEqual(q.options.length, 4);
      assert.ok(q.options.includes(q.answer));
      const present = new Set(q.item.names_present);
      q.options.filter(o => o !== q.answer).forEach(o => assert.ok(!present.has(o)));
    }
  }
});

test('release builds only quiz on verified ayat', () => {
  const q = buildAyahQuestions(items, ALL, false, 10);
  assert.ok(q.every(x => x.item.source.verified_by));
  assert.strictEqual(q.length, 2);
});
