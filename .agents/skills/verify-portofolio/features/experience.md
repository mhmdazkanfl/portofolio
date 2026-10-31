# Experience

The Experience page lists three roles with employers, dates, engagement, work style, and location. Each card has a Responsibilities button that expands its own list; several lists can stay open together.

## Sub-features

- `exp-cards` shows three employment cards in order, including the current role.
- `exp-disclosure` expands and collapses a role's responsibilities with a contextual button and `aria-expanded`.
- `exp-independent` keeps other cards' disclosures unchanged.

## How to get to it (user POV)

- Click Experience in the main nav, or open `/experience`.
- Click a Responsibilities button, or focus it and press Enter or Space.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`, then `$V open /experience`.

- **Cards.** Run `$V browser snapshot -i`. It lists three role headings and three buttons named `Responsibilities for <role> at <employer>`, initially collapsed.
- **Expand.** Run `$V browser find role button click --name "Responsibilities for Frontend developer, mobile developer, and DevOps engineer at PT. Prima Kurnia Darma"`. Its expanded state becomes true and the responsibility list appears. Run `$V proof exp-expanded-desktop`.
- **Independent lists.** Run `$V browser find role button click --name "Responsibilities for Android developer at PT. Prima Kurnia Darma"`. Both opened buttons stay expanded. Run `$V browser eval '[...document.querySelectorAll("main button[aria-expanded]")].map(b => b.getAttribute("aria-expanded"))'`; it prints `["true","false","true"]`.
- **Collapse by keyboard.** After opening Android, that button still has focus. Run `$V browser press Enter`. It collapses while the first stays open. Run `$V proof exp-collapsed-desktop`.
- **Phone.** Set viewport `390 844`, open `/experience`, and repeat Expand. Run `$V proof exp-expanded-phone` and check that the role and details wrap without horizontal overflow.

## Gotchas

- All three buttons display Responsibilities; use their contextual accessible names to distinguish them.
- Expansion animates unless reduced motion is enabled. Wait for `document.getAnimations().length === 0` before comparing settled layouts.
