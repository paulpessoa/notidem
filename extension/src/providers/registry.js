// src/providers/registry.js
// Single source of truth for provider metadata, shared by UI and background.

export const PROVIDERS = {
  groq: {
    id: 'groq',
    label: 'Groq',
    emoji: '\u26a1',
    model: 'openai/gpt-oss-120b',
    modelLabel: 'GPT-OSS 120B \u00b7 free tier available',
    // Reasoning model: its thinking counts against the output budget.
    params: { max_completion_tokens: 1024, temperature: 0.7, reasoning_effort: 'low', include_reasoning: false },
    keyPlaceholder: 'gsk_\u2026',
    keyUrl: 'https://console.groq.com/keys',
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    emoji: '\ud83e\udd16',
    model: 'gpt-6-luna',
    modelLabel: 'GPT-6 Luna',
    params: { max_completion_tokens: 1024, reasoning_effort: 'none' },
    keyPlaceholder: 'sk-\u2026',
    keyUrl: 'https://platform.openai.com/api-keys',
  },
  gemini: {
    id: 'gemini',
    label: 'Gemini',
    emoji: '\ud83d\udc8e',
    model: 'gemini-3.5-flash-lite',
    modelLabel: 'Gemini 3.5 Flash-Lite \u00b7 free tier available',
    params: { maxOutputTokens: 1024, thinkingConfig: { thinkingLevel: 'MINIMAL' } },
    keyPlaceholder: 'AIza\u2026',
    keyUrl: 'https://aistudio.google.com/app/apikey',
  },
  claude: {
    id: 'claude',
    label: 'Claude',
    emoji: '\ud83d\udfe0',
    model: 'claude-haiku-4-5',
    modelLabel: 'Claude Haiku 4.5',
    params: { max_tokens: 320 },
    keyPlaceholder: 'sk-ant-\u2026',
    keyUrl: 'https://console.anthropic.com/settings/keys',
  },
};

export const PROVIDER_ORDER = ['groq', 'openai', 'gemini', 'claude'];

export function getProvider(id) {
  return PROVIDERS[id] || PROVIDERS.groq;
}
