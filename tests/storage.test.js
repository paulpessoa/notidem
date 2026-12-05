import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fakeChrome } from './helpers.js';
import { storage, sanitizeProfile } from '../extension/src/lib/storage.js';
import { encryptString } from '../extension/src/lib/crypto.js';

test('data written by the published 1.0.0 survives the upgrade', async () => {
  const data = fakeChrome();
  const sealed = await encryptString('test-key-not-real'); // same envelope as 1.0.0
  Object.assign(data, {
    profile: { manualText: 'Old bio', tone: 'Dry', pdfText: 'CV text', pdfName: 'cv.pdf' },
    apiKeys: { groq: sealed, openai: '', gemini: '', claude: '' },
    prefs: { provider: 'groq', language: 'Portuguese', defaultGoal: 'question', defaultLength: 'long' },
    history: [{ id: 1, comment: 'Old draft', postAuthor: 'Jane', postTitle: 'T', postUrl: '', savedAt: '2026-01-01' }],
  });

  const profile = await storage.getProfile();
  assert.equal(profile.version, 2);
  assert.equal(profile.bio, 'Old bio');
  assert.equal(profile.tone, 'Dry');
  assert.equal(profile.files[0].name, 'cv.pdf');
  assert.equal(profile.files[0].text, 'CV text');
  assert.equal(data.profile.version, 2, 'migration is persisted');
  assert.equal((await storage.getApiKeys()).groq, 'test-key-not-real');
  const prefs = await storage.getPrefs();
  assert.equal(prefs.language, 'Portuguese');
  assert.equal(prefs.defaultGoal, 'question');
  assert.equal(prefs.shareUsage, false);
  assert.equal((await storage.getHistory())[0].comment, 'Old draft');
});

test('copy followed by insert keeps a single history entry', async () => {
  fakeChrome();
  const entry = { comment: 'Hi', kind: 'comment', platform: 'x', postUrl: 'https://x.com/a/status/1' };
  await storage.addHistoryEntry(entry);
  await storage.addHistoryEntry(entry);
  assert.equal((await storage.getHistory()).length, 1);
  await storage.addHistoryEntry({ ...entry, comment: 'Other' });
  assert.equal((await storage.getHistory()).length, 2);
});

test('imported backups cannot smuggle markup or unknown fields', () => {
  const clean = sanitizeProfile({
    name: 42,
    apiKeys: { groq: 'x' },
    expertise: ['React', 7],
    links: [{ id: '"><img src=x>', label: 'L', url: 'https://example.com' }, null],
    files: [{ id: 'abc123', name: 'a.md', kind: '<b>', text: 'hello', enabled: false }],
  });
  assert.equal(clean.name, '');
  assert.ok(!('apiKeys' in clean));
  assert.deepEqual(clean.expertise, ['React']);
  assert.equal(clean.links.length, 1);
  assert.match(clean.links[0].id, /^[a-z0-9]+$/i);
  assert.deepEqual([clean.files[0].id, clean.files[0].kind, clean.files[0].enabled], ['abc123', 'other', false]);
});
