# Home page

The About me page at `/` opens with the sky hero: a short, full-width band that runs from the top edge across the content column. An animated ASCII day/night scene fills it and fades out at the bottom into the `About me` heading. The heading shares its row with a compact clock showing my time in Bandar Lampung (Asia/Jakarta, WIB), not the visitor's, and the scene's time of day follows it. On a phone the clock wraps under the heading. Below sit the intro and the `My presence elsewhere` links. The brand in the sidebar or top bar carries the single dawn dot.

## Sub-features

- `home-clock` shows the eyebrow `Bandar Lampung · WIB`, then the time as `HH:mm` in a `<time>` beside the date like `Friday 23 October 2026`.
- `home-scene` is the opaque `<canvas aria-hidden="true">` above the heading, masked to fade into the page at its bottom.
- `home-intro` shows the `About me` heading and the intro paragraph.
- `home-brand` shows the `mhmdazkanfl` brand link with its dot at every layout.

## How to get to it (user POV)

- Open the site root.
- Click `About me` in the nav or the `mhmdazkanfl` brand from any page.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`.

- **Clock.** Run `$V browser eval 'document.querySelector("section[aria-labelledby=sky-clock-place]").innerText'`. Compare the time with `new Date().toLocaleString("en-GB", { timeZone: "Asia/Jakarta" })`.
- **Hero bleed.** Run `$V browser eval 'JSON.stringify([document.querySelector("main canvas").getBoundingClientRect(), document.querySelector("main").getBoundingClientRect()])'`. The canvas's left, width, and top match `main`'s, and `document.documentElement.scrollWidth` equals `clientWidth`.
- **Time of day.** The visitor can't change the clock, so fake it with an agent-browser init script registered before the first navigation. The script replaces `Date` with a subclass whose `now()` and no-argument constructor are shifted to a chosen instant, for example `2026-10-23T05:00:00Z` for noon and `2026-10-23T16:30:00Z` for 23:30 in WIB. Run it in its own session: `agent-browser --session <name> --init-script <file> open <url>`. Screenshot each one. Noon shows a blue sky and the sun; 23:30 shows stars, the moon, and the lit lighthouse.
- **Motion.** Two screenshots 1.2 s apart differ. With `$V browser set media light reduced-motion` and a reload, they are identical.
- **Brand at each layout.** For viewports `1280 800`, `900 800`, and `390 844`, run `$V open /` and `$V browser screenshot "$($V evidence)/home-<layout>.png"`. Each one shows the brand with the dawn dot beside it, and the hero below.

## Gotchas

- `set media` takes `reduced-motion`, not `reduce`. Check with `matchMedia("(prefers-reduced-motion: reduce)").matches`.
- `$V launch` leaves the dev server attached to its stdout. Piping it (`| tail`) hangs the command; redirect to a file instead.
- WebGL drives the scene. Without it the band stays empty and the heading and clock still show.
