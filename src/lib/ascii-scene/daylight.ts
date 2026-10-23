import { clamp, smoothstep } from "./noise.ts";
import { HORIZON } from "./scene.ts";

export type Rgb = readonly [number, number, number];

export type Keyframe = {
  readonly hour: number;
  readonly skyTop: Rgb;
  readonly skyHorizon: Rgb;
  /** Multiplies land, sea, and sprite colours. */
  readonly landTint: Rgb;
  readonly night: number;
};

export type Daylight = {
  skyTop: Rgb;
  skyHorizon: Rgb;
  landTint: Rgb;
  night: number;
  starsA: number;
  lightsA: number;
};

const NIGHT = { skyTop: [6, 9, 30], skyHorizon: [18, 26, 64], landTint: [0.5, 0.58, 0.95], night: 1 } as const;
const DAY = { skyTop: [40, 108, 226], skyHorizon: [150, 200, 255], landTint: [1, 1, 1], night: 0 } as const;

/** Sorted by hour, from 0 to 24 so every hour has a pair to blend between. */
export const KEYFRAMES: readonly Keyframe[] = [
  { hour: 0, ...NIGHT },
  { hour: 5, ...NIGHT },
  { hour: 6.2, skyTop: [58, 64, 130], skyHorizon: [255, 150, 118], landTint: [1.1, 0.82, 0.78], night: 0.6 },
  { hour: 7.6, skyTop: [64, 120, 215], skyHorizon: [255, 206, 160], landTint: [1.08, 0.96, 0.88], night: 0.1 },
  { hour: 9.5, ...DAY },
  { hour: 16, ...DAY },
  { hour: 17.8, skyTop: [62, 92, 190], skyHorizon: [255, 176, 96], landTint: [1.2, 0.92, 0.7], night: 0.1 },
  { hour: 19, skyTop: [52, 40, 112], skyHorizon: [255, 104, 78], landTint: [1.1, 0.7, 0.66], night: 0.55 },
  { hour: 20.4, ...NIGHT },
  { hour: 24, ...NIGHT }
];

function mix(a: Rgb, b: Rgb, e: number): Rgb {
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
}

export function daylight(hour: number): Daylight {
  let k = 1;
  while (k < KEYFRAMES.length - 1 && KEYFRAMES[k]!.hour <= hour) k++;
  const a = KEYFRAMES[k - 1]!;
  const b = KEYFRAMES[k]!;
  const e = smoothstep(0, 1, (hour - a.hour) / Math.max(0.001, b.hour - a.hour));
  const night = a.night + (b.night - a.night) * e;
  return {
    skyTop: mix(a.skyTop, b.skyTop, e),
    skyHorizon: mix(a.skyHorizon, b.skyHorizon, e),
    landTint: mix(a.landTint, b.landTint, e),
    night,
    starsA: clamp((night - 0.25) / 0.6, 0, 1),
    lightsA: smoothstep(0.2, 0.7, night)
  };
}

/** World units: `x` from 0 to `aspect`, `y` from 0 at the top to 1 at the bottom. */
export type Body = { x: number; y: number; up: boolean };

/** The sun is up from 6 to 18. `elevation` is 0 at the horizon and 1 at noon. */
export function sunArc(hour: number, aspect: number): Body & { elevation: number } {
  const f = (hour - 6) / 12;
  const up = f > 0 && f < 1;
  const fc = clamp(f, 0, 1);
  return {
    x: aspect * (0.08 + 0.84 * fc),
    y: HORIZON + 0.02 - 0.5 * Math.sin(Math.PI * fc),
    up,
    elevation: up ? Math.sin(Math.PI * f) : 0
  };
}

/** The moon is up from 18 to 6. */
export function moonArc(hour: number, aspect: number): Body {
  const fm = ((((hour - 18) % 24) + 24) % 24) / 12;
  const fc = Math.min(1, fm);
  return {
    x: aspect * (0.08 + 0.84 * fc),
    y: HORIZON + 0.02 - 0.46 * Math.sin(Math.PI * fc),
    up: fm < 1
  };
}
