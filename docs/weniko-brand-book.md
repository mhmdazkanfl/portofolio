# Weniko brand book

> **In this project:** only the foundations (colour, type, space, shape, motion, voice) are integrated, as `wk-` Tailwind utilities in `src/lib/styles/weniko.css`. Components named below (Hero, Figure, WindLine…) and files under `components/`, `assets/` are not part of this repo; build their equivalents from the foundations.

Weniko is a personal brand built on one idea: **calm is what freedom feels like from the inside.** Everything it makes, writes or shows should feel like a clear sky at an unhurried hour. Core idea: _a quiet kind of free._

A few things are fixed and never flex: the name, the blue, the rounded single-weight line, and the dawn dot. Everything else may adapt to the touchpoint.

## Content fundamentals

Weniko speaks like a friend walking beside you, not a guru ahead of you. Calm, poetic, open, patient, warm in a low voice. Never loud, urgent, clever at others' expense, corporate or cold. Calm must not slide into blank: the dawn dot and a little wit keep it alive.

| Dimension  | Where Weniko sits    | In practice                                      |
| ---------- | -------------------- | ------------------------------------------------ |
| Humour     | Low to medium        | A dry half-smile, never a punchline              |
| Formality  | Casual, never sloppy | Short sentences, plain words, no jargon for show |
| Respect    | High                 | Assume the reader is intelligent and busy        |
| Enthusiasm | Low                  | Warm and steady; no exclamation marks            |

- Write in the first person ("I build…") on personal pages; address the reader as "you".
- Sentence case everywhere: headings, buttons, labels. Capitals only in the `eyebrow` style.
- Short lines, concrete images (wind, light, horizon), and white space in writing as well as layout.
- Never use urgency words (hurry, now, last chance), stack adjectives, or end on a question or exclamation mark for effect. No emoji.
- Spell the name **Weniko**, capital W, pronounced weh-NEE-ko. The wordmark alone is lowercase.

**Taglines.** Signature: "A quiet kind of free." / _Bebas yang tenang._ Variants: "Room to breathe." (bio, about page), "Slow wind, wide sky." (poetic caption), "Calm is the open door." (long-form closing line).

**Tone by context**

| Context                     | Tone                                                     | Example                                                                    |
| --------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------- |
| Portfolio and project pages | Clear, specific, understated; let the work lead          | "Fewer steps, softer errors, and a confirmation that says the date first." |
| Social captions             | Short, observational, a little poetic                    | "The sky didn't hurry today either."                                       |
| Error and empty states      | Gentle and plain: what happened, then the next step      | "Nothing here yet. That's fine. Start when you're ready."                  |
| Messages to clients         | Warm, direct, unhurried; confirm dates in the first line | "Monday 2 November works. I'll send the draft by noon."                    |

- Bio: "I build quiet interfaces and write about slow work. Weniko is where it all lives."
- Short bio (160 characters): "Quiet interfaces, slow writing, open sky. A quiet kind of free."
- Sign-off, closing every email and newsletter: "Take your time. — Weniko"

## Visual foundations

### Colour

Blue leads; it is muted and slightly grey so it reads calm. The one warm colour, `dawn`, is used sparingly.

