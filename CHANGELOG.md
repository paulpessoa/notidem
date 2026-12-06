# Changelog

## 2.1.0 (not yet published)

First store release since 1.0.0. It includes everything in 2.0.0, which was never published to the Chrome Web Store.

### Fixed
- Default models were retired or scheduled for shutdown by their providers. Now: Groq `openai/gpt-oss-120b`, Gemini `gemini-3.5-flash-lite`, OpenAI `gpt-6-luna`. Claude stays on `claude-haiku-4-5`.
- Long LinkedIn conversations lost their newest messages before reaching the model.
- A draft could be inserted twice in editors that repaint after the paste event.
- X: the button no longer appears in the new-post dialog, replying to a tweet behind it.
- The in-page button comes back when the site re-renders the toolbar.
- Ctrl/Cmd+Enter in the instruction box generates again instead of inserting the previous draft.
- The last edit in Settings is saved even if the tab is closed right away.
- Imported profile backups are validated.
- Quotes inside a draft are no longer cut; large profiles no longer break the file character budget.
- Copy followed by Insert creates one history entry.

### Changed
- Readable messages for a rejected key, quota, unavailable model, network failure and timeout.
- The panel and popup say what is sent, and to which provider, next to the Generate button.
- Network votes say they are saved only in the browser while analytics is not configured.
- The Gemini key is sent in a header, not in the URL.
- Content script limited to `x.com` (the other X and Twitter hosts redirect there).
- Removed the unused analytics host from the Content Security Policy.
- `npm test` and a dependency-free packaging script that works without `zip`.

## 2.0.0 (repository only)

### Added
- Redesigned popup, settings and in-page panel, with dark mode.
- X support (beta), with a 280-character counter.
- Quick draft in the popup on any site (`activeTab` and `scripting`).
- Structured profile, up to 8 context files (PDF, TXT, MD), portfolio links and a preview of what is sent.
- Voice settings: tone presets, phrases to avoid, emoji policy, writing samples. "Auto" draft language.
- History search, filter and export; profile export and import.
- "Coming soon" networks with a vote button. Optional analytics, disabled.

### Changed
- 1.0.0 profiles are migrated automatically. Keys, preferences and history are kept.
- pdf.js loads with `isEvalSupported: false`. Bundled fonts and `web_accessible_resources` removed.

## 1.0.0

Published on the Chrome Web Store: LinkedIn comment and message drafts with the user's own API key.
