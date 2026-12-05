**English** | [Português](design-system.pt-BR.md)

# Notidem design system

Notidem has three UI surfaces, all hand-written HTML/CSS with no component library:

| Surface | Files | Styling source |
|---|---|---|
| Settings (options page) | `extension/src/ui/options.html`, `options.css`, `options.js` | `src/ui/tokens.css` + `options.css` |
| Toolbar popup | `extension/src/ui/popup.html`, `popup.css`, `popup.js` | `src/ui/tokens.css` + `popup.css` |
| In-page panel and trigger (LinkedIn, X) | `extension/src/content/core.js` | CSS string in `src/content/ui-styles.js`, injected into each Shadow DOM root |

The visual language is deliberately LinkedIn-like (system font, warm grey canvas, white cards, `#0a66c2` actions, pill buttons), so the panel feels native next to a LinkedIn comment box. The brand mark stays Notidem green and gold. (Source: header comments in `tokens.css` and `ui-styles.js`, and `HANDOFF.md`.)

The project site (`docs/index.html`) uses its own styles (Fraunces and Spline Sans from Google Fonts) and is not covered here.

---

## Color tokens

Defined as CSS custom properties on `:root` in `tokens.css`. Dark values apply under `@media (prefers-color-scheme: dark)`.

### Brand and actions

| Token | Light | Dark | Usage |
|---|---|---|---|
| `--blue` | `#0a66c2` | `#71b7fb` | Primary buttons, links, focus ring, secondary-button outline, spinner |
| `--blue-hover` | `#004182` | `#9ccbfc` | Primary button hover |
| `--blue-soft` | `#e8f1fb` | `rgba(113,183,251,.14)` | Info badge, setup nudge, dropzone hover, secondary-button hover |
| `--on-blue` | `#fff` | `#000` | Text on primary buttons |
| `--green` | `#1a5b4b` | `#1a5b4b` | Brand mark background, avatar, `.btn-green`, selected chips in the in-page panel |
| `--green-hover` | `#134537` | `#134537` | `.btn-green` hover |
| `--gold` | `#e8c66a` | `#e8c66a` | Brand mark letter, beta status dot |

### Status

| Token | Light | Dark | Usage |
|---|---|---|---|
| `--ok` | `#057642` | `#7fc15e` | Selected chips, switch "on", strength meter, default provider, success text |
| `--ok-soft` | `#e6f3ec` | `rgba(127,193,94,.14)` | "Live" badge background |
| `--warn` | `#915907` | `#e8c66a` | "Beta" badge text |
| `--warn-soft` | `#fcf0d9` | `rgba(232,198,106,.14)` | "Beta" badge background |
| `--red` | `#b24020` | `#f5987e` | Errors, danger buttons, counter over limit, PDF file icon |
| `--red-soft` | `#fdeeea` | `rgba(245,152,126,.12)` | Error box, danger hover |

### Neutrals

| Token | Light | Dark | Usage |
|---|---|---|---|
| `--ink` | `rgba(0,0,0,.9)` | `rgba(255,255,255,.9)` | Primary text, headings |
| `--ink-2` | `rgba(0,0,0,.75)` | `rgba(255,255,255,.75)` | Secondary text, chip text |
| `--ink-3` | `rgba(0,0,0,.6)` | `rgba(255,255,255,.6)` | Muted text, labels, input borders |
| `--line` | `#e0dfdc` | `#38434f` | Borders, dividers |
| `--line-2` | `#ebebeb` | `#2c343d` | Subtle dividers, segmented-control track, meter track |
| `--surface` | `#ffffff` | `#1b1f23` | Cards, inputs, header |
| `--surface-2` | `#f9fafb` | `#22272c` | Secondary surfaces |
| `--canvas` | `#f4f2ee` | `#000000` | Page background |
| `--hover` | `rgba(0,0,0,.06)` | `rgba(255,255,255,.08)` | Hover fill on tertiary buttons, chips, icons |

### In-page panel palette (`ui-styles.js`)

Same names, scoped to `.root` inside the Shadow DOM, with a few differences tuned for sitting on top of LinkedIn and X:

| Token | Light | Dark (`.root.dark`) |
|---|---|---|
| `--ink` / `--ink-2` / `--ink-3` | `#191919` / `#444` / `#666` | `rgba(255,255,255,.92)` / `.75` / `.6` |
| `--canvas` | `#f4f2ee` | `#101317` |
| `--surface` | `#fff` | `#1b1f23` |
| Beta pill | `#fff4d6` bg, `#8a5a00` text | `rgba(232,198,106,.16)` bg, `--gold` text |

### Other fixed colors

