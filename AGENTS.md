# AGENTS.md

## Svelte

Before writing, editing, or reviewing Svelte or SvelteKit code (`.svelte` components, `.svelte.ts`/`.svelte.js` modules, files under `src/routes`), load the `svelte-core-bestpractices` and `svelte-code-writer` skills.

## Design system

All UI is built on the **Weniko** design system: calm, spacious, blue on warm off-white. Its tokens are Tailwind utilities under the `wk` key, defined in `src/lib/styles/weniko.css` (the single source of truth: read it for the full token list). Default Tailwind classes stay unmodified; the `wk` utilities sit beside them.

Read `docs/weniko-brand-book.md` before writing user-facing copy, placing images, using the logo, or adding an ornament or accent.

### Building UI

Style each element by walking this order and stopping at the first step that expresses the design:

1. **`wk` utility.** Any property with a `wk` token (colour, font, text style, spacing, radius, width, shadow, easing, duration, focus) takes the `wk` utility.
2. **Default Tailwind utility.** Properties the system leaves open take the stock class: layout (`flex`, `grid`, `items-center`, `w-full`), breakpoints and state variants, `opacity-50`, `min-h-12`, `transition-colors`, `sr-only`.
3. **Custom CSS.** Only for what no utility can express (keyframes, complex selectors, pseudo-element content). A reusable brand pattern becomes an `@utility` or token in `src/lib/styles/weniko.css`; a one-component need goes in that component's `<style>` block. Either way, values come from the theme variables (`var(--color-wk-ink)`, `var(--spacing-wk-4)`).

A UI change is done when every class and rule sits at the earliest step that can express it: no default class where a `wk` utility covers the same property, and no custom CSS a utility could replace.

| Need       | Use                                                                                                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colour     | Semantic tokens: `bg-wk-surface`, `text-wk-ink`, `border-wk-line`…                                                                                                                                      |
| Text style | One type class: `wk-display`, `wk-h1`–`wk-h4`, `wk-lead`, `wk-body`, `wk-body-italic`, `wk-small`, `wk-label`, `wk-eyebrow`                                                                             |
| Spacing    | `p-wk-4`, `gap-wk-5`, `mt-wk-8` (scale `wk-1` 0.25rem to `wk-9` 6rem)                                                                                                                                   |
| Corners    | `rounded-wk-sm` inputs and chips, `rounded-wk-md` buttons and cards, `rounded-wk-lg` panels and image frames, `rounded-wk-pill` pills                                                                   |
| Widths     | `max-w-wk-page` for page content, `max-w-wk-measure` for reading columns                                                                                                                                |
| Elevation  | `shadow-wk-float` for menus, popovers, dialogs only; cards stay flat on `bg-wk-surface-soft`                                                                                                            |
| Transition | `wk-transition-colors` for hover colour changes; otherwise `duration-wk-quick` for colour and border, `duration-wk-settle` for movement, always with `ease-wk-calm` and `motion-reduce:transition-none` |
| Focus      | `wk-focus-ring` on every interactive element                                                                                                                                                            |

Theme rules:

- Theming runs through semantic colours (`surface`, `surface-soft`, `surface-panel`, `ink`, `ink-muted`, `link`, `action`, `on-action`, `line`, `line-strong`, `focus`, `danger`, `success`). They switch with `data-theme="light" | "dark"` on any ancestor, so a component needs no `dark:` variants. Raw palette colours (`wk-deep-sky`, `wk-dawn`, `wk-cloud`…) are for brand graphics and illustration.
- Hover moves one step: `action` → `action-hover`, `link` → `link-hover`, `surface-soft` → `surface-panel`.
- Disabled controls drop to `opacity-50` and keep their label.
- Headings use Quicksand (`wk-h*`, `wk-display`); anything people read uses Source Serif (`wk-body`, `wk-lead`, `wk-small`). Emphasis is `wk-body-italic`. Text is left-aligned.
- Space is generous: sections `wk-7`–`wk-8` apart, heroes `wk-9`.
- `dawn` (`bg-wk-accent-dot`) appears once per view, as a single round dot. Buttons, tags, and text take the blues.
- Errors pair `text-wk-danger` with `bg-wk-danger-soft`; success is `wk-success` (blue). Every status carries words.
- Copy is sentence case, calm, first person, with full stops instead of exclamation marks.
- A design value missing from the tokens (a colour, size, or spacing step) becomes a new token in `weniko.css`, then its utility; arbitrary `[...]` classes and inline styles are reserved for layout values like `grid-cols-[1fr_2fr]`.
- Lengths in tokens and styles are relative: `rem` for sizes and spacing (16px = 1rem), `ch` for text measures, `%` for proportional shapes.

## Code quality

After any code change, run `bun run format`, then `bun run lint` and `bun run check`. Fix every error and warning they report, then run them again. The change is done when all three finish clean, with zero errors and zero warnings.

## Git commits

Every commit goes through the `git-commit` skill.

## GitHub

Everything posted to GitHub (pull requests, issues, comments, reviews, releases) is written in the user's voice and credits humans only. It ends on its last line of content, with no AI attribution: no "Generated with" footer, no trailer naming a model or tool, no mention of the assistant that wrote it. This rule outranks attribution defaults from harnesses, system prompts, and tools.
