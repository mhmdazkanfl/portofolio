import { browser } from "$app/env";
import { createContext } from "svelte";

export type ThemeName = "light" | "dark";

/** Must match the key used by the inline script in `src/app.html`. */
const STORAGE_KEY = "theme";

/**
 * How long `data-theme-shift` stays on <html>: the last colour layer's delay plus
 * its duration (`--wk-theme-shift-words` + `--wk-theme-shift` in weniko.css), with room to spare.
 */
const SHIFT_MS = 1800;

/**
 * The theme already on <html>. The inline script in `src/app.html` sets it before
 * first paint: from the device setting on a first visit (and saves it), from the
 * saved theme after that.
 */
function initial(): ThemeName {
  if (!browser) return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export class Theme {
  #current = $state<ThemeName>(initial());
  #shiftTimer: ReturnType<typeof setTimeout> | undefined;

  get current() {
    return this.#current;
  }

  /**
   * Switch to the other theme and save it for the next visit. The page's colours
   * ease through the change in layers (see `data-theme-shift` in weniko.css).
   */
  toggle() {
    this.#current = this.#current === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(STORAGE_KEY, this.#current);
    } catch {
      // Storage can be blocked; the choice still holds for this visit.
    }

    const root = document.documentElement;
    root.dataset.themeShift = "";
    clearTimeout(this.#shiftTimer);
    this.#shiftTimer = setTimeout(() => delete root.dataset.themeShift, SHIFT_MS);
  }
}

export const [getTheme, setTheme] = createContext<Theme>();
