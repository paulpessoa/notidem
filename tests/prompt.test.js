import { test } from 'node:test';
import assert from 'node:assert/strict';
import { composeProfile, cleanOutput } from '../extension/src/lib/prompt.js';

test('quotes are stripped only when they wrap the whole draft', () => {
  assert.equal(cleanOutput('"Nice point."'), 'Nice point.');
  assert.equal(cleanOutput('"Done" is not "shipped"'), '"Done" is not "shipped"');
});

test('a nearly full profile does not let one file crowd out the budget', () => {
  const files = Array.from({ length: 8 }, (_, i) => ({ name: `f${i}`, kind: 'notes', enabled: true, text: 'z'.repeat(5000) }));
  const out = composeProfile({ bio: 'b'.repeat(5600), files });
  assert.ok(!out.includes('zzz'));
  assert.ok(out.length <= 6000);
});
