import { NAV_ITEMS } from "#lib/constant.ts";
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

/** A `cubic-bezier()` easing token from weniko.css, as a Svelte easing function. Browser only. */
export function tokenEasing(name: string, styles = getComputedStyle(document.documentElement)) {
  const value = styles.getPropertyValue(name).trim();
  const n = String.raw`\s*(-?[\d.]+)\s*`;
  const match = value.match(new RegExp(`^cubic-bezier\\(${n},${n},${n},${n}\\)$`));
  if (!match) throw new Error(`${name} is not a cubic-bezier(): ${value}`);
  const [x1, y1, x2, y2] = match.slice(1, 5).map(Number) as [number, number, number, number];
  const curve = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;

  return (x: number) => {
    if (x <= 0 || x >= 1) return x;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 24; i++) {
      const t = (low + high) / 2;
      if (curve(x1, x2, t) < x) low = t;
      else high = t;
    }
    return curve(y1, y2, (low + high) / 2);
  };
}

/** Svelte transition params for `--wk-settle` with `ease-wk-calm`. */
export function settle() {
  const styles = getComputedStyle(document.documentElement);
  return {
    duration: prefersReducedMotion.current ? 0 : tokenMs("--wk-settle", styles),
    easing: tokenEasing("--ease-wk-calm", styles)
  };
}

/** The wall-clock hour in a time zone, 0 to 24 with minutes and seconds as the fraction. */
export function hourIn(timeZone: string, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23"
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return part("hour") + part("minute") / 60 + part("second") / 3600;
}
