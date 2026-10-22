/** Main navigation, in order. The page transition reads this order to pick its direction. */
export const NAV_ITEMS = [
  { href: "/", label: "About me" },
  { href: "/education", label: "Education" },
  { href: "/experience", label: "Experience" },
  { href: "/project", label: "Project" }
] as const;

/**
 * Lines shown under the loading wind line, one at a time: the brand's taglines and a
 * few true things about the sky. Calm, short, full stops (see the brand book's voice).
 */
export const LOADING_LINES = [
  "A quiet kind of free.",
  "Sunlight takes about eight minutes to reach you.",
  "Slow wind, wide sky.",
  "The sky is blue because air scatters blue light more than red.",
  "Room to breathe.",
  "A small cumulus cloud can weigh as much as a hundred elephants, and still it floats.",
  "Calm is the open door.",
  "Wind is air on its way from high pressure to low.",
  "Sunsets glow red because the light crosses more air to reach you."
] as const;

/** Tablet (Tailwind `md` up to `lg`), where the nav is a row of pills, so pages move sideways. */
export const PILLS_QUERY = "(width >= 48rem) and (width < 64rem)";

/** Where the chosen theme is saved. Must match the key used by the inline script in `src/app.html`. */
export const THEME_STORAGE_KEY = "theme";

/**
 * How long `data-theme-shift` stays on <html>: the last colour layer's delay plus
 * its duration (`--wk-theme-shift-words` + `--wk-theme-shift` in weniko.css), with room to spare.
 */
export const THEME_SHIFT_MS = 1800;
