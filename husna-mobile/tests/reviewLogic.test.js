const test = require('node:test');
const assert = require('node:assert');
const R = require('../utils/reviewLogic');
const { upcomingReminders } = require('../utils/reminderLogic');
const { getNameOfTheDay } = require('../utils/nameOfTheDay');

const ALL = Array.from({ length: 99 }, (_, i) => i + 1);
const D = '2026-12-05';

test('addDays crosses month and year ends', () => {
  assert.strictEqual(R.addDays('2026-12-31', 1), '2027-01-01');
  assert.strictEqual(R.addDays('2026-02-28', 2), '2026-03-02');
});

test('first session offers five new names and nothing due', () => {
  const s = R.buildSession({}, ALL, D, null);
  assert.deepStrictEqual(s.due, []);
  assert.deepStrictEqual(s.fresh, [1, 2, 3, 4, 5]);
});

test('new names stop once the daily quota is used', () => {
  assert.deepStrictEqual(R.buildSession({}, ALL, D, { day: D, count: 5 }).fresh, []);
  assert.deepStrictEqual(R.buildSession({}, ALL, D, { day: D, count: 3 }).fresh, [1, 2]);
  assert.strictEqual(R.buildSession({}, ALL, D, { day: '2026-12-04', count: 5 }).fresh.length, 5);
});

test('a correct answer moves the name up a box and further out', () => {
  let s = R.answer({}, 7, true, D);
  assert.deepStrictEqual(s[7], { box: 1, due: '2026-12-06' });
  s = R.answer(s, 7, true, '2026-12-06');
  assert.deepStrictEqual(s[7], { box: 2, due: '2026-12-08' });
});

test('a wrong answer sends the name back to tomorrow', () => {
  const s = R.answer({ 7: { box: 5, due: D } }, 7, false, D);
  assert.deepStrictEqual(s[7], { box: 1, due: '2026-12-06' });
});

test('the top box is a ceiling', () => {
  const s = R.answer({ 7: { box: 6, due: D } }, 7, true, D);
  assert.deepStrictEqual(s[7], { box: 6, due: '2027-01-04' });
});

test('due names come oldest first and exclude future ones', () => {
  const state = { 3: { box: 1, due: D }, 9: { box: 2, due: '2026-12-01' }, 4: { box: 1, due: '2026-12-09' } };
  assert.deepStrictEqual(R.dueIds(state, D), [9, 3]);
});

test('reviews are capped per session', () => {
  const state = {};
  ALL.forEach(id => { state[id] = { box: 1, due: D }; });
  assert.strictEqual(R.buildSession(state, ALL, D, null).due.length, R.MAX_REVIEWS);
});

test('summary buckets all 99 names', () => {
  const state = { 1: { box: 1, due: D }, 2: { box: 3, due: D }, 3: { box: 6, due: D } };
  assert.deepStrictEqual(R.summary(state, ALL), { fresh: 96, learning: 1, known: 1, mastered: 1 });
});

test('options contain the answer once plus three others', () => {
  const o = R.buildOptions(10, ALL);
  assert.strictEqual(o.length, 4);
  assert.strictEqual(new Set(o).size, 4);
  assert.ok(o.includes(10));
});

test('recordIntroduced accumulates within a day', () => {
  assert.deepStrictEqual(R.recordIntroduced({ day: D, count: 2 }, D, 3), { day: D, count: 5 });
  assert.deepStrictEqual(R.recordIntroduced({ day: 'x', count: 2 }, D, 3), { day: D, count: 3 });
});

test('reminders skip a time already passed today and carry that day\'s name', () => {
  const now = new Date(2026, 11, 5, 10, 0, 0);
  const list = upcomingReminders(now, 3, 9);
  assert.strictEqual(list.length, 3);
  assert.strictEqual(list[0].at.getDate(), 6);
  assert.strictEqual(list[0].nameId, getNameOfTheDay(new Date(2026, 11, 6)).nameId);
  const early = upcomingReminders(new Date(2026, 11, 5, 7, 0, 0), 3, 9);
  assert.strictEqual(early[0].at.getDate(), 5);
});