| Value | Where |
|---|---|
| `#cb112d` | Red "needs attention" dot on settings nav tabs |
| `#1d2226` | Toast background (with `#7fc15e` check / `#f5987e` error marks) |
| `linear-gradient(120deg, #1a5b4b, #2b7a64 60%, #0a66c2)` + gold radial | Identity-card banner in settings |
| `#56687a` | "Web" glyph for Quick drafts on unknown sites (history) |
| Platform colors from `lib/platforms.js` | LinkedIn `#0a66c2`, X `#0f1419`, Instagram `#d62976`, Facebook `#1877f2`, Reddit `#ff4500`, YouTube `#ff0000`, Threads `#101010`, Bluesky `#1185fe`, TikTok `#010101` (glyph tiles) |

---

## Typography

- **Font stack** (`--font`): `-apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "Fira Sans", Ubuntu, Oxygen, "Oxygen Sans", Cantarell, "Droid Sans", "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", sans-serif`. No web fonts are bundled (v2 removed them, per `RELEASE-v2.md`).
- **Brand mark:** the "N" logo uses `Georgia, "Times New Roman", serif`, weight 700, gold on green.
- **Base:** `400 14px/1.43` on pages, `400 14px/1.45` in the in-page panel. `-webkit-font-smoothing: antialiased`.

| Role | Size / weight | Example selector |
|---|---|---|
| Wordmark | 20px / 700, `letter-spacing: -0.02em` | `.wordmark` |
| Card title | 20px / 600, line-height 1.25 | `.card h2` |
| Sub-title | 16px / 600 | `.card h3`, `.id-name` |
| Button | 16px / 600 (14px for `.sm`) | `.btn` |
| Body, inputs, chips | 14px (chips 600) | `body`, `.input`, `.chip` |
| Panel title | 15px / 600 | `.title` |
| Labels, meta, counters | 12px (labels 600) | `.pp-label`, `.label`, `.small`, `.counter` |
| Badges | 12px / 600 | `.badge` |
| Keyboard hint | 11px / 600 | `.kbd` |

---

## Spacing, radius, shadows, motion

- **Spacing:** no formal scale; values cluster on 4 / 6 / 8 / 12 / 16 / 24 px. Cards use `20px 24px` padding; popup cards `12px`; the settings layout uses a `24px` gap (12px on small screens).
- **Radius:** `--radius: 8px` for cards and panels; `999px` for buttons, chips, badges, segmented controls and switches; `4px` for settings inputs, `8px` for in-page inputs; `6px` (logo), `8px` / `5px` (glyph tiles), `12px` (in-page panel).
- **Shadows:**
  - `--card-shadow: 0 0 0 1px rgba(140,140,140,.2)` (hairline card, `#38434f` in dark)
  - `--pop-shadow: 0 0 0 1px rgba(0,0,0,.08), 0 4px 16px rgba(0,0,0,.12)` (toast)
  - In-page `--shadow: 0 0 0 1px rgba(0,0,0,.08), 0 4px 12px rgba(0,0,0,.15), 0 12px 32px rgba(0,0,0,.12)`
- **Motion:** `--ease: cubic-bezier(0.22, 0.61, 0.36, 1)`. Keyframes: `rise` (fade + 4 to 6px slide up, for sections and drafts), `pop` (panel open, 0.16s), `sk` (skeleton shimmer, 1.1s), `spin` (spinner, 0.65s). Transitions are 0.12 to 0.2s on background, shadow and color.

---

## Layout and breakpoints

| Surface | Layout |
|---|---|
| Settings | Sticky top nav (56px) with icon + label tabs; 3-column grid `225px / 1fr / 300px`, max width 1128px. Left: identity card + profile strength. Right: "What the AI sees" preview. |
| Popup | Fixed 380px width; stacked cards with 8px gap. |
| In-page panel | `position: fixed`, `width: min(400px, 100vw - 16px)`, `max-height: min(640px, 100vh - 16px)`; placed under the trigger, flipped above if it would overflow. |

Breakpoints in `options.css`:

| Max width | Change |
|---|---|
| `1100px` | Right column moves under the main column (2 columns) |
| `760px` | Single column, nav labels and wordmark hidden, `grid-2` / `grid-3` and link rows collapse |

---

## Dark mode

- **Settings and popup:** automatic via `prefers-color-scheme: dark` in `tokens.css` (`color-scheme` is set too, so native controls follow). No manual toggle.
- **In-page panel:** follows the **host page**, not the OS. `isDarkPage()` in `core.js` reads the computed background of `body` / `html`, computes relative luminance (`0.2126 R + 0.7152 G + 0.0722 B`) and adds `.dark` when it is below 0.45; it falls back to `prefers-color-scheme` if the background is transparent. This matters because LinkedIn and X have their own theme settings.
- In dark mode, primary-button text flips to black (`--on-blue: #000`, `.root.dark .btn.primary { color: #000 }`) to keep contrast on the lighter blue.

---

## Iconography

