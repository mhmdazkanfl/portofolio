/** Main navigation, in order. The page transition reads this order to pick its direction. */
export const NAV_ITEMS = [
  { href: "/", label: "About me" },
  { href: "/education", label: "Education" },
  { href: "/experience", label: "Experience" },
  { href: "/project", label: "Project" }
] as const;

/** Where the chosen theme is saved. Must match the key used by the inline script in `src/app.html`. */
export const THEME_STORAGE_KEY = "theme";

/**
 * How long `data-theme-shift` stays on <html>: the last colour layer's delay plus
 * its duration (`--wk-theme-shift-words` + `--wk-theme-shift` in weniko.css), with room to spare.
 */
export const THEME_SHIFT_MS = 1800;
