**English** | [Português](README.pt-BR.md)

# Notidem

**The opposite of "idem".** An open-source Chrome extension (Manifest V3) that drafts genuine replies on LinkedIn and X in your own voice, with your own context, always reviewed by you before anything is posted.

![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla%20ES%20modules-F7DF1E?logo=javascript&logoColor=black)
![Web Crypto](https://img.shields.io/badge/Web%20Crypto-AES--GCM%20256-1a5b4b)
![pdf.js](https://img.shields.io/badge/pdf.js-3.11-red?logo=mozilla)
![Playwright](https://img.shields.io/badge/tests-Playwright%20smoke-2EAD33?logo=playwright&logoColor=white)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

![Notidem banner](extension/store-assets/promo-marquee-1400x560.png)

## Demo

[![Watch the Notidem demo on YouTube](https://i.ytimg.com/vi/DzhSNTzGL8o/maxresdefault.jpg)](https://www.youtube.com/watch?v=DzhSNTzGL8o)

*2-minute walkthrough, from install to first reply.*

| In-page reply panel | Profile and context |
|---|---|
| ![Panel on LinkedIn](extension/store-assets/screenshot-4-linkedin.png) | ![Profile settings](extension/store-assets/screenshot-1-profile.png) |

*Store artwork from `extension/store-assets/` (captured on v1; [`docs/RELEASE-v2.md`](docs/RELEASE-v2.md) notes they are due to be redone for the v2 visuals).*

**Links**

- Project site (GitHub Pages): <https://paulpessoa.github.io/notidem/>
- Chrome Web Store listing (linked from the project site): <https://chromewebstore.google.com/detail/eidmbbkdaelapnapieiglooellefjmld>
- Manual install package: [`docs/notidem-v2.0.zip`](docs/notidem-v2.0.zip) (see [Install](#install))

---

## About / Problem

Most people reply on social networks with "idem", "great post!" or "totally agree". Those replies cost nothing and mean nothing. Writing a specific, thoughtful reply takes time, and generic AI tools produce generic text that sounds like nobody in particular.

Notidem helps with the opposite: it reads the post (or the conversation) you are looking at, combines it with a profile you control (who you are, what you want from social media, how you write) and asks the AI provider of your choice for a short draft. You edit it and post it yourself.

> Notidem is a drafting assistant, not an automation tool. It never posts, sends, or acts on your behalf. You read every draft, edit it, and send it yourself.

**Version 2.0** brings a LinkedIn-style redesign (with dark mode), X / Twitter support, richer context (files and links), a voice editor, and a Quick draft that works on any website.

---

## Features

- **Comments and replies in the page.** On a supported network, click the Notidem button by the comment box or composer, pick a goal (add an insight, share an experience, ask a question, agree and build on it, respectful counter-point) and a length, and get a draft grounded in the post and in your profile. The panel lives in a Shadow DOM, follows the site's dark theme, and lets you copy or insert the draft. `Ctrl/Cmd + Enter` generates (or inserts once a draft exists), `Esc` closes.
- **LinkedIn message replies.** In a conversation thread, Notidem reads the last visible messages (up to 12) and drafts your next message with message-specific goals (reply, thank, propose a next step, answer, politely decline).
- **Quick draft on any site.** Select text on any page, open the popup, and generate. The selection is read only when you open the popup, using `activeTab` + `scripting`. No always-on access.
- **Your context.** Name, headline, about, expertise tags, goals, up to 8 context files (PDF, TXT, MD; each toggleable, PDF text extracted locally with pdf.js) and up to 12 portfolio links. Settings shows **What the AI sees**, the exact context block sent with each request, plus a profile-strength meter.
- **Your voice.** Tone presets, a free-form style description, phrases to avoid, an emoji policy (never / match / sometimes) and writing samples the model mimics.
- **Platform-aware prompts.** Per-network rules (for example the 280-character hard limit on X) and a live character counter.
- **Bring your own key.** Groq, OpenAI, Gemini or Anthropic. Your key is encrypted on your device (AES-GCM) and sent only to the provider you choose.
- **History and portability.** Drafts you copy or insert are saved locally (last 200), with search, per-network filter and JSON export. Export/import your profile (never including keys). Clear everything in one click.
- **"Coming soon" votes.** Instagram, Facebook, Reddit, YouTube, Threads, Bluesky and TikTok have an "I want this" button. Votes are counted locally (anonymous sending is built but disabled in this build).

### Supported networks

| Network | Status | Notes |
|---|---|---|
| LinkedIn | Live | Comments and message replies |
| X / Twitter | Beta | Replies, with a 280-character counter. The site's DOM changes often |
| Instagram, Facebook, Reddit, YouTube, Threads, Bluesky, TikTok | Coming soon | Vote with "I want this" (popup or settings). Quick draft already works on these sites |

---

## Tech stack

| Layer | Tech | Why |
|---|---|---|
| Platform | Chrome Extension, Manifest V3 | Service-worker background, strict CSP, small permission set (`storage`, `activeTab`, `scripting`) |
| Language | Vanilla JavaScript (ES modules in the worker and extension pages, IIFEs in content scripts) | No bundler or framework: the shipped code is the source, easy to audit, package about 448 KB |
| Extension UI | HTML + CSS custom properties (`src/ui/tokens.css`) | One token set for popup and settings, light/dark via `prefers-color-scheme` |
| In-page UI | Shadow DOM + CSS string (`src/content/ui-styles.js`) | Host-site CSS cannot break the panel and Notidem's CSS cannot leak into LinkedIn or X |
| Secrets at rest | Web Crypto API, AES-GCM 256 (`src/lib/crypto.js`) | Native, no dependency; keys are ciphertext in storage |
| Persistence | `chrome.storage.local` (`src/lib/storage.js`) | Local only, never `storage.sync`; one typed wrapper with v1 to v2 profile migration |
| File parsing | pdf.js 3.11.174, vendored (`extension/vendor/`) | Extract résumé/portfolio text locally, no upload anywhere |
| AI providers | Groq `llama-3.3-70b-versatile`, OpenAI `gpt-4o-mini`, Gemini `gemini-2.5-flash`, Anthropic `claude-haiku-4-5` via `fetch` | Bring-your-own-key, no Notidem server in the path |
| Analytics (off) | GA4 Measurement Protocol (`src/lib/analytics.js`) | Built with an allow-list of enum params; disabled while the config is empty |
| Testing | Playwright smoke test in headless Chromium (`scripts/smoke-test.mjs`) | Loads the unpacked extension, fakes LinkedIn/X with fixtures, mocks the Groq API |
| Packaging | Bash + `zip` (`scripts/build.sh`) | Syntax-checks every script with `node --check`, then builds the store zip |

---

## Architecture

```mermaid
flowchart LR
  User(["User"])
  subgraph Browser["Chrome"]
    Page["LinkedIn / X page"]
    CS["Content scripts: adapters + core (Shadow DOM panel)"]
    Popup["Popup (Quick draft)"]
    Options["Options page (profile, context, keys)"]
    BG["Background service worker"]
    Store[("chrome.storage.local")]
  end
  AI["AI provider (Groq / OpenAI / Gemini / Anthropic)"]

  User --> Page
  Page --- CS
  User --> Popup
  User --> Options
  CS -- "runtime messages" --> BG
  Popup -- "runtime messages" --> BG
  Options --> Store
  BG --> Store
  BG -- "HTTPS + user's API key" --> AI
```

The API key never reaches the page: content scripts only send post text and receive a finished draft; prompt building, key decryption and provider calls all happen in the background worker.

Full diagrams (components, user flows, key encryption and generation sequences, storage model, panel states) are in [`docs/architecture.md`](docs/architecture.md). The original data-flow illustration is in [`docs/assets/data-flow.svg`](docs/assets/data-flow.svg).

---

## Getting started

### Prerequisites

- Google Chrome (or another Chromium browser that supports MV3).
- An API key from one of: [Groq](https://console.groq.com/keys), [OpenAI](https://platform.openai.com/api-keys), [Google AI Studio](https://aistudio.google.com/app/apikey) or [Anthropic](https://console.anthropic.com/settings/keys).
- For building: `bash`, `zip` and Node.js (used for `node --check` and to read the manifest version).
- For the smoke test: the `playwright` package and a Chromium build.

### Install

**From the source (development):**

1. Clone the repo.
2. Open `chrome://extensions`, turn on **Developer mode**.
3. Click **Load unpacked** and select the `extension/` folder.

**From the packaged build:**

1. Download the latest `notidem-vX.Y.Z.zip` from [Releases](https://github.com/paulpessoa/notidem/releases) (or `docs/notidem-v2.0.zip` in this repo).
2. Unzip it, then **Load unpacked** the unzipped folder as above.

Then open the extension's **Settings** (it opens automatically on first install), add your AI provider key, fill in your profile and voice, and go to LinkedIn or X and click the Notidem button, or select text on any site and use the popup's Quick draft.

### Environment variables

None. The extension has no backend and no `.env`. The only build-time configuration is the optional analytics block in `extension/src/lib/analytics-config.js`:

| Name | Where | Default | Purpose |
|---|---|---|---|
| `ANALYTICS.measurementId` | `src/lib/analytics-config.js` | empty | GA4 Measurement ID. Analytics stays off while empty |
| `ANALYTICS.apiSecret` | `src/lib/analytics-config.js` | empty | GA4 Measurement Protocol API secret |

See [`docs/ANALYTICS.md`](docs/ANALYTICS.md) before turning it on. API keys are entered by each user in Settings and are never part of the build.

### Build

```bash
bash scripts/build.sh          # -> dist/notidem-v2.0.0.zip and a copy at docs/notidem-v2.0.zip
```

### Test

```bash
node scripts/smoke-test.mjs    # headless Chromium smoke tests (needs playwright)
```

If `playwright` is installed globally, link it first: `ln -s "$(npm root -g)" scripts/node_modules`. Set `CHROMIUM=/path/to/chrome` to use a specific binary and `SHOTS=/some/dir` to choose where screenshots go. The test covers: profile + context file + link, key save, a platform vote, the "What the AI sees" preview, LinkedIn comment generation and insertion, the X 280-character limit and dark theme, the popup Quick draft, history, and the v1 to v2 profile migration.

Selectors are tested against fixtures (`scripts/fixtures/`); always do a manual check on the real, logged-in sites before releasing (see [`docs/RELEASE-v2.md`](docs/RELEASE-v2.md)).

---

## How it works

1. A content script (LinkedIn or X adapter) detects the comment box or composer by its stable structure (Quill/ProseMirror editors on LinkedIn, `data-testid` attributes on X), not a single fragile class name, and adds a Notidem button.
2. When you click Generate, it reads the visible post text or conversation transcript. If nothing is found, it falls back to whatever text you selected with the mouse. (Quick draft reads your current selection instead.)
3. It sends that to the background worker, which builds a prompt from your profile, context, voice, goal and the network's rules.
4. The background worker decrypts your key and calls your chosen AI provider directly over HTTPS.
5. The draft comes back in the panel. You review it, edit it, and copy or insert it. Nothing is posted automatically.

Inserting uses a synthetic paste event so text goes through the site's own editor model (then `beforeinput`, then `execCommand('insertText')`); it never writes into the editor's DOM directly. If every safe path fails, the draft is copied to the clipboard instead.

---

## Privacy and security

- **The API key never touches the web page.** All network calls and key handling happen in the extension's background worker. No page script can read your key.
- **Encrypted at rest** with AES-GCM (Web Crypto API) before being stored.
- **Local only.** Keys live in `chrome.storage.local` and are never synced to the cloud.
- **Never logged.** The key is never written to the console or any log.
- **Sent only to your chosen provider.** No Notidem server sits between you and the AI.
- **Anonymous usage statistics are off by default** (and disabled entirely in this build). See [`docs/PRIVACY.md`](docs/PRIVACY.md).
- **You can wipe it anytime** with "Forget my keys" or "Clear all data" (which also removes the encryption key material).

**Honest limitation:** no browser extension can fully protect a key against malware already running on your computer. To *use* a key, it must be decrypted in the browser, and the wrapping key is stored next to the ciphertext. Encryption at rest is defense in depth. Use a scoped key with a low spend limit and remove it when you're done.

![Notidem data flow](docs/assets/data-flow.svg)

Full details: [`docs/PRIVACY.md`](docs/PRIVACY.md) · [`docs/SECURITY.md`](docs/SECURITY.md) · [`docs/PERMISSIONS.md`](docs/PERMISSIONS.md)

### Compliance and responsible use

- **Human in the loop.** Notidem reads only what is already visible on your screen, drafts text you must review, and never auto-posts, auto-sends, mass-messages, scrapes in bulk, or automates any action. There is no queue, no "reply to all", no simulated typing.
- **LGPD / GDPR.** Data is processed locally and transiently, under your control, for the sole purpose of drafting your reply. There is no Notidem backend. The lawful basis is your consent, exercised each time you click Generate. See [`docs/PRIVACY.md`](docs/PRIVACY.md).
- **Independent and unofficial.** Notidem is not affiliated with, endorsed by, or connected to LinkedIn, X or any other network. "LinkedIn", "X" and other names are trademarks of their respective owners. Use of any platform is subject to its own terms; you are responsible for your own use.

---

## Project structure

```
notidem/
├── extension/                 # The unpacked MV3 extension (what ships)
│   ├── manifest.json          # Permissions, CSP, content scripts, worker
│   ├── src/
│   │   ├── background.js      # Service worker: GENERATE, status, history, votes, analytics
│   │   ├── lib/               # storage, crypto, prompt, platforms, messages, analytics
│   │   ├── providers/         # Provider registry (models) and fetch clients
│   │   ├── content/           # registry, core panel, ui-styles, platforms/linkedin.js, platforms/x.js
│   │   └── ui/                # popup and options pages + tokens.css
│   ├── vendor/                # pdf.js (Mozilla, Apache-2.0)
│   ├── assets/icons/          # Extension icons
│   └── store-assets/          # Chrome Web Store artwork (not shipped in the zip)
├── scripts/
│   ├── build.sh               # Syntax-check + zip for the store
│   ├── smoke-test.mjs         # Playwright smoke test
│   └── fixtures/              # Fake LinkedIn and X pages
├── docs/                      # Project site (GitHub Pages), policies, guides, packaged zip
└── HANDOFF.md                 # v2.0 release checklist / continuation notes
```

---

## Documentation

| Doc | What it covers |
|---|---|
| [`docs/architecture.md`](docs/architecture.md) | Components, user flows, sequence diagrams, storage model, trade-offs |
| [`docs/design-system.md`](docs/design-system.md) | Color tokens, typography, components, dark mode, accessibility |
| [`docs/SECURITY.md`](docs/SECURITY.md) | Security model and its honest limits |
| [`docs/PRIVACY.md`](docs/PRIVACY.md) | Privacy policy, data table, LGPD/GDPR |
| [`docs/PERMISSIONS.md`](docs/PERMISSIONS.md) | Why each permission exists |
| [`docs/ANALYTICS.md`](docs/ANALYTICS.md) | How to enable the optional GA4 analytics |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Shipped and next |
| [`docs/RELEASE-v2.md`](docs/RELEASE-v2.md) | v2.0 release notes, manual QA checklist, known limitations |
| [`docs/STORE-LISTING.md`](docs/STORE-LISTING.md) | Chrome Web Store listing copy |
| [`HANDOFF.md`](HANDOFF.md) | v2.0 work checklist |
| [`docs/index.html`](docs/index.html) | Project site source (bilingual landing page) |

---

## Roadmap

From [`docs/ROADMAP.md`](docs/ROADMAP.md) and the open items in [`docs/RELEASE-v2.md`](docs/RELEASE-v2.md):

- **In-page button for the most-voted networks.** Votes decide what comes next.
- **Per-context profiles.** Different voices for when you're a candidate, a recruiter, in sales, or networking.
- **Optional hosted AI.** An opt-in credits model where the key lives on a server and never in the browser. Bring-your-own-key stays free and open.
- Release chores: manual QA on real, logged-in LinkedIn and X; new 1280x800 store screenshots for v2; enable GA4 vote counting once configured.

---

## Contributing

Issues and pull requests are welcome. If you find a security concern, please read [`docs/SECURITY.md`](docs/SECURITY.md) first.

## License

MIT — see [`LICENSE`](LICENSE). The vendored pdf.js is © Mozilla Foundation, Apache-2.0.

## Author

**Paul Pessoa** — Frontend Engineer, Brazil

- GitHub: [@paulpessoa](https://github.com/paulpessoa)
- LinkedIn: [linkedin.com/in/paulmspessoa](https://linkedin.com/in/paulmspessoa)
