const test = require('node:test');
const assert = require('node:assert');
const P = require('../utils/planLogic');
const { buildShareText } = require('../utils/shareText');

test('thirty days cover all 99 names exactly once, in order', () => {
  const all = [];
  for (let d = 1; d <= P.PLAN_DAYS; d++) {
    const ids = P.namesForDay(d);
    assert.ok(ids.length === 3 || ids.length === 4);
    all.push(...ids);
  }
  assert.deepStrictEqual(all, Array.from({ length: 99 }, (_, i) => i + 1));
});

test('day number counts from the start day across months', () => {
  assert.strictEqual(P.dayNumber('2026-12-05', '2026-12-05'), 1);
  assert.strictEqual(P.dayNumber('2026-12-05', '2027-01-03'), 30);
});

test('status moves from not started to active to finished', () => {
  assert.strictEqual(P.planStatus(null, '2026-12-05').state, 'not_started');
  const plan = P.startPlan('2026-12-05');
  const first = P.planStatus(plan, '2026-12-05');
  assert.deepStrictEqual([first.state, first.day, first.ids, first.doneToday], ['active', 1, [1, 2, 3], false]);
  assert.strictEqual(P.planStatus(plan, '2027-01-04').state, 'finished');
});

test('marking a day done is recorded once and a missed day is simply not there', () => {
  let plan = P.startPlan('2026-12-05');
  plan = P.markDayDone(P.markDayDone(plan, '2026-12-05'), '2026-12-05');
  plan = P.markDayDone(plan, '2026-12-07');
  assert.deepStrictEqual(plan.done, [1, 3]);
  assert.strictEqual(P.planStatus(plan, '2026-12-07').doneToday, true);
  assert.strictEqual(P.markDayDone(plan, '2027-02-01'), plan);
});

test('share text includes the ayah only when one is given', () => {
  const name = { arabic: 'ٱلسَّلَامُ', transliteration: 'As-Salam' };
  assert.strictEqual(buildShareText({ name, meaning: 'The Source of Peace', link: 'L' }), 'ٱلسَّلَامُ\nAs-Salam\nThe Source of Peace\n\nL');
  const withAyah = buildShareText({ name, meaning: 'm', ayah: 'A', ayahTranslation: 'T', ayahReference: 'Quran 59:23', link: 'L' });
  assert.strictEqual(withAyah, 'ٱلسَّلَامُ\nAs-Salam\nm\n\nA\nT\nQuran 59:23\n\nL');
});
