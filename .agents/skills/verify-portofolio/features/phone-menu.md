# Phone menu

On a phone, the top bar folds the nav and the theme switch into a menu. A three-bar button opens it as a floating panel and turns into an X. The panel closes on the X, on Escape, after picking a page, or when the brand link is tapped.

## Sub-features

- `menu-open` opens the panel and sets the button to `Close menu`, expanded.
- `menu-close-button` closes it from the same button.
- `menu-close-escape` closes it with Escape.
- `menu-close-nav` closes it and navigates when a link is chosen.
- `menu-close-brand` closes it when the brand link is tapped.
- `menu-theme` switches the theme from inside the panel.

## How to get to it (user POV)

- Phone width (below `48rem`): tap the three-bar button at the top right.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`, then `$V browser set viewport 390 844` and `$V open /`.

- **Closed state.** Run `$V browser snapshot -i`. It shows `button "Open menu" [expanded=false]` and no `navigation "Main"`.
- **Open.** Run `$V browser find role button click --name "Open menu"` then `$V browser wait '#mobile-menu'`. `snapshot -i` shows `button "Close menu" [expanded=true]`, `navigation "Main"` with four links, and the theme switch.
- **Close with the button.** Run `$V browser find role button click --name "Close menu"` then `$V browser wait --fn '!document.getElementById("mobile-menu")'`. The button reads `Open menu` again.
- **Close with Escape.** Open again, then run `$V browser press Escape` and the same wait.
- **Close by navigating.** Open again, then run `$V browser find role link click --name "Experience"` and `$V browser wait --fn 'location.pathname === "/experience" && !document.getElementById("mobile-menu")'`. The `h1` reads `Experience`.
- **Close with the brand.** Open again, then run `$V browser find role link click --name "mhmdazkanfl"` and wait for `location.pathname === "/" && !document.getElementById("mobile-menu")`.
- **Theme inside.** Open again and follow `theme.md` Switch to dark, using the switch in the panel. The panel stays open.
- **Proof.** Take `$V browser screenshot "$($V evidence)/menu-open.png"` with the panel open, then `snapshot -i` text files for the open and closed states.

## Gotchas

- The panel slides for about 400ms. Wait for `#mobile-menu` to appear or go, not for a time.
- At `48rem` and wider there is no menu button, so `find role button --name "Open menu"` fails. Check the viewport before you call that a bug.
- Changing the viewport does not close an open menu. Reopen the page with `$V open` after resizing.
