# Page transitions

When a visitor moves between nav pages, the current page's lines glide out and fade one after another, then the next page's lines glide in. Moving to a later nav item, content moves up on desktop and phone and left on tablet, like scrolling down the list. Moving to an earlier item, it moves the other way. With reduced motion nothing moves. If the next page is slow to arrive, a breathing wind line and a calm line of copy, which changes every few seconds, hold its place.

## Sub-features

- `motion-forward` slides content up (y axis) going to a later nav item.
- `motion-back` slides content down going to an earlier nav item.
- `motion-tablet` uses the x axis on the tablet layout.
- `motion-reduced` moves nothing under reduced motion.
- `motion-loading` shows the wind line and a calm line of copy while a slow page loads. Its `role="status"` is named `Loading <page>`; that name is not visible text.

## How to get to it (user POV)

- Click any nav link other than the current page, at any layout.
- Turn on reduced motion in the device settings, then do the same.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`, on `/`.

Set these once in your shell. `REC` wraps `Element.prototype.animate` on the current page and logs the `translate` keyframes of every animation started inside `main`, at the moment it starts, so zero-length animations are caught too. It only observes; the animations still run. `OUT` prints what it logged. `$V open` reloads the page and drops the wrapper, so run `REC` again after each one.

```bash
REC='{ window.__moves = []; const o = (window.__animate ??= Element.prototype.animate); Element.prototype.animate = function (k, t) { const a = o.call(this, k, t); if (this.closest?.("main")) window.__moves.push(JSON.stringify(a.effect.getKeyframes().map((f) => f.translate))); return a; }; }'
OUT='[...new Set(window.__moves)].join(" | ")'
IDLE='document.getAnimations().length === 0'
```

- **Move forward.** Run `$V browser eval "$REC"`, then `$V browser find role link click --name "Experience"` and `$V browser wait --fn "location.pathname === '/experience' && $IDLE"`.
- **Read it back.** Run `$V browser eval "$OUT" | tee "$($V evidence)/motion-forward.txt"`. It prints `["none","0px calc(-2rem)"] | ["0px calc(2rem)","0px"]`. The old page leaves upward, and the new one comes in from below.
- **Move back.** Run `$V browser eval "$REC"`, click `Education`, wait the same way for `/education`, and read back. The signs flip to `["none","0px calc(2rem)"] | ["0px calc(-2rem)","0px"]`.
- **Tablet.** Run `$V browser set viewport 900 800` and `$V open /`, then record a forward move. It prints `["none","calc(-2rem)"] | ["calc(2rem)","0px"]`. A single value is the x axis.
- **Phone.** Run `$V browser set viewport 390 844` and `$V open /`, open the menu as in `phone-menu.md`, then record a move to `Project`. It prints the desktop forward output, because the phone uses the y axis.
- **Reduced motion.** Run `$V browser set media light reduced-motion` and `$V open /`, then record a forward move. It prints `["none","0px calc(0rem)"] | ["0px calc(0rem)","0px"]`: both animations still start, with no distance and no duration, so the new page appears at once.
- **Slow page.** Run `$V open /` at desktop, wait for `$IDLE`, then `$V throttle 3000`. Click `Experience` and run `$V browser wait --fn '!!document.querySelector("[role=status][aria-label=\"Loading Experience\"]")'`. `$V browser eval 'document.querySelector("[role=status]").parentElement.innerText'` prints one calm line of copy. Run `$V proof motion-loading-desktop`, then `$V throttle off`. The status goes away and the `h1` reads `Experience`.
- **Proof.** Keep the recorder outputs, plus `$V browser screenshot "$($V evidence)/motion-after.png"` after the last move.

## Gotchas

- A recorder that polls `document.getAnimations()` misses the zero-length animations of reduced motion on some runs. Wrapping `animate`, as `REC` does, catches every one.
- Dev-server pages load in milliseconds, so `motion-loading` never shows without `$V throttle`. Its line appears only after the old page has left plus `--wk-loading-delay` (200ms). Always run `$V throttle off` afterwards, or every later step crawls.
- A click made while the previous page is still gliding in can be lost. Wait for `$IDLE` before each recorded click.
- Clicking the current page's link does nothing. That is expected, not a failure.
- `set media` replaces both settings at once. `set media dark` after `light reduced-motion` turns reduced motion off, so pass `reduced-motion` every time you need it.
