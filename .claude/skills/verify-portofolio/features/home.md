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

Set these once in your shell. `CARD` is the GitHub card's wrapper, which carries `hidden` while the card is shut. `SKY` waits for the scene's next draw, reads its pixels inside the page, and prints a hash of them. It prints `no draw` if nothing draws within 1.5 s.

```bash
CARD='document.getElementById(document.querySelector("a[href*=\"github.com\"]").getAttribute("aria-describedby")).parentElement'
SKY='(async () => { const c = document.querySelector("main canvas"), gl = c.getContext("webgl"), p = WebGLRenderingContext.prototype, o = p.drawArrays; const px = await new Promise((r) => { const t = setTimeout(() => { p.drawArrays = o; r(null); }, 1500); p.drawArrays = function (...a) { const out = o.apply(this, a); if (this === gl) { clearTimeout(t); p.drawArrays = o; const b = new Uint8Array(c.width * c.height * 4); gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, b); r(b); } return out; }; }); if (!px) return "no draw"; let h = 0; for (let i = 0; i < px.length; i += 7) h = (h * 31 + px[i]) | 0; return String(h); })()'
```

- **Clock.** Run `$V browser eval 'document.querySelector("section[aria-labelledby=sky-clock-place]").innerText'`. Compare the time with `new Date().toLocaleString("en-GB", { timeZone: "Asia/Jakarta" })`.
- **Hero bleed.** Run `$V browser eval 'JSON.stringify([document.querySelector("main canvas").getBoundingClientRect(), document.querySelector("main").getBoundingClientRect()])'`. The canvas's left, width, and top match `main`'s, and `document.documentElement.scrollWidth` equals `clientWidth`.
- **Time of day.** The visitor can't change the clock, so fake it with an init script in its own session. Write a file such as `clock-noon.js` that replaces `Date` with a subclass whose `now()` and no-argument constructor return a chosen instant, and passes any other arguments through: `2026-10-23T05:00:00Z` for noon, `2026-10-23T16:30:00Z` for 23:30 in WIB. Leave `performance.now` alone, because the scene's motion runs on it. Then run `VERIFY_INIT=clock-noon.js $V open /` and read the clock with `VERIFY_INIT=clock-noon.js $V browser eval` as in Clock. It reads `12:00` or `23:30`. Wait 1.5 s and screenshot `main canvas` in that session. Noon shows a blue sky; 23:30 shows stars and the lit lighthouse. `$V stop` closes these sessions.
- **Motion.** Run `$V browser eval "$SKY"` three times, 1 s apart (`$V browser wait 1000`). The three hashes differ. With `$V browser set media light reduced-motion` and `$V open /`, wait 1 s, and every read prints `no draw`: the scene painted its still frame once and stopped. `tee` the reads into `$($V evidence)/home-scene-motion.txt`.
- **Email link.** Run `$V browser eval 'document.querySelector("a[href^=mailto]").href'`. It prints `mailto:mhmdazkanfl@gmail.com`.
- **Card on hover.** Run `$V browser hover 'a[href*="github.com"]'` and `$V browser wait --fn "!$CARD.hidden"`. `$V browser eval "$CARD.innerText"` shows the name, handle, stats, and `contributions in`. Screenshot it.
- **Card closes.** Run `$V browser press Escape` and `$V browser wait --fn "$CARD.hidden"`.
- **Card on focus.** Move the mouse away (`$V browser mouse move 5 790`) and `$V open /`. Run `$V browser focus 'a[href*="github.com"]'`; `$CARD.hidden` is `false` at once. Press `Tab`, and it is `true` again.
- **No card on touch.** Run `$V browser set viewport 390 844` and `$V open /`. Block the new tab and log pointer types: `$V browser eval 'window.__ptr = []; addEventListener("pointerdown", (e) => __ptr.push(e.pointerType), true); addEventListener("click", (e) => { __ptr.push("click"); e.preventDefault(); }, true); 1'`. Run `$V browser scrollintoview 'a[href*="github.com"]'`, read the link's centre from `getBoundingClientRect()`, then `$V tap <x> <y>` and `$V browser wait 800`. `$V browser eval "JSON.stringify({ events: __ptr, hidden: $CARD.hidden })"` should show `["touch","click"]` and `hidden: true`. Save it as `home-card-touch.txt`.
- **Brand at each layout.** For viewports `1280 800`, `900 800`, and `390 844`, run `$V open /` and `$V browser screenshot "$($V evidence)/home-<layout>.png"`. Each one shows the brand with the dawn dot beside it, and the hero below.

## Gotchas

- `set media` takes `reduced-motion`, not `reduce`. Check with `matchMedia("(prefers-reduced-motion: reduce)").matches`.
- `$V launch` leaves the dev server attached to its stdout. Piping it (`| tail`) hangs the command; redirect to a file instead.
- WebGL drives the scene. Without it the band stays empty and the heading and clock still show. `toDataURL()` on the scene canvas returns a blank image, and `screenshot 'main canvas'` crops can freeze for minutes in headless Chrome while the scene keeps drawing. Prove motion with `SKY`, which reads the pixels right after a draw. Use crops only to show what a frame looks like.
- Crop motion screenshots to `main canvas`. A full-page pair always differs because the weather chart (`weather-chart.md`) drifts behind the page. The page has two canvases; `main canvas` is the scene.
- The card fades out over about 400ms while it closes. Wait for `hidden`, rather than reading `checkVisibility()` right after the close.
