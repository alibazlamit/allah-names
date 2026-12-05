const test = require('node:test');
const assert = require('node:assert');
const { isSourced, gradeAccepted, isVerified, canShow, resolveShowUnverified } = require('../utils/contentGate');

const full = { source_id: 'muslim', reference: '591', copied_from: 'https://example.org/591', verified_by: '' };

test('a record needs source, reference and copied_from', () => {
  assert.strictEqual(isSourced(full), true);
  assert.strictEqual(isSourced({ ...full, reference: '' }), false);
  assert.strictEqual(isSourced({ ...full, copied_from: '' }), false);
  assert.strictEqual(isSourced({ ...full, source_id: '' }), false);
  assert.strictEqual(isSourced(undefined), false);
});

test('only sahih and hasan gradings are accepted', () => {
  assert.strictEqual(gradeAccepted('Sahih'), true);
  assert.strictEqual(gradeAccepted('Hasan Sahih (Al-Albani)'), true);
  assert.strictEqual(gradeAccepted('Daif'), false);
  assert.strictEqual(gradeAccepted("Da'if"), false);
  assert.strictEqual(gradeAccepted('Hasan (Darussalam); Daif (Al-Albani)'), false);
  assert.strictEqual(gradeAccepted(''), false);
});

test('unverified records show only when the flag allows', () => {
  assert.strictEqual(canShow(full, false), false);
  assert.strictEqual(canShow(full, true), true);
});

test('verified records always show', () => {
  const v = { ...full, verified_by: 'Ali' };
  assert.strictEqual(isVerified(v), true);
  assert.strictEqual(canShow(v, false), true);
});

test('unsourced records never show, even in dev', () => {
  assert.strictEqual(canShow({ verified_by: 'Ali' }, true), false);
  assert.strictEqual(canShow(null, true), false);
});

test('flag overrides the dev default in both directions', () => {
  assert.strictEqual(resolveShowUnverified(undefined, true), true);
  assert.strictEqual(resolveShowUnverified(undefined, false), false);
  assert.strictEqual(resolveShowUnverified('0', true), false);
  assert.strictEqual(resolveShowUnverified('1', false), true);
});
