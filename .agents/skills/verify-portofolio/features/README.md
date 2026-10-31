# Portfolio verification map

This folder is the maintained source for verifying what visitors see on the portfolio site. Read this index before driving the site, then use the matching feature file as the recipe.

## Baseline preconditions

- `$V` is `.agents/skills/verify-portofolio/verify.sh`, run from the repo root.
- `$V launch` started the site at `http://127.0.0.1:4317` (or your `VERIFY_PORT`), and `$V doctor` prints no `FAIL`.
- The browser is at the baseline from `SKILL.md`: viewport `1280 800`, media `light`, `localStorage` cleared, on `/`.
- Never drive an instance this run did not start, such as the user's own dev server on `5173`.

## Driving conventions

- Start every recipe from the baseline unless its preconditions say otherwise.
- Prefer roles and accessible names (`find role link --name "Education"`) over refs, CSS, or position.
- Take commands literally. Keep quoted names unchanged.
- Run browser actions through `$V browser` and open pages with `$V open <path>`.
- Wait on a condition with `$V browser wait --fn`, never a fixed sleep. The one exception is the gap between screenshots in a motion check, which is a fixed time on purpose.
- Changing the viewport or media does not reload the page. Run `$V open` after either.

## Proof and skip reporting

- Capture the action and the state that results, not only the final screen.
- UI proof is a `snapshot -i` text file plus a screenshot, both in `$($V evidence)`. `$V proof <id>-<layout>` saves both, plus a `$V check` of page and console errors.
- A recipe is not passed while `$V check` reports errors. End every recipe with `$V check` or a `$V proof`.
- State proof is an `eval` read-back of the stored value (`localStorage`, `data-theme`, `aria-current`, URL).
- Name each artifact with the feature's sub-feature ID and the layout used.
- Report an unreachable path with the command you tried and the precondition that was missing.
- Do not report a layout as verified through a different layout's entry point.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph on what the visitor sees. It then has exactly four H2 sections, in this order.

1. `Sub-features` lists short IDs, one line for each behaviour.
2. `How to get to it (user POV)` lists every entry point a visitor has.
3. `Driving it with verify.sh` starts with `Preconditions:`, then gives labelled bullets that pair each visitor action with an exact command and the result to observe.
4. `Gotchas` lists traps that can waste or invalidate a run.

Keep implementation details out of the map. Name only visitor paths, stable handles, required state, commands, and observable proof.

## Features

- [Navigation](./navigation.md) covers the four pages, the active link, client-side moves, and page titles at each layout.
- [Page transitions](./page-transitions.md) covers the line-by-line glide between pages and its direction, axis, and reduced-motion behaviour.
- [Theme switch](./theme.md) covers light and dark, the saved choice, and a first visit that follows the device setting.
- [Phone menu](./phone-menu.md) covers opening and closing the menu and the nav and theme switch inside it.
- [Home page](./home.md) covers the brand link, the sky hero and its clock, the intro and email link, and the profile links with their hover cards.
- [Education](./education.md) covers the degree, the achievement cards, and the certificate viewer.
- [Experience](./experience.md) covers the employment cards and independent responsibility disclosures.
- [Project](./project.md) covers project cards, search, category filters, and empty-state recovery.
- [Weather chart](./weather-chart.md) covers the faint chart drifting behind every page.
