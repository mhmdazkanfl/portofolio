import { browser } from "$app/env";
import { THEME_STORAGE_KEY } from "#lib/constant.ts";
import { tokenMs } from "#lib/utils.ts";
import { createContext } from "svelte";

export type ThemeName = "light" | "dark";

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
      localStorage.setItem(THEME_STORAGE_KEY, this.#current);
    } catch {
      // Storage can be blocked; the choice still holds for this visit.
    }

    const root = document.documentElement;
    root.dataset.themeShift = "";
    clearTimeout(this.#shiftTimer);
    const shift = tokenMs("--wk-theme-shift-words") + tokenMs("--wk-theme-shift");
    this.#shiftTimer = setTimeout(() => delete root.dataset.themeShift, shift);
  }
}

export const [getTheme, setTheme] = createContext<Theme>();
