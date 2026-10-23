<script lang="ts">
  import type { Attachment } from "svelte/attachments";
  import { prefersReducedMotion } from "svelte/motion";
  import {
    createGrid,
    extrema,
    ISO_LEVELS,
    sampleGrid,
    traceContours,
    type Grid
  } from "#lib/weather-chart/contours.ts";
  import { createGusts, gustCount, gustOpacity, stepGusts, TRAIL_POINTS, type Gust } from "#lib/weather-chart/gusts.ts";
  import type { Low } from "#lib/weather-chart/pressure.ts";

  /** Caps the time a single step can advance, so a stalled tab doesn't jump the chart ahead. */
  const MAX_STEP_S = 0.1;
  const CELL = 18;
  /**
   * The chart redraws at full speed only while the pointer's low is following the
   * cursor. Otherwise it drifts at most 14px/s, so 15 redraws a second look the same
   * and cost a quarter of the work. Touch screens have no cursor and stay at this rate.
   */
  const IDLE_FRAME_MS = 1000 / 15;
  /** How long after the last mouse move the low is still visibly catching up. */
  const LIVELY_MS = 1000;
  /** Allows for vsync jitter, so a 60Hz screen lands on every fourth frame. */
  const FRAME_SLACK_MS = 2;
  const MARKS_PER_KIND = 2;
  const LOW_DEPTH = 0.035;
  /** Per-second easing rates for the pointer's low: how fast it follows, and how fast it deepens or fills. */
  const LOW_FOLLOW = 3;
  const LOW_SETTLE = 1.2;
  /** A mark fades in as its system grows more distinct, so it never pops into view. */
  const MARK_FADE_FROM = 0.006;
  const MARK_FADE_TO = 0.022;
  /** Pressure field time, in seconds. Anchored to the wall clock so the weather carries on across visits. */
  const EPOCH_S = (Date.now() / 1000) % 100_000;

  let pointerX = 0;
  let pointerY = 0;
  let pointerInside = false;
  let pointerMovedAt = -Infinity;

  const onpointermove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    pointerInside = true;
    pointerMovedAt = event.timeStamp;
  };

  const onpointerout = (event: PointerEvent) => {
    if (event.relatedTarget === null) pointerInside = false;
  };

  const chart: Attachment<HTMLCanvasElement> = (canvas) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let grid: Grid | null = null;
    let gusts: Gust[] = [];
    let colours = { isobar: "", gust: "", mark: "", font: "" };
    const low: Low = { x: 0, y: 0, depth: 0 };
    let lowPlaced = false;
    let t = EPOCH_S;
    let last = 0;
    let frame = 0;

    const readColours = () => {
      const styles = getComputedStyle(canvas);
      const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
      colours = {
        isobar: styles.getPropertyValue("--color-wk-chart-isobar").trim(),
        gust: styles.getPropertyValue("--color-wk-chart-gust").trim(),
        mark: styles.getPropertyValue("--color-wk-chart-mark").trim(),
        font: `600 ${0.8125 * rootPx}px ${styles.getPropertyValue("--font-wk-heading").trim()}`
      };
    };

    const segment = (x1: number, y1: number, x2: number, y2: number) => {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    };

    const draw = (moving: boolean) => {
      if (!grid) return;
      const pointer = moving && low.depth > 0.0005 ? low : null;
      sampleGrid(grid, t, pointer);

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.globalAlpha = 1;
      ctx.lineWidth = 1;
      ctx.strokeStyle = colours.isobar;
      ctx.beginPath();
      traceContours(grid, ISO_LEVELS, segment);
      ctx.stroke();

      ctx.fillStyle = colours.mark;
      ctx.font = colours.font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const mark of extrema(grid, MARKS_PER_KIND)) {
        const s = Math.min(1, Math.max(0, (mark.strength - MARK_FADE_FROM) / (MARK_FADE_TO - MARK_FADE_FROM)));
        ctx.globalAlpha = s * s * (3 - 2 * s);
        ctx.fillText(mark.kind === "high" ? "H" : "L", mark.x, mark.y);
      }

      if (!moving) return;
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = colours.gust;
      for (const gust of gusts) {
        const opacity = gustOpacity(gust);
        if (opacity <= 0 || gust.length < 2) continue;
        const { trail, head, length } = gust;
        // Oldest point first; each segment is a touch stronger toward the head.
        let i = (head - length + 1 + TRAIL_POINTS) % TRAIL_POINTS;
        for (let k = 1; k < length; k++) {
          const next = (i + 1) % TRAIL_POINTS;
          ctx.globalAlpha = (opacity * k) / (length - 1);
          ctx.beginPath();
          ctx.moveTo(trail[i * 2]!, trail[i * 2 + 1]!);
          ctx.lineTo(trail[next * 2]!, trail[next * 2 + 1]!);
          ctx.stroke();
          i = next;
        }
      }
    };

    const advance = (dt: number) => {
      t += dt;
      if (pointerInside && !lowPlaced) {
        low.x = pointerX;
        low.y = pointerY;
        lowPlaced = true;
      }
      const follow = 1 - Math.exp(-LOW_FOLLOW * dt);
      low.x += (pointerX - low.x) * follow;
      low.y += (pointerY - low.y) * follow;
      const target = pointerInside ? LOW_DEPTH : 0;
      low.depth += (target - low.depth) * (1 - Math.exp(-LOW_SETTLE * dt));
      if (low.depth < 0.0005 && !pointerInside) lowPlaced = false;
      stepGusts(gusts, dt, t, low.depth > 0.0005 ? low : null, width, height);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const lively = now - pointerMovedAt < LIVELY_MS;
      if (!lively && now - last < IDLE_FRAME_MS - FRAME_SLACK_MS) return;
      advance(Math.min(MAX_STEP_S, (now - last) / 1000));
      last = now;
      draw(true);
    };

    const start = () => {
      if (frame || document.visibilityState === "hidden") return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const redrawStill = () => {
      if (prefersReducedMotion.current) draw(false);
    };

    const resize = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      width = w;
      height = h;
      // One canvas pixel per CSS pixel, even on dense screens: the lines are too faint
      // for the softness to show, and it is a quarter of the pixels to fill at 2x.
      canvas.width = Math.round(w);
      canvas.height = Math.round(h);
      grid = createGrid(w, h, CELL);
      const count = gustCount(w, h);
      if (count !== gusts.length) gusts = createGusts(count, w, h);
      draw(!prefersReducedMotion.current);
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") stop();
      else if (!prefersReducedMotion.current) start();
    };

    readColours();
    const rect = canvas.getBoundingClientRect();
    resize(rect.width, rect.height);

    const sizeObserver = new ResizeObserver(([entry]) => {
      if (entry) resize(entry.contentRect.width, entry.contentRect.height);
    });
    sizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      readColours();
      redrawStill();
    });
    themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    document.addEventListener("visibilitychange", onVisibility);
    void document.fonts.ready.then(redrawStill);

    $effect(() => {
      if (prefersReducedMotion.current) {
        draw(false);
        return;
      }
      start();
      return stop;
    });

    return () => {
      stop();
      sizeObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  };
</script>

<svelte:window {onpointermove} {onpointerout} />

<canvas aria-hidden="true" class="pointer-events-none fixed inset-0 -z-10 block size-full" {@attach chart}></canvas>
