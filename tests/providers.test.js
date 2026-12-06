import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { generateComment } from '../extension/src/providers/clients.js';
import { PROVIDERS, PROVIDER_ORDER } from '../extension/src/providers/registry.js';

const original = globalThis.fetch;
afterEach(() => { globalThis.fetch = original; });

const KEY = 'test-key-not-real';
const REPLY = {
  groq: { choices: [{ message: { content: 'ok' } }] },
  openai: { choices: [{ message: { content: 'ok' } }] },
  gemini: { candidates: [{ content: { parts: [{ text: 'thinking', thought: true }, { text: 'ok' }] } }] },
  claude: { content: [{ type: 'thinking', thinking: 'hm' }, { type: 'text', text: 'ok' }] },
};
// Model ids the providers have announced as shut down or about to be.
const RETIRED = ['llama-3.3-70b-versatile', 'gemini-1.5-flash', 'gemini-2.5-flash', 'gpt-4o-mini'];

function reply(status, body) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, headers: init.headers, body: JSON.parse(init.body) });
    return new Response(JSON.stringify(body), { status });
  };
  return calls;
}

for (const provider of PROVIDER_ORDER) {
  test(`${provider}: request goes to a declared host with the key outside the URL`, async () => {
    const calls = reply(200, REPLY[provider]);
    assert.equal(await generateComment({ provider, apiKey: KEY, system: 's', user: 'u' }), 'ok');
    assert.ok(!calls[0].url.includes(KEY));
    assert.ok(Object.values(calls[0].headers).some((v) => v.includes(KEY)));
    assert.ok(!RETIRED.includes(PROVIDERS[provider].model));
  });
}

test('errors are readable and never echo the key', async () => {
  const run = () => generateComment({ provider: 'openai', apiKey: KEY, system: 's', user: 'u' });
  reply(401, { error: { message: `Incorrect API key provided: ${KEY}` } });
  await assert.rejects(run, /rejected your API key/);
  reply(429, {});
  await assert.rejects(run, /rate limit or quota/);
  reply(404, {});
  await assert.rejects(run, /does not exist or is no longer available/);
  reply(400, { error: { message: `bad value ${KEY}` } });
  await assert.rejects(run, (e) => e.message === 'bad value [key]');
});

test('network failures and timeouts get their own message', async () => {
  const run = () => generateComment({ provider: 'groq', apiKey: KEY, system: 's', user: 'u' });
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(run, /Could not reach Groq/);
  globalThis.fetch = async () => { throw new DOMException('t', 'TimeoutError'); };
  await assert.rejects(run, /took too long/);
});

test('a custom model is sent; a retired one falls back to the default once', async () => {
  const bodies = [];
  globalThis.fetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    bodies.push(body.model);
    return body.model === 'gone-model'
      ? new Response(JSON.stringify({ error: { message: 'The model `gone-model` does not exist' } }), { status: 404 })
      : new Response(JSON.stringify(REPLY.groq), { status: 200 });
  };
  assert.equal(await generateComment({ provider: 'groq', apiKey: KEY, system: 's', user: 'u', model: 'gone-model' }), 'ok');
  assert.deepEqual(bodies, ['gone-model', PROVIDERS.groq.model]);
  bodies.length = 0;
  await generateComment({ provider: 'groq', apiKey: KEY, system: 's', user: 'u', model: 'my/custom-1' });
  assert.deepEqual(bodies, ['my/custom-1']);
});

test('an invalid model id is ignored, and a default that is gone gives a clear message', async () => {
  const calls = reply(200, REPLY.groq);
  await generateComment({ provider: 'groq', apiKey: KEY, system: 's', user: 'u', model: '../../x y' });
  assert.equal(calls[0].body.model, PROVIDERS.groq.model);
  reply(400, { error: { message: 'The model has been decommissioned' } });
  await assert.rejects(
    () => generateComment({ provider: 'groq', apiKey: KEY, system: 's', user: 'u' }),
    /does not exist or is no longer available/,
  );
});
