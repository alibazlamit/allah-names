const test = require('node:test');
const assert = require('node:assert');
const { getNameOfTheDay } = require('../utils/nameOfTheDay');

test('epoch day is name 1', () => {
  const r = getNameOfTheDay(new Date(2026, 0, 1, 12, 0));
  assert.deepStrictEqual(r, { nameId: 1, cycleDay: 1 });
});

test('second day is name 2', () => {
  const r = getNameOfTheDay(new Date(2026, 0, 2, 0, 0, 1));
  assert.deepStrictEqual(r, { nameId: 2, cycleDay: 2 });
});

test('same name all day until local midnight', () => {
  const morning = getNameOfTheDay(new Date(2026, 2, 5, 0, 0));
  const night = getNameOfTheDay(new Date(2026, 2, 5, 23, 59, 59));
  assert.deepStrictEqual(morning, night);
});

test('day 99 is name 99 and day 100 wraps to name 1', () => {
  const d99 = getNameOfTheDay(new Date(2026, 3, 9, 12, 0));
  const d100 = getNameOfTheDay(new Date(2026, 3, 10, 12, 0));
  assert.strictEqual(d99.nameId, 99);
  assert.strictEqual(d100.nameId, 1);
});

test('dates before the epoch still return a valid 1-99 id', () => {
  const r = getNameOfTheDay(new Date(2025, 11, 30, 12, 0));
  assert.ok(r.nameId >= 1 && r.nameId <= 99);
  assert.strictEqual(r.nameId, r.cycleDay);
});
