<script lang="ts">
  import { untrack } from "svelte";
  import type { Attachment } from "svelte/attachments";
  import { prefersReducedMotion } from "svelte/motion";
  import { createFramePainter, type FramePainter } from "#lib/ascii-scene/frame.ts";
  import { createGlyphRenderer } from "#lib/ascii-scene/glyph-renderer.ts";
  import { buildScene, type Grid } from "#lib/ascii-scene/scene.ts";

  type Props = {
    /** Time of day, 0 to 24. */
    hour: number;
    class?: string;
  };

  let { hour, class: className }: Props = $props();

  const CELL_WIDTH = 5;
  const CELL_HEIGHT = 8;
  const FRAME_MS = 33;
  /** Caps the time a single step can advance, so a stalled tab doesn't jump the scene ahead. */
  const MAX_STEP_MS = 100;
  const RESIZE_DEBOUNCE_MS = 150;

  const scene: Attachment<HTMLCanvasElement> = (canvas) => {
    const renderer = createGlyphRenderer(canvas);
    if (!renderer) return;

    let painter: FramePainter | null = null;
    let width = 0;
    let height = 0;
    let elapsed = 0;
    let sinceFrame = 0;
    let last = 0;
    let frame = 0;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;

    const paint = (h: number) => {
      if (painter) renderer.draw(painter.paint(elapsed, h));
    };

    const rebuild = () => {
      const grid: Grid = {
        cols: Math.ceil(width / CELL_WIDTH),
        rows: Math.ceil(height / CELL_HEIGHT),
        cellWidth: CELL_WIDTH,
        cellHeight: CELL_HEIGHT
      };
      renderer.resize(grid, width, height);
      painter = createFramePainter(buildScene(grid));
      paint(untrack(() => hour));
    };

    const measure = (w: number, h: number) => {
      if (w === width && h === height) return false;
      width = w;
      height = h;
      return w > 0 && h > 0;
    };

    const tick = (now: number) => {
      const step = Math.min(MAX_STEP_MS, now - last);
      last = now;
      elapsed += step;
      sinceFrame += step;
      if (sinceFrame >= FRAME_MS) {
        sinceFrame = 0;
        paint(hour);
      }
      frame = requestAnimationFrame(tick);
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

    const onVisibility = () => {
      if (document.visibilityState === "hidden") stop();
      else if (!prefersReducedMotion.current) start();
    };

    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width: w, height: h } = entry.contentRect;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (measure(w, h)) rebuild();
      }, RESIZE_DEBOUNCE_MS);
    });

    const rect = canvas.getBoundingClientRect();
    if (measure(rect.width, rect.height)) rebuild();
    observer.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);

    $effect(() => {
      if (prefersReducedMotion.current) return;
      start();
      return stop;
    });

    $effect(() => {
      const h = hour;
      if (prefersReducedMotion.current) untrack(() => paint(h));
    });

    return () => {
      stop();
      clearTimeout(resizeTimer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      renderer.destroy();
    };
  };
</script>

<canvas aria-hidden="true" class={["block", className]} {@attach scene}></canvas>
