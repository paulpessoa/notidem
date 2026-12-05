# System design: Notidem

## Problem and user
People who reply on social networks and fall back to empty answers. Notidem drafts a specific reply from the visible post or conversation and the user's own profile. The user reviews it and posts it themselves.

## End-to-end flow

```mermaid
flowchart LR
  U[User] --> CS[Content script and Shadow DOM panel]
  U --> POP[Popup: Quick draft]
  U --> OPT[Options page]
  CS -->|runtime message| BG[Background service worker]
  POP -->|runtime message| BG
  OPT --> ST[(chrome.storage.local)]
  BG --> ST
  BG -->|HTTPS with user key| AI[OpenAI, Anthropic, Gemini or Groq]
  BG -. only if configured, disabled now .-> GA[Google Analytics 4]
```

One important action, drafting a comment:

1. The platform adapter finds a comment box and `core.js` adds the Notidem button.
2. On Generate, the content script reads the visible post and sends `GENERATE_COMMENT`.
3. The worker rejects empty input, loads profile, preferences and the decrypted key.
4. `prompt.js` builds system and user prompts within character limits.
5. `clients.js` calls the provider; the cleaned text returns to the panel.
6. Insert tries a synthetic paste, then `beforeinput`, then `execCommand`; if all fail it copies to the clipboard. Nothing is posted.

## Data

All in `chrome.storage.local` (`extension/src/lib/storage.js`).

| Key | Content |
|---|---|
| `profile` | Profile, voice, links, up to 8 context files as extracted text; v1 profiles are migrated |
| `apiKeys` | One AES-GCM envelope per provider |
| `cc_kek_v1` | Key material used for that encryption |
| `prefs` | Provider, language, defaults, usage sharing flag |
| `history` | Up to 200 saved drafts |
| `interest`, `clientId` | Local vote counts and a random install ID |

Content scripts reach settings only through messages to the worker.

## Decisions

| Decision | Rejected alternative | Why | Accepted cost |
|---|---|---|---|
| User brings their own API key | Hosted backend | No server to run and no data in the middle | Setup friction |
| Network calls only in the service worker | Calls from the content script | The key never enters the page context | Message passing, and message names duplicated in `core.js` |
| Plain JavaScript, build only zips | Framework and bundler | The shipped code is the source, easy to audit | Content scripts cannot import modules |
| One adapter per network | One generic DOM scraper | Site differences stay isolated | Each site change needs maintenance |
| Panel in Shadow DOM | Styles injected in the page | No CSS collision with the host site | Separate theme detection |
| Human reviews and posts | Automatic posting | Respects platform rules and the author's voice | One more click |
| Vendored pdf.js 3.11 with eval disabled | Upgrade to 4.x or later | Classic script keeps working | Old major version remains |

## Paradigms and patterns

- Event driven message passing (`extension/src/background.js`, `extension/src/lib/messages.js`).
- Adapter registry for networks (`extension/src/content/registry.js`, `extension/src/content/platforms/`).
- Pure functions for prompt building (`extension/src/lib/prompt.js`).
- Declarative catalogs (`extension/src/lib/platforms.js`, `extension/src/providers/registry.js`).
- Observer: `MutationObserver` plus periodic rescan for single page apps (`extension/src/content/core.js`).
- Strategy fallback for text insertion (`extension/src/content/core.js`).

## Security

- Manifest V3, extension page CSP with `script-src 'self'` and an explicit `connect-src` list.
- Permissions: `storage`, `activeTab`, `scripting`, four provider hosts, content scripts on LinkedIn and X.
- API keys are encrypted at rest. The encryption key material is stored in the same local storage, so this protects against casual reading only, not against local malware (`extension/src/lib/crypto.js`).
- Analytics code sends nothing while the ID and secret are empty; parameters are allow-listed (`extension/src/lib/analytics.js`).
- Weak points: the Gemini key travels as a URL query parameter (`extension/src/providers/clients.js`); post text is untrusted input to the model, mitigated only by human review; values that are not an encryption envelope are accepted as legacy plain text keys.

See [SECURITY.md](SECURITY.md), [PRIVACY.md](PRIVACY.md) and [PERMISSIONS.md](PERMISSIONS.md).

## Operation and cost

Runs in the user's browser; the project site is on GitHub Pages. Model usage is billed to the user's provider account. There is no monitoring, and no CI in the repository.

## Limits and scale

The first thing to break is DOM selectors on LinkedIn and X. Then fixed model names in `registry.js`, which providers retire over time, and the local storage quota with large context files.

## Next milestones

| Milestone | Value to the user | Done when |
|---|---|---|
| Green smoke test in CI | Fewer broken releases | `scripts/smoke-test.mjs` passes on every pull request |
| Publish 2.0 | Store users get the current version | Store listing shows 2.0 after manual QA |
| Upgrade pdf.js | Removes the old vulnerable major | Version 4 or later loaded as a module, PDF import verified |
| Next in-page network | Wider use | One network moves from "soon" to beta |
