import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// Content scripts are classic scripts sharing one global, so load them that way.
function load(...files) {
  const sandbox = { getComputedStyle: () => ({}), location: { href: 'https://x.com/home' } };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const f of files) vm.runInContext(fs.readFileSync(new URL(`../extension/src/content/${f}`, import.meta.url), 'utf8'), sandbox);
  return sandbox;
}

test('an inserted draft is recognised even when split into paragraphs', () => {
  const { draftLanded } = load('registry.js').__notidem.util;
  assert.ok(draftLanded('', 'Great.\n\n\nI agree with this.', 'Great.\nI agree with this.'));
  assert.ok(!draftLanded('Same text here', 'Same text here', 'Same text here'));
  assert.ok(draftLanded('Same text here', 'Same text hereSame text here', 'Same text here'));
});

test('X: a new-post dialog never borrows a tweet from the timeline behind it', () => {
  const sandbox = load('registry.js', 'platforms/x.js');
  sandbox.document = { querySelectorAll: () => [{ getBoundingClientRect: () => ({ top: 0 }) }] };
  const adapter = sandbox.__notidem.adapters[0];
  const emptyDialog = { querySelectorAll: () => [] };
  assert.equal(adapter.detectMode({ closest: () => emptyDialog }), null);
});