- Build UI from the semantic tokens: `surface`, `surface-soft`, `surface-panel`, `ink`, `ink-muted`, `link`, `action`, `on-action`, `line`, `line-strong`, `focus`. They switch between the light and dark themes. Reach for the raw palette (`deep-sky`, `calm-blue`, `open-blue`, `horizon`, `haze`, `mist-wash`, `cloud`, `slate-mist`, `dawn`, `night`) only for brand graphics and illustration.
- Proportion on a typical light page: about 60% `cloud` and light tints, 25% blues, 10% `deep-sky` text, no more than 5% `dawn`.
- `cloud` (#FAF8F4, a warm off-white) is the default ground; never pure white pages.
- **One dawn per view, not counting the logo.** The logo's dots (the sun in the symbol and the dot over the i) are part of the mark and never count. Beyond the logo, a view may hold one more dawn dot, the `accent-dot`: on a Hero title, a WindLine or a SocialTile. Pick one of those per view, never two. `dawn` is never a button colour, never a tag, and never text on a light ground.
- Contrast rules from the guide's measurements: never set `horizon` or `dawn` as text on a light ground; never put `slate-mist` on `haze` or on any dark ground. In dark mode secondary text is `ink-muted` (#9DB8CC) and links are `horizon`.
- Status colours: `danger` and `danger-soft` for errors only. Success is not green: it is `success` (the brand blue) with words and a still wind line ("Sent. Take your time."). Every status travels with words.

### Typography

Two families only. **Quicksand** (rounded geometric, echoing the wordmark's line) for headings and short interface labels; **Source Serif 4** (calm, literary) for everything people read.

- Headings: `display`, `h1`–`h4` in Quicksand 600, line height 1.2. Keep Quicksand at 20px and above for headings; below that it appears only in `label` (18px) and `eyebrow` (13px), always at 600, never for sentences. Check `label` on a real phone: if it reads thin, raise the style to 20px rather than switching family.
- Source Serif 4 is loaded as its optical-size variable font, so letterforms adjust to the size: finer at 28px quotes, sturdier at 15px captions. Leave `font-optical-sizing` at `auto`.
- Reading: `body` is Source Serif 4 at 18px, line height 1.65, max width `measure-text` (60–70 characters). Open long pages with `lead` (22px). Emphasis is `body-italic`, never bold. Captions and metadata are `small` in `ink-muted`.
- Scale ratio 1.25 from 18px: 18, 22, 28, 35, 44, 55.
- Text is left-aligned. Headings in `ink`; body in `ink` or `ink-muted`.

### Space, layout and shape

- Weniko errs toward too much space. Spacing runs `space-1` (4px) to `space-9` (96px); sections sit `space-7`–`space-8` apart, heroes get `space-9`.
- Content max width `container`; reading columns `measure-text`. Wide margins, generous empty areas, left-aligned grids.
- Corners are soft: `radius-sm` for inputs and small chips, `radius-md` for buttons and cards, `radius-lg` for big panels and image frames, `radius-pill` for pills and the dot, `radius-avatar` for the avatar square.
- Lines are single weight with round caps: `stroke-hairline` for edges, `stroke-wind` for the wind line, `stroke-focus` for focus.
- Cards stay flat on `surface-soft`. The one shadow, `shadow-float`, is for menus, popovers and dialogs. No gradients, no glows, no coloured side-borders.

### States and motion

- Hover moves one step: `action` to `action-hover`, `surface-soft` to `surface-panel`, `link` to `link-hover`.
- Focus is a solid 2px `focus` ring with a 2px offset, at least 3:1 on every ground in both themes.
- Disabled controls drop to 50% opacity and keep their label.
- Motion is slow and soft. Nothing bounces, flashes or counts down. Under reduced motion, everything holds still. The values live in `components/bundle.css` (the token format has no motion family):

| Name              | Value                         | Use                                                        |
| ----------------- | ----------------------------- | ---------------------------------------------------------- |
| `--motion-quick`  | 200ms                         | Colour and border changes: hover, focus, selection         |
| `--motion-settle` | 400ms                         | Things moving into place: the switch knob, panels, dialogs |
| `--motion-breath` | 2400ms                        | The loading wind line, one slow breath                     |
| `--ease-calm`     | cubic-bezier(0.33, 0, 0.2, 1) | Every transition: starts soft, settles softer              |

### Imagery

Open sky photography, shown with the `Figure` component.

- **Composition:** horizon in the lower third; sky or open air fills at least half the frame; no people in the sky area. Wide and quiet beats dramatic.
- **Light:** soft natural light: early morning, late afternoon, high overcast. No harsh noon contrast, no sunsets saturated past the palette.
- **Treatment:** saturation down to 85% and a faint Calm Blue tint (8%, soft-light), which `Figure` applies by default. No filters beyond that, no gradients, no vignettes.
- **Text:** never over the image. Captions go below in `small`; headlines sit beside the image on `cloud`.
- **Quantity:** one image per page or card at most. Project screenshots turn the treatment off so their colours stay true.
- Never place the logo over a busy photo without a calm area behind it.

## Logo

The logo is a lowercase wordmark plus a symbol, both drawn from the same rounded line: 40-unit x-height, 6-unit stroke, round caps and joins. The symbol is a disc of sky with one line of wind lifting toward a small sun; the avatar crops it to a rounded square. Files are in the **Logos** asset group; in code, use the `Logo` component.

- Light grounds: Deep Sky wordmark on `cloud` or sky tints. Dark grounds: Cloud wordmark on `deep-sky` or `night`.
- Clear space: one x-height on every side. Minimum: wordmark 96px wide, symbol 24px, avatar 48px.
- Below 24px (browser tabs, bookmarks) use the **favicon**: the symbol redrawn with a heavier wind line and a larger dot so both survive at 16px. Files: `weniko-favicon.svg` plus 16 and 32px PNGs; the phone home-screen icon is the avatar at 180px.
- The dawn dot is always #E9A460; drop it to the single ink only in one-colour print.
- Never stretch or outline the letters, change the stroke weight, add gradients or shadows, recolour the dot blue, or set the wordmark in a font.

## Iconography

Weniko's graphic vocabulary is deliberately small:

- **The wind line** (`WindLine`) is the only ornament: divider, loading line, and the one graphic on social tiles. Always one rounded stroke, never more than one curve.
- **The dawn dot**: one per view outside the logo (the logo's own dots don't count), always round, always `dawn`.
- **Interface icons are Lucide** (version 1.51.0, ISC licence), through the `Icon` component: outline only, one `stroke-icon` (2px) line that never scales, round caps and joins, in `ink`, `ink-muted` or `link`. The 2px line is lighter than the 3px wind line on purpose: at 20 to 24px a 3px line closes up the shapes. 31 icons are included (no check badge: success is words and a still wind line); add more from the same Lucide version at the same weight. SVG copies for design tools are in the **Icons** asset group.
- 20px icons beside 18px text, 24px alone. Icons support words and rarely replace them; a lone icon needs a `label`.
- No filled, duotone or emoji icons, and no brand logos: social links stay as words. One exception: the "My presence elsewhere" links on the About me page pair each word with that platform's own coloured logo (`BrandLogo`), and GitHub and Threads take `ink` because their marks are monochrome. Their hover cards (`ProfileCard`) mirror each platform's profile, so they show its round profile photo and, where the platform has one, its cover banner.

## Distinctive assets

Use these the same way for a long time; recognition comes from consistency.

| Asset                  | Rule                                                             |
| ---------------------- | ---------------------------------------------------------------- |
| The dawn dot           | Always `dawn`, always round; one per view besides the logo's own |
| The wind line          | One rounded stroke, never more than one curve                    |
| Blue on warm off-white | `cloud` is the default ground                                    |
| Open sky imagery       | Sky or horizon fills at least half the frame                     |
| The sign-off           | "Take your time." closes emails and newsletters                  |
| The name's sound       | Always "weh-NEE-ko"; capital W only                              |

## Applications

| Touchpoint            | How Weniko shows up                                                                                                                                       |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Profile picture       | The avatar, the same image on every platform                                                                                                              |
| Portfolio and website | `surface` ground, `ink` text, Quicksand headings, one dawn dot per page besides the logo's, wide margins (`SiteHeader`, `Hero`, `NoteList`, `SiteFooter`) |
| Email signature       | Wordmark 120px wide, name, one line of contact, "Take your time." (`EmailSignature`)                                                                      |
| Social posts          | `cloud` or `mist-wash` tiles, one short line in Quicksand, the wind line as the only graphic (`SocialTile`)                                               |
| Documents and slides  | `cloud` ground, left-aligned text, wordmark bottom left, at most one image per page                                                                       |
| Dark mode             | `night` ground, `cloud` text, `horizon` links, Cloud wordmark with the dawn dot                                                                           |

## Intentional additions

The brand guide defines the identity; these were added so it works as an interface system, and follow its rules:

- Dark-theme steps between `night` and `deep-sky` (`surface-soft`, `line`), a dark `ink-muted` (#9DB8CC) and `line-strong` (#6E8AA0), so no failing pair from the guide is needed.
- `danger` / `danger-soft` for errors, a muted brick rather than a bright red.
- Spacing, radius, stroke, shadow and layout scales.
- `scrim`, the veil behind a Dialog; `success` (an alias of the brand blue, not a green); `stroke-icon`.
- The favicon: the symbol redrawn for 16 to 32px.
- Lucide as the icon set; motion values; sky-photo treatment.
- Components: Logo, WindLine, Button, Link, TextField, Card, Tag, Quote, Notice, EmptyState; for the site, SiteHeader, Hero, SiteFooter, Tabs and NoteList; for forms, Checkbox, Switch and Select; Dialog; and for the guide's touchpoints, SocialTile and EmailSignature; Icon and Figure.
