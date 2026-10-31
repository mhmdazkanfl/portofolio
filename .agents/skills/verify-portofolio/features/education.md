# Education

The Education page lists my degree, then two Bangkit Academy achievement cards. Each card ends in a tilted certificate thumbnail tucked into its bottom edge. Hovering or focusing the thumbnail straightens and lifts it. Clicking it grows the certificate out of the thumbnail into a full-screen viewer over a darkened page, and closing flies it back onto the lifted thumbnail.

## Sub-features

- `edu-degree` shows University of Lampung, the degree, `GPA 3.90 / 4.00, cum laude`, and `August 2022 to June 2026`.
- `edu-cards` shows the two cards, `Top 10%` and `Top 50`, side by side from `48rem` and stacked below it.
- `edu-viewer-open` opens the certificate in a modal `dialog` named `Certificate`, with a `Close` button.
- `edu-viewer-close` closes it from `Close`, Escape, or a click anywhere in the viewer.
- `edu-viewer-focus` returns focus to the thumbnail after a keyboard open, and leaves nothing focused after a mouse open.
- `edu-viewer-newtab` opens the certificate image in a new tab on a modified click (Ctrl, Cmd, Shift, Alt, or middle).
- `edu-viewer-reduced` opens and closes at once under reduced motion.

## How to get to it (user POV)

- Click `Education` in the nav at any layout, or open `/education`.
- On the page, click or press Enter on a certificate thumbnail, a link named `View certificate: <title> …`.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`, then `$V open /education`.

Set these once in your shell. The viewer's animations stay listed while it is open, so `DONE` waits for them to finish rather than for `getAnimations()` to empty.

```bash
OPEN='document.querySelector("dialog[aria-label=Certificate]").open'
DONE='document.getAnimations().every((a) => a.playState === "finished")'
```

- **Page.** Run `$V browser eval 'document.querySelector("main").innerText'`. It shows the degree lines and both cards. `snapshot -i` lists two `View certificate:` links.
- **New-tab fallback.** Run `$V browser eval '[...document.querySelectorAll("main ul a[target=\"_blank\"]")].map(a => a.target)'`. It prints `["_blank","_blank"]` for the two certificates. The Mindcraft link is not a certificate and is excluded. Check modified-click behavior separately when that interaction changes.
- **Open.** Run `$V browser find role link click --name "View certificate: Graduated"` and `$V browser wait --fn "$OPEN && $DONE"`. `snapshot -i` shows only `button "Close"`, because the dialog is modal. Screenshot it.
- **Close with the button.** Run `$V browser find role button click --name "Close"` and `$V browser wait --fn "!$OPEN"`.
- **Close with Escape.** Open again, then `$V browser press Escape` and the same wait.
- **Close with a click.** Open again, then click outside the image: `$V browser mouse move 640 790`, `$V browser mouse down`, `$V browser mouse up`, and the same wait.
- **Keyboard.** Run `$V browser focus 'main ul a'`, `$V browser press Tab`, and `$V browser press Shift+Tab` to reach the first thumbnail by keyboard, then `$V browser press Enter` and wait for `"$OPEN && $DONE"`. Focus is on `Close`. Press Escape and wait for `"!$OPEN && $DONE"`. `document.activeElement` is the first thumbnail.
- **Reduced motion.** Run `$V browser set media light reduced-motion` and `$V open /education`, then open. `$V browser eval 'document.getAnimations().map(a => a.effect.getTiming().duration)'` prints only zeros.
- **Phone.** Run `$V browser set viewport 390 844` and `$V open /education`. The two cards share one width and `scrollWidth` equals the viewport width.

## Gotchas

- `document.getAnimations().length === 0` never comes true while the viewer is open. Wait on `$DONE`.
