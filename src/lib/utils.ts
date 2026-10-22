import { NAV_ITEMS } from "#lib/constant.ts";
import { cubicOut } from "svelte/easing";
import { prefersReducedMotion } from "svelte/motion";

/** Position of a path in `NAV_ITEMS`, or -1 when it isn't a nav page. */
export function navIndex(pathname: string) {
  return NAV_ITEMS.findIndex(({ href }) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
  );
}

/** A `ms` or `s` time token from weniko.css, in milliseconds. Browser only. */
export function tokenMs(name: string, styles = getComputedStyle(document.documentElement)) {
  const value = styles.getPropertyValue(name).trim();
  return value.endsWith("ms") ? parseFloat(value) : parseFloat(value) * 1000;
}

/** Svelte transition params for `--wk-settle`; `cubicOut` stands in for `ease-wk-calm`. */
export function settle() {
  return { duration: prefersReducedMotion.current ? 0 : tokenMs("--wk-settle"), easing: cubicOut };
}
