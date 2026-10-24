# Phone menu

On a phone, the top bar folds the nav and the theme switch into a menu. A three-bar button opens it as a floating panel and turns into an X. The panel closes on the X, on Escape, on a tap anywhere outside it, after picking a page, or when the brand link is tapped.

## Sub-features

- `menu-open` opens the panel and sets the button to `Close menu`, expanded.
- `menu-close-button` closes it from the same button.
- `menu-close-escape` closes it with Escape.
- `menu-close-outside` closes it on a tap outside the panel and its button.
- `menu-close-nav` closes it and navigates when a link is chosen.
- `menu-close-brand` closes it when the brand link is tapped.
- `menu-theme` switches the theme from inside the panel.

## How to get to it (user POV)

- Phone width (below `48rem`): tap the three-bar button at the top right.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`, then `$V browser set viewport 390 844` and `$V open /`.

- **Closed state.** Run `$V browser snapshot -i`. It shows `button "Open menu" [expanded=false]` and no `navigation "Main"`.
- **Open.** Run `$V browser find role button click --name "Open menu"`, `$V browser wait '#mobile-menu'`, then `$V browser wait --fn 'document.getAnimations().length === 0'` so the panel has finished sliding. Every later "Open again" ends with the same two waits. `snapshot -i` shows `button "Close menu" [expanded=true]`, `navigation "Main"` with four links, and the theme switch.
- **Close with the button.** Run `$V browser find role button click --name "Close menu"` then `$V browser wait --fn '!document.getElementById("mobile-menu")'`. The button reads `Open menu` again.
- **Close with Escape.** Open again, then run `$V browser press Escape` and the same wait.
- **Close with an outside tap.** Open again, then work out a point between the panel's bottom and the viewport's bottom: `$V browser eval 'const r = document.getElementById("mobile-menu").getBoundingClientRect(), x = Math.round(r.left + r.width / 2), y = Math.round((r.bottom + innerHeight) / 2); [x, y, document.elementFromPoint(x, y).closest("#mobile-menu, [aria-controls=mobile-menu]") === null].join(" ")'`. It prints `x y true` (about `195 613`). Then `$V browser mouse move <x> <y>`, `$V browser mouse down`, `$V browser mouse up`, and the same wait.
- **Close by navigating.** Open again, then run `$V browser find role link click --name "Experience"` and `$V browser wait --fn 'location.pathname === "/experience" && !document.getElementById("mobile-menu")'`. After `$V browser wait --fn 'document.getAnimations().length === 0'`, the `h1` reads `Experience`.
- **Close with the brand.** Open again, then run `$V browser find role link click --name "mhmdazkanfl"` and wait for `location.pathname === "/" && !document.getElementById("mobile-menu")`.
- **Theme inside.** Open again and follow `theme.md` Switch to dark, using the switch in the panel. The panel stays open.
- **Proof.** Take `$V browser screenshot "$($V evidence)/menu-open.png"` with the panel open, then `snapshot -i` text files for the open and closed states.

## Gotchas

- The open panel floats over the top of the page, down to about y 380 at `390 844`. `click 'main h1'` hits the panel, so tap lower for an outside tap.
- The panel slides for about 400ms. Wait for `#mobile-menu` to appear or go, not for a time. A click inside the panel while it is still sliding in can miss its target, so wait for `document.getAnimations().length === 0` after it appears.
- At `48rem` and wider there is no menu button, so `find role button --name "Open menu"` fails. Check the viewport before you call that a bug.
- Changing the viewport does not close an open menu. At `48rem` and wider, `#mobile-menu` stays in the DOM but hidden, so `wait '#mobile-menu'` passes while nothing shows. Reopen the page with `$V open` after resizing.
