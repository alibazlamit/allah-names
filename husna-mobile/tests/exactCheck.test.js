const test = require('node:test');
const assert = require('node:assert');
const { parseTanzil, checkAdhkar, checkAyat } = require('../scripts/lib/exactCheck');

const rows = {
  ar: [{ ID: 1, ARABIC_TEXT: ' نص ', REPEAT: '3' }],
  en: [{ ID: 1, TRANSLATED_TEXT: 'text', LANGUAGE_ARABIC_TRANSLATED_TEXT: 'nass' }],
};
const rowsFor = lang => rows[lang];
const dhikr = (over = {}) => ({
  id: 1, chapter: 27, arabic: 'نص', repeat: 3,
  translations: { en: { text: 'text', transliteration: 'nass' } }, ...over,
});

test('parseTanzil reads sura|ayah|text lines and skips the rest', () => {
  const map = parseTanzil('1|1|first\n# comment\n2|255|second \n');
  assert.strictEqual(map.size, 2);
  assert.strictEqual(map.get('2:255'), 'second');
});

test('an exact copy of a dhikr passes', () => {
  assert.deepStrictEqual(checkAdhkar([dhikr()], rowsFor), { problems: [], compared: 4 });
});

test('one changed character in the Arabic fails', () => {
  assert.strictEqual(checkAdhkar([dhikr({ arabic: 'نصّ' })], rowsFor).problems.length, 1);
});

test('a changed repeat count or translation fails', () => {
  assert.strictEqual(checkAdhkar([dhikr({ repeat: 1 })], rowsFor).problems.length, 1);
  assert.strictEqual(checkAdhkar([dhikr({ translations: { en: { text: 'Text', transliteration: 'nass' } } })], rowsFor).problems.length, 1);
});

test('a dhikr that is not in the source fails', () => {
  assert.strictEqual(checkAdhkar([dhikr({ id: 9 })], rowsFor).problems.length, 1);
});

test('ayat are compared with the source by reference', () => {
  const ar = parseTanzil('2|255|اية');
  const en = parseTanzil('2|255|verse');
  const item = { name_id: 1, reference: '2:255', arabic: 'اية', translations: { en: { text: 'verse' } } };
  assert.deepStrictEqual(checkAyat([item], ar, { en }), { problems: [], compared: 2 });
  assert.strictEqual(checkAyat([{ ...item, arabic: 'ايه' }], ar, { en }).problems.length, 1);
  assert.strictEqual(checkAyat([{ ...item, reference: '2:256' }], ar, { en }).problems.length, 2);
  assert.strictEqual(checkAyat([item], ar, {}).problems.length, 1);
});

test('a copied translation must be an exact passage of the downloaded book', () => {
  const book = () => 'Page 1\nIn the name\n  of Allah.\n12';
  const withTr = text => dhikr({ translations: { en: { text: 'text', transliteration: 'nass' }, tr: { text } } });
  assert.deepStrictEqual(checkAdhkar([withTr('In the name of Allah.')], rowsFor, book), { problems: [], compared: 5 });
  assert.strictEqual(checkAdhkar([withTr('In the Name of Allah.')], rowsFor, book).problems.length, 1);
  assert.strictEqual(checkAdhkar([withTr('In the name  of Allah.')], rowsFor, book).problems.length, 1);
  assert.strictEqual(checkAdhkar([withTr('In the name of Allah.')], rowsFor, () => null).problems.length, 1);
});

test('a Quran passage in a dhikr must equal the verses of the downloaded translation', () => {
  const map = parseTanzil('112|1|one\n112|2|two');
  const withQ = text => dhikr({ translations: { en: { text: 'text', transliteration: 'nass' }, ur: { text, verses: ['112:1', '112:2'] } } });
  assert.deepStrictEqual(checkAdhkar([withQ('one two')], rowsFor, null, () => map), { problems: [], compared: 5 });
  assert.strictEqual(checkAdhkar([withQ('one  two')], rowsFor, null, () => map).problems.length, 1);
  assert.strictEqual(checkAdhkar([withQ('one two')], rowsFor, null, () => parseTanzil('112|1|one')).problems.length, 1);
});

test('a passage the book prints in pieces passes only when every piece is exact and in book order', () => {
  const book = () => 'first half\n[footnote]\nsecond half';
  const withParts = (parts, text = parts.join(' ')) => dhikr({ translations: { en: { text: 'text', transliteration: 'nass' }, tr: { text, parts } } });
  assert.strictEqual(checkAdhkar([withParts(['first half', 'second half'])], rowsFor, book).problems.length, 0);
  assert.strictEqual(checkAdhkar([withParts(['second half', 'first half'])], rowsFor, book).problems.length, 1);
  assert.strictEqual(checkAdhkar([withParts(['first half', 'second Half'])], rowsFor, book).problems.length, 1);
  assert.strictEqual(checkAdhkar([withParts(['first half', 'second half'], 'first half and second half')], rowsFor, book).problems.length, 1);
});

test('a machine translation must equal the saved service output for the current English and not be rejected', () => {
  const m = over => () => ({ items: { 1: { source_text: 'text', text: 'ceviri' } }, ...over });
  const withM = text => dhikr({ translations: { en: { text: 'text', transliteration: 'nass' }, tr: { text, machine: true } } });
  assert.strictEqual(checkAdhkar([withM('ceviri')], rowsFor, null, null, m()).problems.length, 0);
  assert.strictEqual(checkAdhkar([withM('Ceviri')], rowsFor, null, null, m()).problems.length, 1);
  assert.strictEqual(checkAdhkar([withM('ceviri')], rowsFor, null, null, m({ rejected: { 1: 'bad' } })).problems.length, 1);
  assert.strictEqual(checkAdhkar([withM('ceviri')], rowsFor, null, null, m({ items: { 1: { source_text: 'old', text: 'ceviri' } } })).problems.length, 1);
});
