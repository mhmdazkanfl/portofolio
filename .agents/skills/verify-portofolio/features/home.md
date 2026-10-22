# Home page

The About me page at `/` greets visitors with an eyebrow, a display heading, a lead line, and a call-to-action link. The brand in the sidebar or top bar carries the single dawn dot.

## Sub-features

- `home-hero` shows the eyebrow `Weniko`, the heading `A quiet kind of free.`, and the lead line.
- `home-cta` shows `Read the docs`, which links to `https://svelte.dev/docs/kit`.
- `home-brand` shows the `mhmdazkanfl` brand link with its dot at every layout.

## How to get to it (user POV)

- Open the site root.
- Click `About me` in the nav or the `mhmdazkanfl` brand from any page.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`.

- **Hero.** Run `$V browser snapshot -i`. It shows `heading "A quiet kind of free." [level=1]` and `link "Read the docs"`. Run `$V browser get text main` to see the eyebrow and the lead line.
- **CTA target.** Run `$V browser find role link text --name "Read the docs"`, which prints `Read the docs`. Then run `$V browser eval 'document.querySelector("main a").href'`. It prints `"https://svelte.dev/docs/kit"`. Do not click it: the verify run stays on the local site.
- **Brand at each layout.** For viewports `1280 800`, `900 800`, and `390 844`, run `$V open /` and `$V browser screenshot "$($V evidence)/home-<layout>.png"`. Each one shows the brand with the dawn dot beside it, and the hero below.

## Gotchas

- The CTA is an external link. Clicking it leaves the instance, and later steps then drive the wrong page.
- The hero copy is placeholder copy. If a change rewrites it, update this file's expected strings in the same change.
