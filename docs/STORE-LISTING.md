# Chrome Web Store listing (v2.1)

Ready-to-paste text for the Web Store developer dashboard.

## Name

Notidem: thoughtful replies for LinkedIn & X

## Short description (max 132 characters; same as the manifest)

The opposite of 'idem'. Draft genuine replies on LinkedIn and X in your own voice, with your context. Always reviewed by you.

## Detailed description

Most replies online are "idem", "great post!" or "totally agree". They cost nothing and mean nothing. Notidem helps you write the opposite: specific, thoughtful replies in your own voice, using your own context.

Notidem is a drafting assistant, not an automation tool. It never posts, sends or acts for you. You read every draft, edit it, and send it yourself.

WHAT YOU CAN DO
- LinkedIn: draft comments on posts and replies in messages.
- X / Twitter (beta): draft replies, with a 280-character counter.
- Any website: select text, open the Notidem popup and use Quick draft.
- Choose a goal for each reply: add an insight, share an experience, ask a question, agree and build on it, or respectfully disagree.
- Copy the draft or insert it into the reply box, then review and send it yourself. Ctrl/Cmd+Enter to generate.

YOUR CONTEXT, YOUR VOICE
- Profile: name, headline, about, expertise, goals.
- Context files (PDF, TXT, MD; up to 8, each can be switched on or off) and portfolio links.
- Voice: tone presets, style notes, phrases to avoid, emoji policy, writing samples.
- "What the AI sees" shows exactly which context is sent with each request.

BRING YOUR OWN KEY
- Works with OpenAI, Anthropic, Google Gemini and Groq using your own API key.
- Your key is encrypted on your device and sent only to the provider you choose.
- No Notidem server. We never see your key, your text or your drafts.

PRIVATE BY DESIGN
- Everything is stored locally in your browser. Export or erase it anytime.
- Anonymous usage statistics are off by default.
- Open source (MIT): you can audit the code.

Notidem is independent and not affiliated with or endorsed by LinkedIn, X or any other network. Their names are trademarks of their respective owners.

## What's new in 2.1 (since 1.0.0)

- New LinkedIn-style design with dark mode.
- X / Twitter support (beta), optional: off by default, Chrome asks for access to x.com only when you turn it on in Settings.
- Quick draft: generate a reply from selected text on any website.
- Richer context: profile, up to 8 files, portfolio links, and a view of exactly what the AI sees.
- Voice editor: tone presets, phrases to avoid, emoji policy, writing samples.
- History search, filter and export; profile export and import (without keys).
- Updated AI models (the ones used by 1.0.0 were retired by their providers), a model field you can edit per provider, and clearer error messages.
- Existing 1.0.0 profiles, keys, preferences and history are kept.

## Single purpose

Help the user write reply drafts (comments, replies, messages) with an AI provider of their choice, using their own profile as context. The user always reviews and sends the text; the extension never posts on its own.

## Permission justifications

**storage**: Saves the user's settings locally: encrypted API keys, profile, context files and links, voice settings, preferences and draft history.

**activeTab**: Used by Quick draft. When the user clicks the toolbar icon, it lets the extension read the text the user has selected on the current tab, only at that moment and only because the user asked.

**scripting**: Used with activeTab to run a small read-only function in the current tab that returns the selected text. Runs when the user opens the popup (to prefill the text box) or clicks "Use selected text". Nothing is sent until the user clicks Generate.

**Host permissions (api.openai.com, api.anthropic.com, generativelanguage.googleapis.com, api.groq.com)**: Lets the background worker send the generation request directly to the AI provider the user chose, with the user's own key. No other servers are contacted.

**Content script on linkedin.com**: Detects the comment box or composer, adds the Notidem button and panel, reads the visible post or conversation when the user clicks Generate, and inserts the draft the user approves. It runs on that site only.

**Optional host permission x.com**: Not granted at install or update. Requested with chrome.permissions.request only when the user clicks "Turn on X" in Settings. Once granted, the same content script is registered on x.com to do the same as on LinkedIn. If the user declines, X stays off and the rest of the extension works.

**Remote code**: No. All code is in the package, and a strict Content Security Policy forbids loading remote code.

## Privacy practices (dashboard form)

Privacy policy URL: the GitHub Pages `privacy.html` of the project site.

Data types. Chrome's User Data FAQ counts transmitting data as handling it, even when it goes straight to a third party, so declare what is sent to the AI provider:

| Data type | Tick? | What it is here |
|---|---|---|
| Personally identifiable information | Yes | Name and profile typed by the user, author and contact names read from the page |
| Authentication information | Yes | The user's AI provider API key, stored encrypted and sent only to that provider |
| Personal communications | Yes | LinkedIn messages, when the user asks for a message reply |
| Website content | Yes | Post text and selected text |
| Web history | Owner decision | Page addresses are kept only in the local draft history and never sent |
| Health, financial, location, user activity | No | Revisit "user activity" if analytics is ever enabled |

Certifications to tick:
- I do not sell or transfer user data to third parties, outside of approved use cases.
- I do not use or transfer user data for purposes unrelated to the item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

Note for reviewers: the text the user sends to an AI provider is transferred at the user's request, using the user's own key, to complete the single purpose. Say this in the "Test instructions" box and mention that a key is needed to test (offer a test key privately if the review asks).

## Upload checklist

- [ ] Version in `extension/manifest.json` is higher than the published one.
- [ ] `npm test`, `npm run build` and `npm run smoke` pass.
- [ ] Upload `dist/notidem-v2.1.1.zip`.
- [ ] Paste the short and detailed descriptions above; set the category (Productivity) and language.
- [ ] Screenshots: the files in the repo's store assets are from v1 and show the old design. Capture new ones at 1280x800 (or 640x400) of the new popup, settings page, and the in-page panel on LinkedIn and X.
- [ ] Icon 128x128 present in the package (it is).
- [ ] Single purpose and permission justifications pasted.
- [ ] Privacy practices form completed; privacy policy URL set.
- [ ] Manual QA on real, logged-in LinkedIn and X done (see [`RELEASE.md`](RELEASE.md)).
- [ ] Submit for review; choose staged or immediate publish.
