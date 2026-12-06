// src/providers/clients.js
// One async function per provider. Each takes (apiKey, system, user, meta)
// and returns a plain string comment, or throws an Error with a readable message.

import { PROVIDERS } from './registry.js';

// An MV3 service worker can be stopped while a fetch hangs for 30s, which would
// leave the panel with a generic error. Give up first, with a readable one.
const TIMEOUT_MS = 25000;

// Providers answer a retired model with 404, or with 400 plus a message about the model.
function isModelProblem(detail) {
  return /model/i.test(detail || '') && /(not exist|not found|decommission|deprecat|retired|no longer|unsupported|invalid)/i.test(detail || '');
}

const MODEL_ID = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,99}$/;

/** A user-typed model id, or '' when it is empty or not a plausible id (never used in a URL or body unchecked). */
export function cleanModelId(value) {
  const v = String(value ?? '').trim();
  return MODEL_ID.test(v) && !v.includes('..') ? v : '';
}

/** Turn an HTTP failure into something the user can act on, never echoing the key. */
export function describeFailure(status, detail, meta, apiKey) {
  const { label, model } = meta;
  if (status === 401 || status === 403 || (status === 400 && /api[ _-]?key/i.test(detail))) {
    return `${label} rejected your API key. Check the key and your account access in Settings.`;
  }
  if (status === 429) return `${label} rate limit or quota reached. Wait a moment or check your plan.`;
  if (status === 404 || (status === 400 && isModelProblem(detail))) {
    return `${label} says the model "${model}" does not exist or is no longer available. Open Settings, AI provider, and change the model (or clear the field to use the default).`;
  }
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
    const failure = new Error(describeFailure(res.status, detail, meta, apiKey));
    failure.isModelError = res.status === 404 || (res.status === 400 && isModelProblem(detail));
    throw failure;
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
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(meta.model)}:generateContent`;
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

export async function generateComment({ provider, apiKey, system, user, model }) {
  const base = PROVIDERS[provider];
  if (!base) throw new Error(`Unknown provider: ${provider}`);
  if (!apiKey) throw new Error(`No API key set for ${base.label}.`);

  // The user may pick the model. If that custom model is gone, retry once with
  // the built-in default so a typo or a retired id does not block drafting.
  const custom = cleanModelId(model);
  if (custom && custom !== base.model) {
    try {
      return await dispatch(provider, apiKey, system, user, { ...base, model: custom });
    } catch (err) {
      if (!err?.isModelError) throw err;
      return dispatch(provider, apiKey, system, user, base);
    }
  }
  return dispatch(provider, apiKey, system, user, base);
}

function dispatch(provider, apiKey, system, user, meta) {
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
