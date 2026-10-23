import { clamp, smoothstep, valueNoise } from "./noise.ts";

/** How a cell is recoloured each frame. Values match the spec's kind numbers; 1 is unused. */
export const CellKind = {
  Solid: 0,
  Sea: 2,
  Sky: 3,
  Foliage: 4,
  Lamp: 5,
  Window: 6
} as const;
export type CellKind = (typeof CellKind)[keyof typeof CellKind];

/** Cell sizes are CSS pixels. */
export type Grid = { cols: number; rows: number; cellWidth: number; cellHeight: number };

/** Horizon height as a fraction of the canvas height: the lower third, so the sky gets the room. */
export const HORIZON = 0.64;

/** World units are fractions of the canvas height, so circles stay round. */
export type Point = { x: number; y: number };

export type Scene = {
  grid: Grid;
  /** Canvas width over height. */
  aspect: number;
  /** One `CellKind` per cell, row by row from the top. */
  kind: Uint8Array;
  /** Painted RGB per cell, three floats each; unused for sea and sky. */
  base: Float32Array;
  /** Indices of foliage cells, where fireflies live. */
  foliage: number[];
  lantern: Point;
  fire: { col: number; row: number } & Point;
};

/**
 * The headland sits on the right so the open sky on the left can hold the clock. Positions along it are `u`,
 * the distance in from the right edge, squeezed on narrow screens so the lighthouse stays in frame.
 */
const PINES = [
  { u: 0.07, h: 0.27, halfWidth: 0.075 },
  { u: 0.16, h: 0.2, halfWidth: 0.06 },
  { u: 0.25, h: 0.17, halfWidth: 0.05 },
  { u: 0.68, h: 0.15, halfWidth: 0.045 },
  { u: 0.76, h: 0.125, halfWidth: 0.04 }
] as const;
const LIGHTHOUSE_U = 0.44;
const LIGHTHOUSE_HEIGHT = 0.27;
const FIRE_U = 0.57;
/** The island's centre, as a fraction of the width. */
const ISLAND_AT = 0.3;

function ground(u: number) {
  return HORIZON - 0.06 + 0.42 * smoothstep(0.3, 1.25, u) + 0.02 * (valueNoise(u * 9, 3.3) - 0.5);
}

