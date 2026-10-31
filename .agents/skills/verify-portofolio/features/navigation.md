# Navigation

Visitors move between the four pages, About me, Education, Experience, and Project, from the main nav. The link for the current page is highlighted as soon as it is clicked, the move happens without a full reload, and every page, `/` included, sets its own tab title.

## Sub-features

- `nav-desktop` moves between pages from the sidebar nav.
- `nav-tablet` moves between pages from the pill row in the top bar.
- `nav-phone` moves between pages from the phone menu (see `phone-menu.md`).
- `nav-active` puts `aria-current="page"` on exactly one visible link while the nav is visible, including when the phone menu is open.
- `nav-client` moves without a full page reload.
- `nav-title` sets the title `<Page> · mhmdazkanfl` on every page, `About me · mhmdazkanfl` on `/`.
- `nav-brand` goes back to `/` from the brand link.

## How to get to it (user POV)

- Desktop (`1280 800`): click a link in the left sidebar under the brand.
- Tablet (`900 800`): click a pill in the top bar.
- Phone (`390 844`): open the menu, then click a link.
- Any layout: click `mhmdazkanfl` to go home.
- Type a path such as `/experience` into the address bar.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`.

- **Mark the page.** Plant a marker that a full reload would wipe. Run `$V browser eval 'window.__verifyMarker = 1'`. It prints `1`.
- **Go to Education.** Click the sidebar link. Run `$V browser find role link click --name "Education"` and `$V browser wait --fn 'location.pathname === "/education"'`. The `h1` reads `Education`.
- **Check the active link.** Run `$V browser eval '[...document.querySelectorAll("a[aria-current=page]")].filter(a => a.checkVisibility()).map(a => a.textContent.trim())'`. It prints `["Education"]`.
- **Check the title.** Run `$V browser get title`. It prints `Education · mhmdazkanfl`.
- **Check client-side.** Run `$V browser eval 'String(window.__verifyMarker)'`. It prints `"1"`. `undefined` means the page fully reloaded.
- **Walk the rest.** Before each click, wait for the last page to settle with `$V browser wait --fn 'document.getAnimations().length === 0'`. Repeat for `Experience` and `Project`, then click `About me`. Each `h1` and title match its link, `/` included: `About me` and `About me · mhmdazkanfl`.
- **Brand link.** From `/project`, run `$V browser find role link click --name "mhmdazkanfl"` and wait for `location.pathname === "/"`, then for `document.getAnimations().length === 0`, because going home glides too.
- **Tablet.** Run `$V browser set viewport 900 800` and `$V open /`. Then repeat Go to Education. `snapshot -i` shows the nav in the top bar next to the theme switch, with no sidebar.
- **Proof.** Run `$V proof nav-desktop-<page>` on each page, with the matching layout in the name for tablet.

## Gotchas

- Each nav, theme switch, and brand link exists twice in the DOM, and the nav and theme switch three times while the phone menu is open. A raw `querySelectorAll("a[aria-current=page]")` returns two or three links. Filter with `checkVisibility()`, or use `snapshot -i`.
- `$V open <path>` is a full load and resets the marker. Use it only to start a step, never to prove `nav-client`.
- `aria-current` moves the moment you click, before the next page arrives. Wait for the pathname before you assert on the heading.
- A click made while the new page is still gliding in can be lost. Wait for `document.getAnimations().length === 0` between clicks.
