# Home page

The About me page at `/` opens with the sky hero: a short, full-width band that runs from the top edge across the content column. An animated ASCII day/night scene fills it and fades out at the bottom into the `About me` heading. The heading shares its row with a compact clock showing my time in Bandar Lampung (Asia/Jakarta), not the visitor's, and the scene's time of day follows it. On a phone the clock wraps under the heading. Below sit the intro, a `Work with me` email link, and the `My presence elsewhere` links. Hovering or focusing one of those links opens a profile card above it. The brand in the sidebar or top bar carries the single dawn dot.

## Sub-features

- `home-clock` shows the eyebrow `Bandar Lampung, Indonesia`, then the time as `HH:mm` in a `<time>` beside the date like `Friday 23 October 2026`.
- `home-scene` is the opaque `<canvas aria-hidden="true">` above the heading, masked to fade into the page at its bottom.
- `home-intro` shows the `About me` heading, the intro paragraph, and the `Work with me` link to `mailto:mhmdazkanfl@gmail.com`.
- `home-elsewhere` shows five links (Instagram, LinkedIn, Facebook, GitHub, Threads), each named `<Site> (opens in a new tab)`.
- `home-card` opens a profile card for a link: after a short delay on hover, at once on focus. It closes on pointer leave, blur, or Escape. Touch has no card; a tap follows the link. GitHub's card adds `N contributions in <year>`.
- `home-brand` shows the `mhmdazkanfl` brand link with its dot at every layout.

## How to get to it (user POV)

- Open the site root.
- Click `About me` in the nav or the `mhmdazkanfl` brand from any page.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`.

Set this once in your shell. `CARD` is the GitHub card's wrapper, which carries `hidden` while the card is shut.

```bash
CARD='document.getElementById(document.querySelector("a[href*=\"github.com\"]").getAttribute("aria-describedby")).parentElement'
```

- **Clock.** Run `$V browser eval 'document.querySelector("section[aria-labelledby=sky-clock-place]").innerText'`. Compare the time with `new Date().toLocaleString("en-GB", { timeZone: "Asia/Jakarta" })`.
- **Hero bleed.** Run `$V browser eval 'JSON.stringify([document.querySelector("main canvas").getBoundingClientRect(), document.querySelector("main").getBoundingClientRect()])'`. The canvas's left, width, and top match `main`'s, and `document.documentElement.scrollWidth` equals `clientWidth`.
- **Time of day.** The visitor can't change the clock, so fake it with an agent-browser init script registered before the first navigation. The script replaces `Date` with a subclass whose `now()` and no-argument constructor are shifted to a chosen instant, for example `2026-10-23T05:00:00Z` for noon and `2026-10-23T16:30:00Z` for 23:30 in WIB. Run it in its own session: `agent-browser --session <name> --init-script <file> open <url>`, and close that session afterwards. The clock reads `12:00` or `23:30`. Screenshot each one. Noon shows a blue sky; 23:30 shows stars and the lit lighthouse.
- **Motion.** Take five `$V browser screenshot 'main canvas' <file>` crops, 2 s apart (`$V browser wait 2000`), and count distinct ones with `md5sum <files> | cut -d' ' -f1 | sort -u | wc -l`. More than one is distinct. With `$V browser set media light reduced-motion` and `$V open /`, all five are identical.
- **Email link.** Run `$V browser eval 'document.querySelector("a[href^=mailto]").href'`. It prints `mailto:mhmdazkanfl@gmail.com`.
- **Card on hover.** Run `$V browser hover 'a[href*="github.com"]'` and `$V browser wait --fn "!$CARD.hidden"`. `$V browser eval "$CARD.innerText"` shows the name, handle, stats, and `contributions in`. Screenshot it.
- **Card closes.** Run `$V browser press Escape` and `$V browser wait --fn "$CARD.hidden"`.
- **Card on focus.** Move the mouse away (`$V browser mouse move 5 790`) and `$V open /`. Run `$V browser focus 'a[href*="github.com"]'`; `$CARD.hidden` is `false` at once. Press `Tab`, and it is `true` again.
- **Brand at each layout.** For viewports `1280 800`, `900 800`, and `390 844`, run `$V open /` and `$V browser screenshot "$($V evidence)/home-<layout>.png"`. Each one shows the brand with the dawn dot beside it, and the hero below.

## Gotchas

- `set media` takes `reduced-motion`, not `reduce`. Check with `matchMedia("(prefers-reduced-motion: reduce)").matches`.
- `$V launch` leaves the dev server attached to its stdout. Piping it (`| tail`) hangs the command; redirect to a file instead.
- WebGL drives the scene. Without it the band stays empty and the heading and clock still show. `toDataURL()` on the scene canvas returns a blank image, so prove motion with screenshots.
- The scene changes in bursts. Two crops a few seconds apart can be identical even while it moves, so judge motion on the five-crop series.
- Crop motion screenshots to `main canvas`. A full-page pair always differs because the weather chart (`weather-chart.md`) drifts behind the page. The page has two canvases; `main canvas` is the scene.
- The card fades out over about 400ms while it closes. Wait for `hidden`, rather than reading `checkVisibility()` right after the close.