- **Inline SVG**, no icon library: 24px viewBox, `fill: none`, `stroke: currentColor`, stroke width 1.7 to 2, round caps and joins (settings nav, popup header, panel gear and close icons).
- **Brand mark:** "N" in Georgia on a green square with gold letter (`.logo`, `.logo.sm`, `.logo.lg`).
- **Platform glyph tiles** (`.glyph`): short text glyphs (`in`, `X`, `IG`, `f`, `r/`, `▶`, `@`, `bs`, `♪`) on each network's color. "Coming soon" glyphs are greyed out (`grayscale(.85)`, 55% opacity) until hovered, with a status dot (green live, gold beta, blue voted).
- **Extension icons:** PNG at 16, 32, 48 and 128 px in `extension/assets/icons/`.

---

## Core components

| Component | Class | Variants / states |
|---|---|---|
| Button | `.btn` | `.btn-primary`, `.btn-secondary` (outlined blue), `.btn-tertiary` (text), `.btn-muted`, `.btn-danger`, `.btn-green`; size `.sm`; `:disabled` at 45% opacity. In-page: `.btn.primary`, `.btn.ghost`, `.push` (right-aligned) |
| Chip | `.chip` | Toggle via `aria-pressed="true"` (filled `--ok` in settings, `--green` in the panel); removable tag with `.x` |
| Segmented control | `.seg` | Buttons with `aria-pressed` (length, emoji policy) |
| Badge | `.badge` | `.live`, `.beta`, `.soon`, `.info`; in-page `.pill`, `.pill.beta` |
| Card | `.card` | `.card-head`, `.mini-card`, `.idcard` (banner + avatar), `.empty` |
| Form fields | `.input`, `.textarea`, `.select` | hover ring, focus ring in `--ink`; `.field-label`, `.field-hint`, `.counter` |
| Tag input | `.tagbox` + `.tag-input` | Enter or comma adds, Backspace removes last |
| Switch | `.switch` | Visually hidden checkbox + track; `:checked` uses `--ok` |
| Meter | `.meter > i` | Profile strength (Beginner, Intermediate, Advanced, All-Star) |
| Dropzone | `.dropzone` | `.drag` state; `.filehint.ok` / `.err` / `.busy` |
| File row | `.file` | `.off` when disabled; `.file-icon.pdf`; inline preview |
| Provider card | `.provider` | `.is-default`; key field with Show/Hide and "Get key" link |
| Platform card | `.platform` | Status badge + vote button + "You voted" |
| History entry | `.hentry` | Glyph, author, date, title, body, Copy / Open / Remove |
| Nav tabs | `.navtabs a` | `.is-active` underline, `aria-current="page"`, red `.dot` when a section blocks drafting |
| Loading | `.spinner`, `.sk` | Skeleton lines in the panel and popup while drafting |
| Toast | `.toast` | `.show`; `.err` swaps the check for "!" |
| In-page trigger | `.bar` + `.trigger` | `.bar.block` (LinkedIn, under the editor), `.bar.compact` (X toolbar); label "Notidem" or "Notidem reply" |
| In-page panel | `.panel` | `.head`, `.setup` nudge, `.ctx` (detected excerpt, expandable), `.chips`, `.seg`, `.out[data-state]` (idle / loading / ready / error), `.counter.over`, `.foot`, `.status` |

---

## Accessibility notes

What is in the code:

- Toggle controls use real `<button>` elements with `aria-pressed` (chips, segmented controls).
- Live regions: `.status` in the panel (`aria-live="polite"`), the toast (`role="status"`), and the file status line.
- The panel has `role="dialog"` and `aria-label="Notidem"`; icon-only buttons have `aria-label` and `title`; decorative SVGs are `aria-hidden`.
- Settings nav marks the active tab with `aria-current="page"`.
- Visible focus: `:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px }`, also on the switch track.
- Keyboard: `Esc` closes the panel, `Ctrl/Cmd + Enter` generates or inserts (panel) and generates (popup). The trigger prevents `mousedown` default so the site's editor keeps focus and selection. Key events inside the panel are stopped at the Shadow host so X shortcuts don't fire.
- Muted text uses 60% black on white (about `#666`), which stays above 4.5:1 on `--surface`.

Gaps worth knowing:

- The extension UI is English-only (no `_locales/`), although drafts can be written in 8 languages or "Auto".
- No automated accessibility checks; `prefers-reduced-motion` is not handled for the short animations.
- The panel is positioned with `position: fixed` and does not trap focus (by design, so the user can return to the editor).

---

## Voice and tone

From UI copy and prompt rules:

- **Plain, direct, helpful.** "Almost there — add a short profile so drafts sound like you." "Could not read the post automatically. Quick fix: select the post text with your mouse, then click Generate again."
- **Honest about limits.** Security copy states what encryption does not protect against; analytics copy says "nothing is sent" when it is not configured.
- **Human in the loop, always.** Repeated reminders: "You review it before anything is posted", "Edit freely before inserting".
- **Anti-generic.** The system prompt forbids openers such as "Great post", "Love this", "So insightful", and corporate filler; output must reference something concrete from the post.
