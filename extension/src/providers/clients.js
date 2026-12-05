// src/providers/clients.js
// One async function per provider. Each takes (apiKey, system, user, meta)
// and returns a plain string comment, or throws an Error with a readable message.

import { PROVIDERS } from './registry.js';

// An MV3 service worker can be stopped while a fetch hangs for 30s, which would
// leave the panel with a generic error. Give up first, with a readable one.
const TIMEOUT_MS = 25000;

/** Turn an HTTP failure into something the user can act on, never echoing the key. */
export function describeFailure(status, detail, meta, apiKey) {
  const { label, model } = meta;
  if (status === 401 || status === 403 || (status === 400 && /api[ _-]?key/i.test(detail))) {
    return `${label} rejected your API key. Check the key and your account access in Settings.`;
  }
  if (status === 429) return `${label} rate limit or quota reached. Wait a moment or check your plan.`;
  if (status === 404) return `${label} did not find the model ${model}. Update Notidem or pick another provider in Settings.`;
  if (status >= 500) return `${label} is having trouble right now (HTTP ${status}). Try again in a moment.`;
  const safe = apiKey ? String(detail || '').split(apiKey).join('[key]') : String(detail || '');
  return safe || `Request failed (HTTP ${status})`;
}

async function postJson(url, headers, body, meta, apiKey) {
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    throw new Error(err?.name === 'TimeoutError'
      ? `${meta.label} took too long to answer. Try again.`
      : `Could not reach ${meta.label}. Check your connection and try again.`);
  }
  if (!res.ok) {
    let detail = '';
    try {
      const data = await res.json();
      detail = data?.error?.message || data?.message || '';
    } catch {
      /* body is not JSON */
    }
    throw new Error(describeFailure(res.status, detail, meta, apiKey));
  }
  return res.json();
}

function requireText(text) {
  const t = (text || '').trim();
  if (!t) throw new Error('Empty response from the model. Try again.');
  return t;
}

// ---- OpenAI-compatible (Groq + OpenAI share the same schema) ----------------

async function callOpenAICompatible(url, apiKey, system, user, meta) {
  const data = await postJson(url, { Authorization: `Bearer ${apiKey}` }, {
    model: meta.model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    ...meta.params,
  }, meta, apiKey);
  return requireText(data?.choices?.[0]?.message?.content);
}

// ---- Gemini -----------------------------------------------------------------

async function callGemini(apiKey, system, user, meta) {
  // The key goes in a header: query strings end up in logs and error reports.
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${meta.model}:generateContent`;
  const data = await postJson(url, { 'x-goog-api-key': apiKey }, {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: 'user', parts: [{ text: user }] }],
    generationConfig: meta.params,
  }, meta, apiKey);
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return requireText(parts.filter((p) => !p.thought).map((p) => p.text || '').join(''));
}

// ---- Claude (Anthropic) -----------------------------------------------------

async function callClaude(apiKey, system, user, meta) {
  const data = await postJson('https://api.anthropic.com/v1/messages', {
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01',
    'anthropic-dangerous-direct-browser-access': 'true',
  }, {
    model: meta.model,
    ...meta.params,
    system,
    messages: [{ role: 'user', content: user }],
  }, meta, apiKey);
  return requireText((data?.content || []).filter((b) => b.type === 'text').map((b) => b.text).join(''));
}

// ---- Dispatcher -------------------------------------------------------------

export async function generateComment({ provider, apiKey, system, user }) {
  const meta = PROVIDERS[provider];
  if (!meta) throw new Error(`Unknown provider: ${provider}`);
  if (!apiKey) throw new Error(`No API key set for ${meta.label}.`);

  switch (provider) {
    case 'groq':
      return callOpenAICompatible('https://api.groq.com/openai/v1/chat/completions', apiKey, system, user, meta);
    case 'openai':
      return callOpenAICompatible('https://api.openai.com/v1/chat/completions', apiKey, system, user, meta);
    case 'gemini':
      return callGemini(apiKey, system, user, meta);
    case 'claude':
      return callClaude(apiKey, system, user, meta);
    default:
      throw new Error(`Unsupported provider: ${provider}`);
  }
}
