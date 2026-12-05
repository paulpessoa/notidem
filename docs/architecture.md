**English** | [Português](architecture.pt-BR.md)

# Notidem architecture

Notidem is a Manifest V3 Chrome extension with no backend. Everything runs in the user's browser; the only outbound calls go to the AI provider the user picked (and, if a build ever configures it, to GA4). This document describes how the pieces fit together, based on the code in `extension/`.

- [System context](#system-context)
- [Main user flows](#main-user-flows)
- [Sequence: API key encryption and use](#sequence-api-key-encryption-and-use)
- [Sequence: comment generation](#sequence-comment-generation)
- [Data model](#data-model-chromestoragelocal)
- [Panel state machine](#panel-state-machine)
- [Key technical decisions and trade-offs](#key-technical-decisions-and-trade-offs)

---

## System context

```mermaid
flowchart TD
  User(["User"])

  subgraph Host["Host page: linkedin.com / x.com (isolated world)"]
    Reg["content/registry.js: adapter registry + DOM utils"]
    Styles["content/ui-styles.js: panel CSS"]
    LI["platforms/linkedin.js: Quill / ProseMirror editors, posts, messages"]
    XA["platforms/x.js: data-testid editors and tweets"]
    Core["content/core.js: scan, trigger button, Shadow DOM panel, insert"]
  end

  subgraph Ext["Extension pages"]
    Popup["ui/popup.js: site status, Quick draft, votes"]
    Options["ui/options.js: profile, context files, voice, keys, history, settings"]
    PDF["vendor/pdf.js: local PDF text extraction"]
  end

  subgraph SW["Background service worker (background.js)"]
    Router["Message router (lib/messages.js)"]
    Prompt["lib/prompt.js: composeProfile + system/user prompts"]
    Storage["lib/storage.js: typed wrapper + v1 to v2 migration"]
    Crypto["lib/crypto.js: AES-GCM via Web Crypto"]
    Clients["providers/clients.js + registry.js"]
    Analytics["lib/analytics.js: GA4, disabled by default"]
  end

  Local[("chrome.storage.local")]
  Groq["Groq API"]
  OpenAI["OpenAI API"]
  Gemini["Gemini API"]
  Claude["Anthropic API"]
  GA4["GA4 Measurement Protocol (not configured)"]

  User --> Core
  User --> Popup
  User --> Options
  Reg --> LI
  Reg --> XA
  LI --> Core
  XA --> Core
  Styles --> Core
  Core -->|"chrome.runtime.sendMessage"| Router
  Popup -->|"GENERATE, GET_STATUS, VOTE_PLATFORM, SAVE_HISTORY"| Router
  Popup -->|"GET_PAGE_POST via tabs.sendMessage"| Core
  Popup -->|"scripting.executeScript: getSelection"| Host
  Options --> PDF
  Options --> Storage
  Popup --> Storage
  Router --> Prompt
  Router --> Storage
  Router --> Clients
  Router --> Analytics
  Storage --> Crypto
  Storage --> Local
  Crypto --> Local
  Clients -->|"HTTPS + user key"| Groq
  Clients -->|"HTTPS + user key"| OpenAI
  Clients -->|"HTTPS + user key"| Gemini
  Clients -->|"HTTPS + user key"| Claude
  Analytics -.->|"only if configured"| GA4
```

Notes:

- **Auth:** there is no user account. "Auth" is the user's own provider API key, stored encrypted and attached only to the provider request.
- **Content scripts cannot import ES modules**, so `registry.js` creates a shared `globalThis.__notidem` namespace, the adapters register themselves on it, and `core.js` picks the adapter whose `matches(host)` is true. `core.js` keeps its own copy of the message constants for the same reason.
- **Extension pages (popup, options) import `lib/` directly** as ES modules, so they read and write storage themselves; generation always goes through the worker.
- The manifest CSP limits `connect-src` to the four AI hosts and `www.google-analytics.com`, and there are no `web_accessible_resources`.

---

## Main user flows

### 1. First-time setup

```mermaid
flowchart TD
  A["Install extension"] --> B["onInstalled: open Options page"]
  B --> C["Profile: name, headline, about, expertise, goals"]
  C --> D["Context: upload PDF / TXT / MD files and add links"]
  D --> E{"PDF?"}
  E -->|"yes"| F["pdf.js extracts text locally"]
  E -->|"no"| G["file.text()"]
  F --> H["Trim to 40k chars, guess kind (resume / portfolio / notes), save"]
  G --> H
  H --> I["Voice: tone presets, style, phrases to avoid, emoji policy, samples"]
  I --> J["AI: paste key, Save keys"]
  J --> K["storage.setApiKeys encrypts each key with AES-GCM"]
  K --> L{"Default provider has a key?"}
  L -->|"no"| M["Switch default to first provider with a key"]
  L -->|"yes"| N["Ready"]
  M --> N
  N --> O["Right column: What the AI sees preview + strength meter"]
```

Every profile edit autosaves with a 450 ms debounce, and the "What the AI sees" preview is rendered with the same `composeProfile()` the worker uses, so the preview is exactly what gets sent.

### 2. Drafting a reply in the page (LinkedIn or X)

```mermaid
flowchart TD
  A["MutationObserver + 1.5 s interval: scan()"] --> B["adapter.findEditors()"]
  B --> C{"adapter.detectMode(editor)"}
  C -->|"null (e.g. new tweet, not a reply)"| B
  C -->|"comment or message"| D["Inject Notidem trigger in a Shadow DOM host"]
  D --> E["User clicks trigger"]
  E --> F["adapter.extract(): post text + author, or transcript + other name"]
  F --> G["Open panel, GET_STATUS: default goal, length, setup warnings"]
  G --> H["User picks goal and length, optional instruction"]
  H --> I["Generate: re-extract (SPA content may have loaded)"]
  I --> J{"Source text at least 12 chars?"}
  J -->|"no"| K{"Mouse selection at least 12 chars?"}
  K -->|"no"| L["Show error: select the post text and retry"]
  K -->|"yes"| M["Use selection as source"]
  J -->|"yes"| N["Send GENERATE or GENERATE_MESSAGE to worker"]
  M --> N
  N --> O{"ok?"}
  O -->|"no"| P["Show error + Open Settings link"]
  O -->|"yes"| Q["Editable draft + character counter"]
  Q --> R{"User action"}
  R -->|"Regenerate"| N
  R -->|"Copy"| S["Clipboard + SAVE_HISTORY"]
  R -->|"Insert"| T["Try synthetic paste"]
  T --> U{"Text landed?"}
  U -->|"no"| V["Try beforeinput insertFromPaste, then execCommand insertText"]
  V --> W{"Text landed?"}
  W -->|"no"| X["Copy to clipboard, ask user to paste"]
  W -->|"yes"| Y["SAVE_HISTORY, close panel"]
  U -->|"yes"| Y
  X --> Z["User posts with the site's own button"]
  Y --> Z
```

### 3. Quick draft from the popup (any site)

```mermaid
flowchart TD
  A["User selects text and opens the popup"] --> B["platformFromUrl(tab.url)"]
  B --> C["Render site card: Live / Beta / Coming soon / generic"]
  C --> D{"LinkedIn or X?"}
  D -->|"yes"| E["tabs.sendMessage GET_PAGE_POST to content script"]
  E --> F{"Selection or post text returned?"}
  F -->|"yes"| H["Fill Replying to box"]
  F -->|"no"| G["scripting.executeScript: window.getSelection()"]
  D -->|"no"| G
  G --> H
  H --> I["User picks goal and length, Generate"]
  I --> J["GENERATE with platform id (or generic)"]
  J --> K["Draft + counter (limit from PLATFORM_STYLE)"]
  K --> L["Copy: clipboard + SAVE_HISTORY"]
```

### 4. "Coming soon" vote

```mermaid
flowchart LR
  A["User clicks I want this (popup or settings)"] --> B["VOTE_PLATFORM to worker"]
  B --> C["storage.recordInterest: count + lastAt"]
  C --> D{"analyticsConfigured()?"}
  D -->|"no (current build)"| E["Counted locally only"]
  D -->|"yes"| F["track platform_interest, explicit = true"]
  F --> G["POST to GA4 with allow-listed params"]
```

---

## Sequence: API key encryption and use

The key-encryption key (KEK) is generated once per install and stored as base64 under `cc_kek_v1`. Each API key is encrypted with a fresh 12-byte IV and stored as a JSON envelope.

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant OP as Options page (ui/options.js)
  participant ST as lib/storage.js
  participant CR as lib/crypto.js
  participant WC as Web Crypto (crypto.subtle)
  participant LS as chrome.storage.local
  participant BG as Background worker
  participant AI as AI provider

  U->>OP: Paste key, click Save keys
  OP->>ST: setApiKeys(groq, openai, gemini, claude)
  loop each provider with a non-empty key
    ST->>CR: encryptString(key)
    CR->>LS: get cc_kek_v1
    alt no KEK yet (first save)
      CR->>WC: getRandomValues(32 bytes)
      CR->>LS: set cc_kek_v1 = base64(raw bytes)
    end
    CR->>WC: importKey(raw, AES-GCM, non-extractable)
    CR->>WC: getRandomValues(12-byte IV)
    CR->>WC: encrypt(AES-GCM, iv, utf8 key)
    CR-->>ST: JSON envelope v=1, iv, ct (base64)
  end
  ST->>LS: set apiKeys (ciphertext only)
  OP-->>U: Toast: Keys saved and encrypted on this device

  Note over BG,LS: Later, on Generate
  BG->>ST: getApiKeys()
  ST->>LS: get apiKeys
  loop each stored value
    ST->>CR: decryptString(envelope)
    alt value is not JSON (legacy v1 plain text)
      CR-->>ST: return as-is (no lockout)
    else valid envelope
      CR->>LS: get cc_kek_v1
      CR->>WC: importKey + decrypt
      CR-->>ST: plain key, or empty string on any failure
    end
  end
  ST-->>BG: plain keys, in worker memory only
  BG->>AI: HTTPS request with the selected provider key
```

Related behaviour:

- **Forget my keys** (`clearApiKeys`) blanks `apiKeys` but keeps the KEK.
- **Clear all data** (`clearAll`) calls `chrome.storage.local.clear()`, which also removes `cc_kek_v1`, so old ciphertext cannot be recovered.
- **Profile export** writes only the `profile` object, never `apiKeys` or the KEK.

---

## Sequence: comment generation

```mermaid
sequenceDiagram
  autonumber
  actor U as User
  participant P as Host page editor
  participant CS as content/core.js + adapter
  participant BG as background.js
  participant ST as lib/storage.js
  participant PR as lib/prompt.js
  participant CL as providers/clients.js
  participant AI as AI provider

  U->>CS: Click Notidem trigger
  CS->>P: adapter.extract(editor): post text, author, URL
  CS->>BG: GET_STATUS
  BG->>ST: getProfile, getApiKeys, getPrefs
  BG-->>CS: hasProfile, hasKey, provider, goals, defaults
  U->>CS: Pick goal and length, click Generate
  CS->>P: Re-extract, fall back to mouse selection
  CS->>BG: GENERATE(platform, postText, postAuthor, goal, length, customInstruction)
  BG->>BG: Reject if source text under 12 chars
  BG->>ST: getProfile (migrates v1), getApiKeys (decrypt), getPrefs
  BG->>PR: composeProfile(profile), capped at 6000 chars
  alt empty profile or no key for provider
    BG-->>CS: ok=false, readable error
  else ready
    BG->>PR: buildSystemPrompt(platform rules, voice, goal, length, language)
    BG->>PR: buildUserPrompt(post capped at 2000 chars, author)
    BG->>CL: generateComment(provider, apiKey, system, user)
    alt Groq or OpenAI
      CL->>AI: POST chat/completions, Bearer key, max_tokens 320
    else Gemini
      CL->>AI: POST generateContent, thinkingBudget 0
    else Anthropic
      CL->>AI: POST v1/messages, x-api-key, direct browser access header
    end
    AI-->>CL: Completion text
    CL-->>BG: text or Error with provider message
    BG->>PR: cleanOutput: strip wrapping quotes
    BG->>BG: track generate (no-op unless analytics configured and opted in)
    BG-->>CS: ok, comment, providerLabel, language, maxChars
  end
  CS-->>U: Editable draft + counter
  U->>CS: Insert
  CS->>P: paste event, then beforeinput, then execCommand
  CS->>BG: SAVE_HISTORY(entry)
  BG->>ST: addHistoryEntry (keeps last 200)
  U->>P: Reviews and clicks the site's own Post button
```

---

## Data model (`chrome.storage.local`)

There is no database. All state is a handful of keys in `chrome.storage.local`, defined in `lib/storage.js` (plus `cc_kek_v1` in `lib/crypto.js`).

```mermaid
erDiagram
  PROFILE ||--o{ CONTEXT_FILE : "files"
  PROFILE ||--o{ PORTFOLIO_LINK : "links"
  KEK ||--|| API_KEYS : "encrypts"
  PREFS ||--|| API_KEYS : "provider selects key"
  HISTORY_ENTRY }o--|| PLATFORM : "platform id"
  INTEREST }o--|| PLATFORM : "votes for"

  PROFILE {
    int version "always 2"
    string name
    string headline
    string bio
    list expertise "max 15 tags"
    list goals "GOAL_PRESETS ids"
    string goalsNote
    string tone
    list toneTags "TONE_PRESETS ids"
    string avoid
    string samples
    string emoji "never, match, sometimes"
  }
  CONTEXT_FILE {
    string id PK
    string name
    string kind "resume, portfolio, notes, other"
    string text "max 40000 chars"
    bool enabled
    string addedAt
  }
  PORTFOLIO_LINK {
    string id PK
    string label
    string url
    string note
  }
  API_KEYS {
    string groq "AES-GCM envelope"
    string openai "AES-GCM envelope"
    string gemini "AES-GCM envelope"
    string claude "AES-GCM envelope"
  }
  KEK {
    string cc_kek_v1 "base64 of 32 random bytes"
  }
  PREFS {
    string provider "default groq"
    string language "default English, auto or one of 8 languages"
    string defaultGoal
    string defaultLength
    bool shareUsage "default false"
  }
  HISTORY_ENTRY {
    int id PK "Date.now()"
    string comment
    string kind "comment or message"
    string platform
    string surface
    string postAuthor
    string postTitle
    string postUrl
    string savedAt
  }
  INTEREST {
    string platformId PK
    int count
    string lastAt
  }
  PLATFORM {
    string id PK "static catalog in lib/platforms.js"
    string status "live, beta, soon"
  }
```

Limits from `LIMITS` and constants: 8 files, 40,000 chars per file, 12 links, 200 history entries, 6,000 chars of composed profile per prompt, 2,000 chars of post text, 3,000 chars of transcript. `PLATFORM` is a static catalog in code, not stored. A `clientId` (random UUID) is also stored, only used by analytics.

---

## Panel state machine

The in-page panel's output area (`.out[data-state]` in `content/core.js`) behaves as a small state machine:

```mermaid
stateDiagram-v2
  [*] --> Closed
  Closed --> Idle : click trigger
  Idle --> Loading : Generate or Ctrl+Enter
  Idle --> Error : no source text and no selection
  Error --> Loading : Generate again
  Loading --> Ready : ok response
  Loading --> Error : error response or worker unavailable
  Ready --> Loading : Regenerate
  Ready --> Ready : Copy (saved to history)
  Ready --> Closed : Insert succeeded
  Ready --> Ready : Insert failed, copied to clipboard
  Idle --> Closed : Esc, close button, click outside
  Ready --> Closed : Esc, close button, click outside
  Error --> Closed : Esc, close button, click outside
  Closed --> [*]
```

The panel also closes itself if its anchor button leaves the DOM (common in SPAs).

---

## Key technical decisions and trade-offs

- **All key handling and network calls in the service worker** (`background.js`). Content scripts only send text and receive a draft, so no script on linkedin.com or x.com can reach the key. Trade-off: every generation is a message round-trip, and the worker can be suspended by MV3 between calls (state is re-read from storage each time, which keeps it stateless).
- **AES-GCM at rest with a locally stored KEK** (`lib/crypto.js`). Stops casual reads of the storage file or backups. Trade-off, documented in the code and in `SECURITY.md`: the raw KEK bytes sit in the same `chrome.storage.local`, so this does not stop malware or a compromised extension. Importing the key as non-extractable has limited value when the raw bytes are stored anyway. A passphrase-derived key (PBKDF2) would be stronger but would add friction on every browser start.
- **Backward-compatible decryption.** `decryptString` returns non-JSON values as-is so v1 users with plain-text keys are not locked out, and returns `''` on any failure so a corrupt value never throws into the UI. Trade-off: a legacy key stays plain text until the user saves keys again.
- **Adapter pattern for networks** (`content/registry.js` contract: `findEditors`, `detectMode`, `inlineHost`, `extract`, `scrapeTop`). Adding a network is one file plus a manifest entry. Trade-off: content scripts cannot share ES modules, so constants are duplicated in `core.js`.
- **Structural selectors instead of class names.** LinkedIn: Quill `.ql-editor` first, ProseMirror fallback, then any `contenteditable` with a comment/message placeholder (English and Portuguese). X: `data-testid` attributes only. Post text falls back to "largest visible text block near the editor", and finally to the user's mouse selection. Trade-off: heuristics can pick the wrong block; the panel shows the detected excerpt so the user can see it.
- **Insert through the editor's own model.** A synthetic `paste` event (then `beforeinput`, then `execCommand('insertText')`) keeps Quill/Draft.js state consistent; writing `textContent` would corrupt it. If all fail, the draft goes to the clipboard. Trade-off: depends on the host editor handling synthetic events.
- **Shadow DOM for in-page UI** with key events stopped at the host, so X's single-key shortcuts don't fire while typing. The theme follows the host page by measuring background luminance rather than `prefers-color-scheme`, because LinkedIn and X have their own theme toggles.
- **Prompt as pure functions** (`lib/prompt.js`, no I/O). The options page reuses `composeProfile()` for the "What the AI sees" preview. Prompts explicitly separate "the user" from "the post author" to avoid role-reversed replies, and the worker refuses to generate with under 12 chars of source text instead of inventing a reply.
- **No build step, no framework.** Vanilla JS, one vendored dependency (pdf.js). Easy to audit and review for the store. Trade-off: no TypeScript, no unit-test runner, manual HTML string templating (mitigated with an `esc()` helper and `textContent` for model output and errors).
- **Analytics built but off.** GA4 Measurement Protocol with an allow-list of enum params and a regex filter; usage events require opt-in, and the shipped config is empty, so nothing is sent. Uses `no-cors` so no extra host permission is needed.
- **Tests are a browser smoke test, not unit tests.** `scripts/smoke-test.mjs` loads the real extension in headless Chromium, routes LinkedIn/X to fixtures and mocks Groq. It catches integration breakage across worker, content scripts and pages, but selectors are only verified against fixtures; `docs/RELEASE-v2.md` requires a manual pass on the real sites.
