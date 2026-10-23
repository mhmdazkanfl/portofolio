import { daylight, moonArc, sunArc } from "./daylight.ts";
import { clamp, fbm, hash, smoothstep, valueNoise } from "./noise.ts";
import { CellKind, HORIZON, type Scene } from "./scene.ts";

const FIREFLY_COUNT = 34;
const BOATS = [
  { lane: HORIZON + 0.03, speed: 14e-6, phase: 0.1 },
  { lane: HORIZON + 0.07, speed: 9e-6, phase: 0.6 }
] as const;

type Particle = { x: number; y: number; vx: number; vy: number; life: number };
type Firefly = { homeX: number; homeY: number; x: number; y: number; phase: number; speed: number };

export type FramePainter = {
  /**
   * `timeMs` drives motion; `hour` (0 to 24) sets the time of day. Returns RGBA, one pixel per cell, row 0 at
   * the top, in the same array every call.
   */
  paint(timeMs: number, hour: number): Uint8ClampedArray;
};

export function createFramePainter(scene: Scene): FramePainter {
  const { grid, aspect, kind, base, foliage, lantern, fire } = scene;
  const { cols, rows, cellWidth, cellHeight } = grid;
  const height = rows * cellHeight;
  const cellRatio = cellHeight / cellWidth;
  const pixels = new Uint8ClampedArray(cols * rows * 4);
  for (let a = 3; a < pixels.length; a += 4) pixels[a] = 255;

  const flies: Firefly[] = [];
  for (let n = 0; n < FIREFLY_COUNT && foliage.length; n++) {
    const cell = foliage[(Math.random() * foliage.length) | 0]!;
    const homeX = cell % cols;
    const homeY = (cell / cols) | 0;
    flies.push({ homeX, homeY, x: homeX, y: homeY, phase: Math.random() * 6.28, speed: 0.6 + Math.random() * 0.8 });
  }
  let embers: Particle[] = [];
  let meteors: Particle[] = [];

  const set = (x: number, y: number, r: number, g: number, b: number) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const p = (y * cols + x) * 4;
    pixels[p] = r;
    pixels[p + 1] = g;
    pixels[p + 2] = b;
  };

  /** Additive round glow, radius in cells. */
  const glow = (cx: number, cy: number, radius: number, r: number, g: number, b: number, alpha: number) => {
    const x0 = Math.max(0, Math.floor(cx - radius));
    const x1 = Math.min(cols - 1, Math.ceil(cx + radius));
    const y0 = Math.max(0, Math.floor(cy - radius / cellRatio));
    const y1 = Math.min(rows - 1, Math.ceil(cy + radius / cellRatio));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dy = (y - cy) * cellRatio;
        const d = Math.sqrt((x - cx) * (x - cx) + dy * dy) / radius;
        if (d >= 1) continue;
        const w = (1 - d) * (1 - d) * alpha;
        const p = (y * cols + x) * 4;
        pixels[p]! += r * w;
        pixels[p + 1]! += g * w;
        pixels[p + 2]! += b * w;
      }
    }
  };

  function paint(tm: number, hour: number) {
    const { skyTop: top, skyHorizon: bot, landTint: tn, night, starsA, lightsA } = daylight(hour);
    const sun = sunArc(hour, aspect);
    const moon = moonArc(hour, aspect);
    const fireK =
      (0.8 + 0.12 * Math.sin(tm * 0.017) + 0.16 * (valueNoise(tm * 0.006, 1) - 0.5) + 0.05 * Math.sin(tm * 0.043)) *
      (0.3 + 0.7 * night);
    const beamDir = Math.cos(tm * 0.0011);
    const beamSide = beamDir > 0 ? 1 : -1;
    const beamLength = 0.7 * Math.abs(beamDir);
    const beamIntensity = Math.pow(Math.abs(beamDir), 0.6) * lightsA * 0.8;
    const beamOn = lightsA > 0.05 && beamLength > 0.03;
    const lampPulse = 0.9 + 0.1 * Math.sin(tm * 0.01);

    for (let y = 0; y < rows; y++) {
      const Y = ((y + 0.5) * cellHeight) / height;
      for (let x = 0; x < cols; x++) {
        const X = ((x + 0.5) * cellWidth) / height;
        const i = y * cols + x;
        const k = kind[i];
        let r: number;
        let g: number;
        let b: number;

        if (k === CellKind.Sky) {
          const s = Math.pow(Y / HORIZON, 1.25);
          r = top[0] + (bot[0] - top[0]) * s;
          g = top[1] + (bot[1] - top[1]) * s;
          b = top[2] + (bot[2] - top[2]) * s;
          if (sun.up) {
            const dx = X - sun.x;
            const dy = Y - sun.y;
            const d2 = dx * dx + dy * dy;
            const halo = Math.exp(-d2 / 0.06) * (0.25 + 0.5 * (1 - sun.elevation));
            r += 255 * halo;
            g += 170 * halo;
            b += 90 * halo;
            if (d2 < 0.045 * 0.045) {
              r = 255;
              g = 200 + 46 * sun.elevation;
              b = 120 + 86 * sun.elevation;
            }
          }
          if (moon.up) {
            const mx = X - moon.x;
            const my = Y - moon.y;
            const m2 = mx * mx + my * my;
            const halo = Math.exp(-m2 / 0.012) * 0.35;
            r += 110 * halo;
            g += 130 * halo;
            b += 190 * halo;
            if (m2 < 0.032 * 0.032) {
              const ex = mx - 0.014;
              const ey = my + 0.007;
              if (ex * ex + ey * ey > 0.00085) {
                r = 226;
                g = 233;
                b = 246;
              }
            }
          }
          const cloud = smoothstep(0.5, 0.74, fbm(X * 2.4 - tm * 0.000018, Y * 5.5 + 3.1)) * (1 - 0.35 * s);
          if (cloud > 0) {
            const w = cloud * 0.85;
            const dim = 1 - 0.55 * night;
            r += (240 * tn[0] * dim - r) * w;
            g += (238 * tn[1] * dim - g) * w;
            b += (246 * tn[2] * dim - b) * w;
          }
          if (starsA > 0 && cloud < 0.25 && hash(x * 13, y * 7) > 0.985) {
            const tw = (0.4 + 0.6 * Math.abs(Math.sin(tm * 0.002 + x * 3.1))) * starsA;
            r += 175 * tw;
            g += 180 * tw;
            b += 210 * tw;
          }
        } else if (k === CellKind.Sea) {
          const d = (Y - HORIZON) / (1 - HORIZON);
          const dr = (20 - 12 * d) * tn[0];
          const dg = (62 - 38 * d) * tn[1];
          const db = (112 - 52 * d) * tn[2];
          const mirror = Math.pow(1 - d, 1.6) * 0.6;
          r = dr + (bot[0] * 0.6 - dr) * mirror;
          g = dg + (bot[1] * 0.6 - dg) * mirror;
          b = db + (bot[2] * 0.6 - db) * mirror;
          const wave = 0.78 + 0.4 * valueNoise(X * 16 + tm * 0.0004, Y * 95 - tm * 0.0007);
          r *= wave;
          g *= wave;
          b *= wave;
          const glitter = smoothstep(0.52, 0.82, valueNoise(X * 38 + tm * 0.0006, Y * 140 - tm * 0.0012));
          if (sun.elevation > 0) {
            const dx = X - sun.x;
            const w = Math.exp((-dx * dx) / (0.004 + d * 0.03)) * Math.sqrt(sun.elevation) * glitter;
            r += 255 * w;
            g += 215 * w;
            b += 150 * w;
          }
          if (moon.up) {
            const dx = X - moon.x;
            const w = Math.exp((-dx * dx) / (0.003 + d * 0.02)) * glitter * 0.7;
            r += 170 * w;
            g += 190 * w;
            b += 235 * w;
          }
        } else if (k === CellKind.Foliage) {
          const u = 0.5 + 0.5 * Math.sin(tm * 0.0014 - x * 0.06 + y * 0.03 + valueNoise(x * 0.03, y * 0.05) * 3);
          const sway = Math.round((u - 0.5) * 4 + Math.sin(tm * 0.003 + y * 0.3 + x * 0.12) * 0.9);
          const j = y * cols + clamp(x + sway, 0, cols - 1);
          const from = kind[j] === CellKind.Foliage ? j : i;
          const bright = 0.62 + 0.62 * Math.pow(u, 1.6) + 0.4 * (valueNoise(x * 0.9, y * 0.9 + tm * 0.005) - 0.5);
          r = base[from * 3]! * bright * tn[0];
          g = base[from * 3 + 1]! * bright * tn[1];
          b = base[from * 3 + 2]! * bright * tn[2];
        } else if (k === CellKind.Lamp) {
          const lamp = (0.3 + 0.7 * lightsA) * lampPulse;
          r = 255 * lamp;
          g = 225 * lamp;
          b = 150 * lamp;
        } else if (k === CellKind.Window) {
          if (lightsA > 0.1) {
            r = 255 * lightsA;
            g = 190 * lightsA;
            b = 90 * lightsA;
          } else {
            r = 30 * tn[0];
            g = 38 * tn[1];
            b = 56 * tn[2];
          }
        } else {
          r = base[i * 3]! * tn[0];
          g = base[i * 3 + 1]! * tn[1];
          b = base[i * 3 + 2]! * tn[2];
        }

        if (lightsA > 0.02) {
          const ldx = X - lantern.x;
          const ldy = Y - lantern.y;
          const dl = Math.sqrt(ldx * ldx + ldy * ldy);
          if (dl < 0.1) {
            const w = (1 - dl / 0.1) ** 2 * 0.55 * lightsA;
            r += 255 * w;
            g += 205 * w;
            b += 120 * w;
          }
          if (beamOn) {
            const along = ldx * beamSide;
            if (along > 0.01 && along < beamLength) {
              const across = Math.abs(ldy);
              const halfHeight = 0.004 + 0.045 * (along / beamLength);
              if (across < halfHeight) {
                const w = (1 - across / halfHeight) * (1 - along / beamLength) * beamIntensity;
                r += 255 * w;
                g += 238 * w;
                b += 180 * w;
              }
            }
          }
        }
        const fdx = X - fire.x;
        const fdy = (Y - fire.y) * 1.3;
        const df = Math.sqrt(fdx * fdx + fdy * fdy);
        if (df < 0.22) {
          const w = (1 - df / 0.22) ** 2 * fireK * 0.75;
          r += 255 * w;
          g += 125 * w;
          b += 40 * w;
        }
        const p = i * 4;
        pixels[p] = r;
        pixels[p + 1] = g;
        pixels[p + 2] = b;
      }
    }

    for (const boat of BOATS) {
      const bx = Math.round(((tm * boat.speed + boat.phase) % 1) * (cols + 16) - 8);
      const by = Math.round((boat.lane * height) / cellHeight - 0.5);
      const under = kind[clamp(by, 0, rows - 1) * cols + clamp(bx, 0, cols - 1)];
      if (under !== CellKind.Sea && under !== CellKind.Sky) continue;
      for (let hx = -3; hx <= 3; hx++) set(bx + hx, by, 60 * tn[0], 36 * tn[1], 30 * tn[2]);
      for (let row = 1; row <= 5; row++) {
        const width = Math.max(1, Math.round((6 - row) * 0.8));
        for (let sx = 0; sx < width; sx++) set(bx + sx - 1, by - row, 240 * tn[0], 236 * tn[1], 225 * tn[2]);
      }
      if (lightsA > 0.3) {
        set(bx - 1, by - 6, 255, 200, 120);
        set(bx + 3, by, 255, 60, 60);
        set(bx - 3, by, 60, 255, 120);
        glow(bx - 1, by - 5, 5, 255, 190, 110, 0.5 * lightsA);
      }
    }

    const flameHeight = Math.max(2, Math.round(5.5 * fireK));
    for (let log = -2; log <= 2; log++) set(fire.col + log, fire.row + 1, 98, 60, 34);
    for (let row = 0; row < flameHeight; row++) {
      const halfWidth = Math.max(0, 1.6 * (1 - row / flameHeight));
      for (let fx = -Math.ceil(halfWidth); fx <= Math.ceil(halfWidth); fx++) {
        if (Math.abs(fx) > halfWidth || Math.random() < 0.12 + (row / flameHeight) * 0.4) continue;
        const heat = 1 - row / flameHeight - Math.abs(fx) / 3;
        const jx = fire.col + fx + (Math.random() - 0.5) * 0.7;
        if (heat > 0.55) set(jx, fire.row - row, 255, 238, 190);
        else if (heat > 0.3) set(jx, fire.row - row, 255, 180, 70);
        else set(jx, fire.row - row, 228, 98, 34);
      }
    }
    if (Math.random() < 0.2 * fireK) {
      embers.push({
        x: fire.col,
        y: fire.row - flameHeight,
        vx: (Math.random() - 0.4) * 0.3,
        vy: -0.25 - Math.random() * 0.3,
        life: 1
      });
    }
    for (const ember of embers) {
      ember.x += ember.vx + Math.sin(ember.y * 0.4) * 0.05;
      ember.y += ember.vy;
      ember.life -= 0.03;
      if (ember.life > 0) set(ember.x, ember.y, 255 * ember.life, 150 * ember.life, 50 * ember.life);
    }
    embers = embers.filter((ember) => ember.life > 0);

    if (lightsA > 0.3) {
      for (const fly of flies) {
        fly.x += (valueNoise(fly.phase * 10, tm * 6e-4) - 0.5) * 0.5 * fly.speed + (fly.homeX - fly.x) * 0.01;
        fly.y += (valueNoise(fly.phase * 10 + 5, tm * 5e-4) - 0.5) * 0.25 * fly.speed + (fly.homeY - fly.y) * 0.01;
        const blink = Math.pow(Math.max(0, Math.sin(tm * 0.0021 * fly.speed + fly.phase)), 3) * lightsA;
        if (blink > 0.15) set(fly.x, fly.y, 190 + 60 * blink, 255 * blink + 40, 90 * blink);
      }
    }

    if (starsA > 0.5 && Math.random() < 0.004 && meteors.length < 2) {
      meteors.push({
        x: 10 + Math.random() * cols * 0.7,
        y: 1 + Math.random() * 8,
        vx: 1.8 + Math.random(),
        vy: 0.5 + Math.random() * 0.4,
        life: 1
      });
    }
    for (const meteor of meteors) {
      meteor.x += meteor.vx;
      meteor.y += meteor.vy;
      meteor.life -= 0.045;
      if (meteor.life <= 0) continue;
      for (let trail = 0; trail < 6; trail++) {
        const px = Math.round(meteor.x - meteor.vx * trail * 0.6);
        const py = Math.round(meteor.y - meteor.vy * trail * 0.6);
        if (px < 0 || py < 0 || px >= cols || py >= rows || kind[py * cols + px] !== CellKind.Sky) continue;
        const v = meteor.life * (1 - trail / 6);
        set(px, py, 225 * v, 230 * v, 255 * v);
      }
    }
    meteors = meteors.filter((meteor) => meteor.life > 0 && meteor.x < cols);

    return pixels;
  }

  return { paint };
}
