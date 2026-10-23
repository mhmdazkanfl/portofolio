import { wind, type Low, type Vector } from "./pressure.ts";

/** A short wind streak. `trail` is a ring of xy points; `trail[head]` is the live tip. */
export type Gust = { trail: Float32Array; head: number; length: number; age: number; life: number };

export const TRAIL_POINTS = 14;
/** px between stored trail points, so a streak's length doesn't depend on frame rate. */
const TRAIL_SPACING = 4;
const MIN_SPEED = 4;
const MAX_SPEED = 14;
/** Converts pressure per px into px/s before clamping. */
const SPEED_SCALE = 9000;
const MIN_LIFE = 9;
const MAX_LIFE = 18;
const BASE_COUNT = 40;
const BASE_AREA = 1440 * 900;
const MAX_COUNT = 60;
const MIN_COUNT = 8;

export function gustCount(width: number, height: number) {
  return Math.max(MIN_COUNT, Math.min(MAX_COUNT, Math.round((BASE_COUNT * width * height) / BASE_AREA)));
}

export function createGusts(count: number, width: number, height: number): Gust[] {
  return Array.from({ length: count }, () => {
    const gust: Gust = { trail: new Float32Array(TRAIL_POINTS * 2), head: 0, length: 0, age: 0, life: 1 };
    respawn(gust, width, height);
    // Stagger the pool so gusts don't all fade in together.
    gust.age = Math.random() * gust.life;
    return gust;
  });
}

function respawn(gust: Gust, width: number, height: number) {
  gust.head = 0;
  gust.length = 1;
  gust.trail[0] = Math.random() * width;
  gust.trail[1] = Math.random() * height;
  gust.age = 0;
  gust.life = MIN_LIFE + Math.random() * (MAX_LIFE - MIN_LIFE);
}

const flow: Vector = { x: 0, y: 0 };

export function stepGusts(gusts: Gust[], dt: number, t: number, pointer: Low | null, width: number, height: number) {
  for (const gust of gusts) {
    gust.age += dt;
    const { trail } = gust;
    const hx = trail[gust.head * 2]!;
    const hy = trail[gust.head * 2 + 1]!;
    if (gust.age >= gust.life || hx < 0 || hy < 0 || hx > width || hy > height) {
      respawn(gust, width, height);
      continue;
    }

    wind(hx, hy, t, pointer, flow);
    const magnitude = Math.hypot(flow.x, flow.y) || 1;
    const speed = Math.max(MIN_SPEED, Math.min(MAX_SPEED, magnitude * SPEED_SCALE));
    const nx = hx + (flow.x / magnitude) * speed * dt;
    const ny = hy + (flow.y / magnitude) * speed * dt;

    const prev = (gust.head - 1 + TRAIL_POINTS) % TRAIL_POINTS;
    const settled = gust.length === 1 || Math.hypot(nx - trail[prev * 2]!, ny - trail[prev * 2 + 1]!) >= TRAIL_SPACING;
    if (settled) {
      gust.head = (gust.head + 1) % TRAIL_POINTS;
      gust.length = Math.min(TRAIL_POINTS, gust.length + 1);
    }
    trail[gust.head * 2] = nx;
    trail[gust.head * 2 + 1] = ny;
  }
}

/** 0 to 1: eases in over the first fifth of a gust's life and out over the last. */
export function gustOpacity(gust: Gust) {
  const p = gust.age / gust.life;
  const edge = Math.min(p, 1 - p) / 0.2;
  const s = Math.max(0, Math.min(1, edge));
  return s * s * (3 - 2 * s);
}
