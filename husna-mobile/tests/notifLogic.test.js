const test = require('node:test');
const assert = require('node:assert');
const L = require('../utils/notifLogic');
const { getNameOfTheDay } = require('../utils/nameOfTheDay');

const on = (kinds, base = L.normalise(null, false)) => kinds.reduce((s, k) => L.setKind(s, k, { on: true }), base);

test('everything is off by default, and the old reminder switch carries over to Name of the Day', () => {
  assert.strictEqual(L.anyOn(L.normalise(null, false)), false);
  const carried = L.normalise(null, true);
  assert.deepStrictEqual(L.KINDS.filter(k => carried[k].on), ['name']);
  assert.strictEqual(L.normalise({ name: { on: false, hour: 9, minute: 0 } }, true).name.on, false);
});

test('broken saved settings fall back to the default time', () => {
  const s = L.normalise({ morning: { on: true, hour: 99, minute: 'x' }, streak: 'junk' }, false);
  assert.deepStrictEqual(s.morning, { on: true, hour: 7, minute: 0 });
  assert.deepStrictEqual(s.streak, { on: false, hour: 20, minute: 0 });
});

test('time steps wrap around midnight', () => {
  assert.deepStrictEqual(L.shiftTime({ on: true, hour: 23, minute: 30 }, 30), { on: true, hour: 0, minute: 0 });
  assert.deepStrictEqual(L.shiftTime({ on: true, hour: 0, minute: 0 }, -30), { on: true, hour: 23, minute: 30 });
  assert.strictEqual(L.formatTime({ hour: 7, minute: 0 }), '07:00');
});

test('only the kinds that are on are planned, adhkar and plan as one daily repeat each', () => {
  const now = new Date(2026, 11, 5, 10, 0, 0);
  assert.deepStrictEqual(L.planNotifications(L.normalise(null, false), now), []);
  const p = L.planNotifications(on(['morning', 'evening', 'plan']), now);
  assert.deepStrictEqual(p, [
    { kind: 'morning', daily: { hour: 7, minute: 0 } },
    { kind: 'evening', daily: { hour: 17, minute: 0 } },
    { kind: 'plan', daily: { hour: 12, minute: 0 } },
  ]);
});

test('Name of the Day skips a time already passed and carries each day\'s name', () => {
  const p = L.planNotifications(on(['name']), new Date(2026, 11, 5, 10, 0, 0));
  assert.strictEqual(p.length, 14);
  assert.strictEqual(p[0].at.getDate(), 6);
  assert.strictEqual(p[0].nameId, getNameOfTheDay(new Date(2026, 11, 6)).nameId);
  assert.strictEqual(L.planNotifications(on(['name']), new Date(2026, 11, 5, 7, 0, 0))[0].at.getDate(), 5);
});

test('the streak reminder is skipped today once today is done', () => {
  const now = new Date(2026, 11, 5, 10, 0, 0);
  assert.strictEqual(L.planNotifications(on(['streak']), now, { doneToday: false })[0].at.getDate(), 5);
  const done = L.planNotifications(on(['streak']), now, { doneToday: true });
  assert.strictEqual(done[0].at.getDate(), 6);
  assert.strictEqual(done.length, 7);
});

test('a kind the app does not offer is never planned, and the total stays under the iOS limit of 64', () => {
  const all = on(L.KINDS);
  const now = new Date(2026, 11, 5, 3, 0, 0);
  assert.ok(!L.planNotifications(all, now, { kinds: ['name', 'plan', 'streak'] }).some(p => p.kind === 'morning'));
  assert.ok(L.planNotifications(all, now).length <= 64);
});

test('every kind opens a screen', () => {
  for (const k of L.KINDS) assert.ok(['today', 'adhkar'].includes(L.TARGETS[k].view));
});
