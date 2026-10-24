# Weather chart

Behind every page a faint weather chart drifts: isobars with H and L marks, and wind gusts. A low-pressure point follows a mouse cursor. It sits behind all content and never takes a click. With reduced motion it is one still frame.

## Sub-features

- `wx-everywhere` draws the chart behind all four pages, fixed to the viewport.
- `wx-inert` lets every click and tap pass through to the page.
- `wx-motion` drifts the chart over time.
- `wx-reduced` holds a still frame under reduced motion.

## How to get to it (user POV)

- Open any page. The chart shows in the empty space around and behind the content.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`.

- **On every page.** For `/`, `/education`, `/experience`, and `/project`, run `$V open <path>` and `$V browser eval '[...document.querySelectorAll("canvas")].filter(c => !c.closest("main")).map(c => getComputedStyle(c).position + " " + getComputedStyle(c).pointerEvents + " " + c.getAttribute("aria-hidden"))'`. Each prints `["fixed none true"]`.
- **Motion.** On `/project`, which has no other moving part, take two full-page screenshots 1.5 s apart (`$V browser wait 1500`) and compare with `cmp`. They differ.
- **Reduced motion.** Run `$V browser set media light reduced-motion` and `$V open /project`, wait 500 ms, then repeat the pair. They are identical.

## Gotchas

- Run the motion pair on `/project` or `/experience`. On `/` the sky hero also moves, so a difference does not isolate the chart.
- The cursor-following low reacts only to `pointerType === "mouse"`. This map does not prove it, because the chart drifts anyway and a difference cannot be pinned on the pointer.
