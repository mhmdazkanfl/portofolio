import { valueNoise } from "#lib/ascii-scene/noise.ts";

/** A soft pressure dip that follows the visitor's pointer. Position in CSS px. */
export type Low = { x: number; y: number; depth: number };

export type Vector = { x: number; y: number };

/** Inverse feature size of the main weather systems, per CSS px. */
const LARGE = 1 / 760;
const SMALL = 1 / 260;
const SMALL_WEIGHT = 0.3;
/** px/s. A system takes about ten minutes to cross a 1440px screen. */
const DRIFT = 2.2;
const COUNTER_DRIFT = 1.1;
const LOW_RADIUS = 160;
const GRADIENT_STEP = 4;

export function pressure(x: number, y: number, t: number, pointer: Low | null) {
  const u = (x - DRIFT * t) * LARGE;
  const v = y * LARGE;
  // Two octaves only: real isobars are smooth sweeps, not the crinkle of a terrain map.
  const large = valueNoise(u, v) * 0.8 + valueNoise(u * 2.1 + 5.1, v * 2.1 + 2.3) * 0.2;
  const small = valueNoise((x + COUNTER_DRIFT * t) * SMALL + 17.3, y * SMALL + 41.7);
  let p = large * (1 - SMALL_WEIGHT) + small * SMALL_WEIGHT;
  if (pointer && pointer.depth > 0) {
    const dx = x - pointer.x;
    const dy = y - pointer.y;
    p -= pointer.depth * Math.exp(-(dx * dx + dy * dy) / (LOW_RADIUS * LOW_RADIUS));
  }
  return p;
}

/**
 * The geostrophic wind: it runs along the isobars, not down the gradient. The
 * site's owner lives in Jakarta, south of the equator, so the flow turns
 * clockwise around lows (on screen, with y pointing down).
 * Units are pressure per px; the caller scales it to a speed.
 */
export function wind(x: number, y: number, t: number, pointer: Low | null, out: Vector): Vector {
  const h = GRADIENT_STEP;
  const gx = (pressure(x + h, y, t, pointer) - pressure(x - h, y, t, pointer)) / (2 * h);
  const gy = (pressure(x, y + h, t, pointer) - pressure(x, y - h, t, pointer)) / (2 * h);
  out.x = -gy;
  out.y = gx;
  return out;
}
