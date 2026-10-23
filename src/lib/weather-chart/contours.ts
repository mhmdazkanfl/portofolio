import { pressure, type Low } from "./pressure.ts";

/** Pressure sampled at the corners of square cells. `values[row * cols + col]!`. */
export type Grid = { cols: number; rows: number; cell: number; values: Float32Array };

export type Extremum = { x: number; y: number; kind: "high" | "low"; strength: number };

/** Evenly spaced isobar levels across the field's usual range. */
export const ISO_LEVELS: readonly number[] = Array.from({ length: 9 }, (_, i) => 0.18 + i * 0.08);

export function createGrid(width: number, height: number, cell: number): Grid {
  const cols = Math.ceil(width / cell) + 1;
  const rows = Math.ceil(height / cell) + 1;
  return { cols, rows, cell, values: new Float32Array(cols * rows) };
}

export function sampleGrid(grid: Grid, t: number, pointer: Low | null) {
  const { cols, rows, cell, values } = grid;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) values[r * cols + c] = pressure(c * cell, r * cell, t, pointer);
  }
}

export type SegmentSink = (x1: number, y1: number, x2: number, y2: number) => void;

/** Marching squares, one segment per crossed cell edge pair, for every level. */
export function traceContours(grid: Grid, levels: readonly number[], sink: SegmentSink) {
  const { cols, rows, cell, values } = grid;
  for (const level of levels) {
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const i = r * cols + c;
        const a = values[i]!; // top left
        const b = values[i + 1]!; // top right
        const d = values[i + cols]!; // bottom left
        const e = values[i + cols + 1]!; // bottom right
        const code = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (e > level ? 2 : 0) | (d > level ? 1 : 0);
        if (code === 0 || code === 15) continue;

        const x = c * cell;
        const y = r * cell;
        const top = x + ((level - a) / (b - a)) * cell;
        const bottom = x + ((level - d) / (e - d)) * cell;
        const left = y + ((level - a) / (d - a)) * cell;
        const right = y + ((level - b) / (e - b)) * cell;

        switch (code) {
          case 1:
          case 14:
            sink(x, left, bottom, y + cell);
            break;
          case 2:
          case 13:
            sink(bottom, y + cell, x + cell, right);
            break;
          case 3:
          case 12:
            sink(x, left, x + cell, right);
            break;
          case 4:
          case 11:
            sink(top, y, x + cell, right);
            break;
          case 6:
          case 9:
            sink(top, y, bottom, y + cell);
            break;
          case 7:
          case 8:
            sink(x, left, top, y);
            break;
          case 5:
          case 10: {
            // Saddle: a high centre joins the high corners, cutting off the low ones.
            const centreHigh = (a + b + d + e) / 4 > level;
            const cutTopLeft = centreHigh === (code === 5);
            if (cutTopLeft) {
              sink(x, left, top, y);
              sink(bottom, y + cell, x + cell, right);
            } else {
              sink(top, y, x + cell, right);
              sink(x, left, bottom, y + cell);
            }
            break;
          }
        }
      }
    }
  }
}

const EDGE = 2;
const RING = 4;

/**
 * Local highs and lows over the 8-neighbourhood, refined to sub-cell positions
 * so the marks glide. Ranked by prominence over a wider ring; the strongest
 * `max` of each kind are kept.
 */
export function extrema(grid: Grid, max: number): Extremum[] {
  const { cols, rows, cell, values } = grid;
  const highs: Extremum[] = [];
  const lows: Extremum[] = [];
  const margin = Math.max(EDGE, RING);

  for (let r = margin; r < rows - margin; r++) {
    for (let c = margin; c < cols - margin; c++) {
      const i = r * cols + c;
      const v = values[i]!;
      let isHigh = true;
      let isLow = true;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const n = values[i + dr * cols + dc]!;
          if (n >= v) isHigh = false;
          if (n <= v) isLow = false;
        }
      }
      if (!isHigh && !isLow) continue;

      const ring = (values[i - RING]! + values[i + RING]! + values[i - RING * cols]! + values[i + RING * cols]!) / 4;
      const strength = Math.abs(v - ring);
      const x = (c + vertexOffset(values[i - 1]!, v, values[i + 1]!)) * cell;
      const y = (r + vertexOffset(values[i - cols]!, v, values[i + cols]!)) * cell;
      (isHigh ? highs : lows).push({ x, y, kind: isHigh ? "high" : "low", strength });
    }
  }

  const strongest = (list: Extremum[]) => list.sort((p, q) => q.strength - p.strength).slice(0, max);
  return [...strongest(highs), ...strongest(lows)];
}

/** Offset of a parabola's vertex through three evenly spaced samples, -0.5 to 0.5. */
function vertexOffset(before: number, at: number, after: number) {
  const curve = before - 2 * at + after;
  return curve === 0 ? 0 : Math.max(-0.5, Math.min(0.5, (0.5 * (before - after)) / curve));
}
