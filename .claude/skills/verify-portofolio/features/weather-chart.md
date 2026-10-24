# Weather chart

Behind every page a faint weather chart drifts: isobars with H and L marks, and wind gusts. A low-pressure point follows a mouse cursor. It sits behind all content and never takes a click. With reduced motion it is one still frame of isobars and marks, with no gusts and no cursor low.

## Sub-features

- `wx-everywhere` draws the chart behind all four pages, fixed to the viewport.
- `wx-inert` lets every click and tap pass through to the page.
- `wx-motion` drifts the chart over time.
- `wx-pointer` follows a mouse, not touch: the chart redraws at about 15 frames a second while idle, and at the full display rate for 1 s after each mouse move.
- `wx-reduced` holds a still frame under reduced motion.

## How to get to it (user POV)

- Open any page. The chart shows in the empty space around and behind the content.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`.

- **On every page.** For `/`, `/education`, `/experience`, and `/project`, run `$V open <path>` and `$V browser eval '[...document.querySelectorAll("canvas")].filter(c => !c.closest("main")).map(c => getComputedStyle(c).position + " " + getComputedStyle(c).pointerEvents + " " + c.getAttribute("aria-hidden"))'`. Each prints `["fixed none true"]`.
- **Motion.** On `/project`, which has no other moving part, take two full-page screenshots 1.5 s apart (`$V browser wait 1500`) and compare with `cmp`. They differ.
- **Mouse, not touch.** On `/project`, count redraws with timestamps: `$V browser eval '(() => { window.__draws = []; const o = CanvasRenderingContext2D.prototype.clearRect; CanvasRenderingContext2D.prototype.clearRect = function (...a) { window.__draws.push(performance.now()); return o.apply(this, a); }; return 1; })()'`. Set `RATE='(() => { const d = window.__draws, t = d.at(-1) - d[0]; const r = Math.round(((d.length - 1) * 1000) / t); window.__draws = []; return r; })()'`. Each `$V browser eval "$RATE"` prints the redraws per second since the last one. Idle for 1.5 s, it prints about 15. Run it once to reset, then 12 `$V browser mouse move <x> <y>` steps to different points, then read it: about 60. Wait 1.5 s, reset, and dispatch touch moves for 1.5 s: `$V browser eval '(async () => { const t0 = performance.now(); while (performance.now() - t0 < 1500) { dispatchEvent(new PointerEvent("pointermove", { pointerType: "touch", clientX: 300, clientY: 300 })); await new Promise((r) => setTimeout(r, 50)); } return 1; })()'`. It stays about 15. `tee` the three rates into `$($V evidence)/wx-pointer.txt`.
- **Reduced motion.** Run `$V browser set media light reduced-motion` and `$V open /project`, wait 500 ms, then repeat the pair. They are identical.

## Gotchas

- Run the motion pair on `/project` or `/experience`. On `/` the sky hero also moves, so a difference does not isolate the chart.
- The cursor-following low reacts only to `pointerType === "mouse"`. Screenshots cannot pin a change on the pointer, because the chart drifts anyway. Prove it with the redraw rate.
- The still frame redraws on resize, theme change, and font load. Don't touch the theme or viewport between the reduced-motion pair.
- The chart stops while the tab is hidden.