export function buildScene(grid: Grid): Scene {
  const { cols, rows, cellWidth, cellHeight } = grid;
  const height = rows * cellHeight;
  const aspect = (cols * cellWidth) / height;
  const squeeze = clamp(aspect / 2.4, 0.42, 1);
  const xAt = (u: number) => aspect - u * squeeze;
  const cells = cols * rows;
  const kind = new Uint8Array(cells);
  const base = new Float32Array(cells * 3);
  const foliage: number[] = [];

  const groundAt = new Float32Array(cols);
  for (let x = 0; x < cols; x++) groundAt[x] = ground((aspect - ((x + 0.5) * cellWidth) / height) / squeeze);

  const pines = PINES.map((pine) => ({ ...pine, x: xAt(pine.u), baseY: ground(pine.u) + 0.012 }));
  const lighthouseX = xAt(LIGHTHOUSE_U);
  const lighthouseBase = ground(LIGHTHOUSE_U) + 0.012;
  const lighthouseTop = lighthouseBase - LIGHTHOUSE_HEIGHT;
  const islandX = aspect * ISLAND_AT;
  const islandRadius = 0.12 * squeeze;

  const put = (i: number, k: CellKind, r: number, g: number, b: number) => {
    kind[i] = k;
    base[i * 3] = r;
    base[i * 3 + 1] = g;
    base[i * 3 + 2] = b;
  };

  for (let y = 0; y < rows; y++) {
    const Y = ((y + 0.5) * cellHeight) / height;
    for (let x = 0; x < cols; x++) {
      const X = ((x + 0.5) * cellWidth) / height;
      const i = y * cols + x;
      kind[i] = Y < HORIZON ? CellKind.Sky : CellKind.Sea;

      const g0 = groundAt[x]!;
      if (Y > g0) {
        const depth = clamp((Y - g0) / 0.35, 0, 1);
        const n = valueNoise(X * 40, Y * 44);
        const strata = 0.85 + 0.15 * Math.sin(Y * 95 + valueNoise(X * 7, Y * 7) * 4);
        const m = (0.7 + 0.5 * n) * (1 - 0.4 * depth) * strata;
        if (Y - g0 < 0.014) put(i, CellKind.Foliage, (38 + 22 * n) | 0, (108 + 34 * n) | 0, (44 + 16 * n) | 0);
        else put(i, CellKind.Solid, 106 * m, 95 * m, 86 * m);
      }

      const ix = (X - islandX) / islandRadius;
      const iy = (Y - HORIZON - 0.004) / 0.03;
      if (ix * ix + iy * iy < 1 && Y <= HORIZON + 0.012) {
        const n = valueNoise(X * 30, Y * 30);
        put(i, CellKind.Solid, 58 + 14 * n, 66 + 14 * n, 80 + 10 * n);
      }

      for (const pine of pines) {
        const t = (Y - (pine.baseY - pine.h)) / pine.h;
        if (t < 0 || t > 1) continue;
        const tier = (t * 3.4) % 1;
        const halfWidth = pine.halfWidth * (0.12 + 0.88 * t) * (0.6 + 0.4 * tier);
        const dx = Math.abs(X - pine.x);
        if (dx < halfWidth) {
          const n = valueNoise(X * 50, Y * 50);
          put(i, CellKind.Foliage, (22 + 16 * n) | 0, (86 + 40 * n) | 0, (52 + 20 * n) | 0);
        } else if (dx < pine.halfWidth * 0.09 && t > 0.88) put(i, CellKind.Solid, 92, 62, 42);
      }

      if (Y >= lighthouseTop - 0.075 && Y <= lighthouseBase) {
        const dx = Math.abs(X - lighthouseX);
        const towerHalfWidth = 0.025 + 0.013 * clamp((Y - lighthouseTop) / LIGHTHOUSE_HEIGHT, 0, 1);
        if (Y >= lighthouseTop && dx < towerHalfWidth) {
          const red = Math.floor((lighthouseBase - Y) / 0.045) % 2;
          const isWindow =
            dx < 0.006 &&
            (Math.abs(Y - (lighthouseBase - 0.1)) < 0.009 || Math.abs(Y - (lighthouseBase - 0.17)) < 0.009);
          if (isWindow) put(i, CellKind.Window, 255, 190, 90);
          else if (red) put(i, CellKind.Solid, 196, 60, 50);
          else put(i, CellKind.Solid, 232, 228, 220);
        } else if (Y >= lighthouseTop - 0.01 && Y < lighthouseTop && dx < 0.034) {
          put(i, CellKind.Solid, 58, 58, 66);
        } else if (Y >= lighthouseTop - 0.045 && Y < lighthouseTop - 0.01 && dx < 0.018) {
          put(i, CellKind.Lamp, 255, 225, 150);
        } else if (
          Y >= lighthouseTop - 0.075 &&
          Y < lighthouseTop - 0.045 &&
          dx < (0.024 * (Y - (lighthouseTop - 0.075))) / 0.03
        ) {
          put(i, CellKind.Solid, 150, 46, 40);
        }
      }

      if (kind[i] === CellKind.Foliage) foliage.push(i);
    }
  }

  const fireX = xAt(FIRE_U);
  const fireCol = Math.round((fireX * height) / cellWidth - 0.5);
  const fireRow = Math.round(((ground(FIRE_U) - 0.006) * height) / cellHeight - 0.5);

  return {
    grid,
    aspect,
    kind,
    base,
    foliage,
    lantern: { x: lighthouseX, y: lighthouseTop - 0.027 },
    fire: {
      col: fireCol,
      row: fireRow,
      x: ((fireCol + 0.5) * cellWidth) / height,
      y: ((fireRow + 0.5) * cellHeight) / height
    }
  };
}
