# Page transitions

When a visitor moves between nav pages, the current page's lines glide out and fade one after another, then the next page's lines glide in. Moving to a later nav item, content moves up on desktop and phone and left on tablet, like scrolling down the list. Moving to an earlier item, it moves the other way. With reduced motion nothing moves. If the next page is slow to arrive, a breathing wind line and a calm line of copy hold its place.

## Sub-features

- `motion-forward` slides content up (y axis) going to a later nav item.
- `motion-back` slides content down going to an earlier nav item.
- `motion-tablet` uses the x axis on the tablet layout.
- `motion-reduced` moves nothing under reduced motion.
- `motion-loading` shows `Loading <page>` while a slow page loads.

## How to get to it (user POV)

- Click any nav link other than the current page, at any layout.
- Turn on reduced motion in the device settings, then do the same.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`, on `/`.

Set these once in your shell. `REC` logs the `translate` keyframes of every animation inside `main` for three seconds. Its body sits in a block so it can run again on the same page. `OUT` prints what it logged.

```bash
REC='{ window.__moves = []; const t = setInterval(() => { for (const a of document.getAnimations()) if (a.effect?.target?.closest?.("main")) window.__moves.push(JSON.stringify(a.effect.getKeyframes().map((k) => k.translate))); }, 20); setTimeout(() => clearInterval(t), 3000); }'
OUT='[...new Set(window.__moves)].join(" | ")'
```

- **Move forward.** Run `$V browser eval "$REC"`, then `$V browser find role link click --name "Experience"` and `$V browser wait 2500`.
- **Read it back.** Run `$V browser eval "$OUT" | tee "$($V evidence)/motion-forward.txt"`. It prints `["none","0px calc(-2rem)"] | ["0px calc(2rem)","0px"]`. The old page leaves upward, and the new one comes in from below.
- **Settle.** Run `$V browser wait --fn 'document.getAnimations().length === 0'` before the next click.
- **Move back.** Run `$V browser eval "$REC"`, click `Education`, wait 2500, and read back. The signs flip to `["none","0px calc(2rem)"] | ["0px calc(-2rem)","0px"]`.
- **Tablet.** Run `$V browser set viewport 900 800` and `$V open /`, then record a forward move. It prints `["none","calc(-2rem)"] | ["calc(2rem)","0px"]`. A single value is the x axis.
- **Reduced motion.** Run `$V browser set media light reduced-motion` and `$V open /`, then record a forward move. It prints only `["none","0px calc(0rem)"]`, with no entry animation, and the new page appears at once.
- **Proof.** Keep the four recorder outputs, plus `$V browser screenshot "$($V evidence)/motion-after.png"` after the last move.

## Gotchas

- The recorder waits a fixed time on purpose. Animations finish and leave `getAnimations()`, so there is no end state to wait on.
- Dev-server pages load in milliseconds, so `motion-loading` almost never shows. Its line appears only after the old page has left plus `--wk-loading-delay`. This map cannot trigger it on demand. Report it as not reached rather than as verified.
- A click made while the previous page is still gliding in can be lost, and the recorder then logs the previous move. Wait for `document.getAnimations().length === 0` before each recorded click.
- Clicking the current page's link does nothing. That is expected, not a failure.
- `set media` replaces both settings at once. `set media dark` after `light reduced-motion` turns reduced motion off, so pass `reduced-motion` every time you need it.
