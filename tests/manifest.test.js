import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { analyticsConfigured, ANALYTICS } from '../extension/src/lib/analytics-config.js';
import { track } from '../extension/src/lib/analytics.js';

const url = (p) => new URL(`../extension/${p}`, import.meta.url);
const manifest = JSON.parse(fs.readFileSync(url('manifest.json'), 'utf8'));

test('version and store text limits', () => {
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.ok(manifest.name.length <= 75);
  assert.ok(manifest.description.length <= 132);
  assert.ok(!JSON.stringify(manifest).includes('—'));
});

test('permissions stay at the reviewed set', () => {
  assert.deepEqual(manifest.permissions, ['storage', 'activeTab', 'scripting']);
  assert.deepEqual(manifest.content_scripts.flatMap((c) => c.matches), ['https://www.linkedin.com/*', 'https://x.com/*']);
  assert.equal(manifest.host_permissions.length, 4);
});

test('CSP allows exactly the hosts the build can talk to', () => {
  const connect = manifest.content_security_policy.extension_pages.split('connect-src')[1].trim().split(/\s+/);
  const expected = ["'self'", ...manifest.host_permissions.map((h) => h.replace('/*', ''))];
  if (analyticsConfigured()) expected.push(new URL(ANALYTICS.endpoint).origin);
  assert.deepEqual(connect.sort(), expected.sort());
});

test('unconfigured analytics never touches the network, even for votes', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = () => assert.fail('fetch must not be called');
  try {
    assert.equal((await track('platform_interest', {}, { explicit: true })).sent, false);
  } finally {
    globalThis.fetch = original;
  }
});

test('every file the manifest references exists', () => {
  const refs = [
    ...Object.values(manifest.icons), manifest.background.service_worker,
    manifest.action.default_popup, manifest.options_page,
    ...manifest.content_scripts.flatMap((c) => c.js),
  ];
  for (const ref of refs) assert.ok(fs.existsSync(url(ref)), ref);
});
