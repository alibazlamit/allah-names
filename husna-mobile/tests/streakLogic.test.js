const test = require('node:test');
const assert = require('node:assert');
const { localDayString, computeNext } = require('../utils/streakLogic');

test('localDayString zero-pads', () => {
  assert.strictEqual(localDayString(new Date(2026, 0, 5)), '2026-01-05');
  assert.strictEqual(localDayString(new Date(2026, 10, 23)), '2026-11-23');
});

test('first ever view starts streak at 1', () => {
  assert.deepStrictEqual(computeNext(0, null, '2026-08-08'),
    { count: 1, lastDay: '2026-08-08' });
});

test('viewing again same day is a no-op', () => {
  assert.deepStrictEqual(computeNext(5, '2026-08-08', '2026-08-08'),
    { count: 5, lastDay: '2026-08-08' });
});

test('yesterday-to-today increments', () => {
  assert.deepStrictEqual(computeNext(5, '2026-08-07', '2026-08-08'),
    { count: 6, lastDay: '2026-08-08' });
});

test('increment works across a month boundary', () => {
  assert.deepStrictEqual(computeNext(2, '2026-07-31', '2026-08-01'),
    { count: 3, lastDay: '2026-08-01' });
});

test('a missed day resets to 1', () => {
  assert.deepStrictEqual(computeNext(9, '2026-08-05', '2026-08-08'),
    { count: 1, lastDay: '2026-08-08' });
});
