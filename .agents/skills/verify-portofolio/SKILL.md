---
name: verify-portofolio
description: Launch the mhmdazkanfl portfolio site (SvelteKit + Vite) on its own port and drive it in a real headless browser with agent-browser to prove a UI change works, the way a visitor uses it. Use after changing anything under src/, to check navigation, page transitions, the theme switch, the mobile menu, the home page, certificates, experience disclosures, or project filters, or when asked to verify, screenshot, or demo the site.
---

# Verify the portfolio site

The site is a four-page SvelteKit app: About me (`/`), Education, Experience, Project. Visitors touch one surface, the web UI, at three layouts: desktop sidebar (`width >= 64rem`), tablet pill row (`48rem` to `64rem`), and phone menu (below `48rem`). There is no backend, database, or login.

Everything goes through `verify.sh` in this folder. It starts a Vite dev server that it owns and drives it through an agent-browser session that it owns. From the repo root:

```bash
V=.agents/skills/verify-portofolio/verify.sh
```

## Launch

OpenCode discovers this project-local skill from `.agents/skills/`; load it with `skill` using `id: "verify-portofolio"` or mention `@verify-portofolio`. Run the commands below with OpenCode's `shell` tool. The browser harness is the local `agent-browser` CLI, not a Claude-specific browser tool or MCP server.

```bash
$V launch
```

This runs `bun install` if `node_modules` is missing, then `bun run dev` on `127.0.0.1:4317` with `--strictPort`. It returns once the home page HTML contains `mhmdazkanfl`, and prints the URL, the browser session name, and the evidence folder. Startup takes a few seconds and needs no seed data.

- The user often runs their own dev server on `5173`. Never drive it. `launch` refuses a port it did not take.
- To run a second instance alongside, give it another port: `VERIFY_PORT=4318 $V launch`. Pass the same `VERIFY_PORT` to every later command for that instance.
- Vite serves the working tree live, so uncommitted edits are what you verify. No rebuild is needed after an edit.

## Doctor

```bash
$V doctor
```

This is read-only. It checks that the server process is alive, that our process group holds the port, and that `/` renders the site. Once the browser session is open, it also checks that the session's tab is on our URL and that no page error is waiting unreported. It prints the commit the server launched at, whether the tree has changes, and the evidence folder. Run it before the first drive, on each fresh init-script session, and whenever a command fails or a page looks wrong. If the process is healthy but the UI is stuck, return to a known page with `$V open /` before continuing.

- A server `FAIL` means `$V stop` then `$V launch`.
- A tab `FAIL` means the session wandered off, for example to a new tab or `about:blank`. Run `$V open /`.
- An unreported page error `FAIL` means run `$V check` and read the errors before trusting anything driven since the last check.

## Drive

`$V open <path>` opens a page and waits for network idle. On the dev server that means hydrated, so clicks run client-side. `$V browser <args>` is `agent-browser` on this instance's session. Read `agent-browser skills get core` once if the CLI is new to you.

Start every recipe from this baseline:

```bash
$V browser set viewport 1280 800     # desktop. Tablet: 900 800. Phone: 390 844.
$V browser set media light
$V open /
$V browser storage local clear       # forget a saved theme from earlier steps
$V open /
```

Stable handles. Prefer these to refs or CSS:

| Element | Handle |
| --- | --- |
| Brand link (home) | `find role link --name "mhmdazkanfl"` |
| Main nav | `navigation "Main"`, links `About me`, `Education`, `Experience`, `Project` |
| Active nav link | `aria-current="page"` on the link |
| Theme switch | `find role button --name "Theme:"`, named `Theme: Light. Switch to dark.` or the reverse |
| Phone menu button | `find role button --name "Open menu"` / `"Close menu"`, with `aria-expanded` |
| Phone menu panel | `#mobile-menu`, only in the DOM while open |
| Page heading | the single `h1` |
| Loading line | `role="status"` named `Loading <page>` |
| Profile card | the element named by the link's `aria-describedby`; its parent carries `hidden` while shut |
| Certificate viewer | `dialog[aria-label=Certificate]`, opened by links named `View certificate: …`, closed by `find role button --name "Close"` |

Wait on state, never a fixed sleep. `$V browser wait --fn '<js>'` takes any JS condition, for example `location.pathname === "/education"`. After a nav click, also wait for `document.getAnimations().length === 0` before the next click, because a click made while the page glides in can be lost. The certificate viewer is the exception: its animations stay listed while it is open, so `education.md` waits for them to finish instead.

The DOM holds hidden sidebar and top-bar controls as well as the visible layout's controls. Opening the phone menu adds a third nav and theme switch; when it is closed, phone visitors have no visible nav or theme switch. `snapshot -i` and `find role` see only visible controls. A raw `document.querySelectorAll` also sees hidden copies.

The feature map in `features/` holds the recipe for each feature. Read `features/README.md` first.

### Beyond agent-browser

`verify.sh` adds what agent-browser can't do on its own here:

- **`$V check`** prints page errors, console errors, and console warnings since the last check, then fails if there were any. agent-browser keeps page errors for the whole session, and `errors --clear` does not empty them, so `check` remembers how many it has reported. Its plain `errors` output also prints a bare `✗` with no text. Use `check`, or `errors --json`, never plain `errors`.
- **`$V throttle <ms>`** adds `<ms>` of latency to every request from the site's tab and turns the cache off, through raw CDP. It holds until `$V throttle off` or `$V stop`. Use it to reach slow-load states.
- **`$V tap <x> <y>`** sends one real touch tap (pointer type `touch`) at a viewport point through CDP. agent-browser's own `tap` works only on iOS, and its `click` is always a mouse.
- **`VERIFY_INIT=<file.js> $V ...`** drives a separate session, `verify-portofolio-<port>-<file name>`, that runs the init script before every page loads. Use it to fake what a visitor can't change, such as the clock. Pass the same `VERIFY_INIT` to every command for that session. `$V stop` closes it with the rest.

agent-browser built-ins worth reaching for, all local and offline:

- `$V browser a11y` runs an axe-core audit on the current page. The canvases behind the text leave `color-contrast` as `incomplete`, which is expected; a `violations` entry is not.
- `$V browser diff screenshot --baseline <png>` reports the share of pixels that changed. It exits 0 either way, so read its output.
- `$V browser profiler start` then `profiler stop <file>.json` records a CPU profile, and `trace start` and `trace stop <file>.json` a full DevTools trace. Use them when a change touches the sky scene or the weather chart.
- `$V browser vitals` prints LCP, CLS, TTFB, and FCP for the current page.

## Evidence

Save everything under the folder that `$V evidence` prints, `.verify/evidence/<run-id>/`. It is gitignored and survives `stop`. Name files `<feature-id>-<step>.<ext>`.

- **UI proof in one step:** `$V proof <feature-id>-<layout>` saves `<name>.png`, `<name>.aria.txt` (`snapshot -i`), and `<name>.check.txt` (`$V check`). It fails, and prints the errors, if the page logged any since the last check.

- **Screenshot:** `$V browser screenshot "$($V evidence)/theme-dark.png"`. Take one at each state change, not only the last.
- **Accessibility tree:** `$V browser snapshot -i > "$($V evidence)/nav-education.aria.txt"`.
- **State read-back:** `$V browser eval '<js>' | tee "$($V evidence)/<id>.txt"` for things the eye can't check, like `localStorage`, `data-theme`, `aria-current`, or recorded animations.

Proof standards:

- Act as a visitor does: click, press keys, resize. Never call component code or set `data-theme` yourself to fake a state.
- Capture the action and the state that results, then read the state back a second way. A theme change is proved by the button's new name, then `data-theme` on `<html>`, then `localStorage.theme`, then a reload that keeps it.
- A route change on desktop proves nothing for tablet or phone. Each layout has its own nav entry point. Verify each one the change touched.
- The site makes no network writes, so a side effect means browser state (`localStorage`, URL, history).
- A step is not proved while `$V check` reports errors. End each recipe with `$V check` or a `$V proof`.
- Screenshots of the sky scene's WebGL canvas can freeze in headless Chrome while the scene keeps drawing. Prove canvas motion from pixels read inside the page, as `home.md` does, never from canvas crops alone.

## Cleanup

```bash
$V stop
```

This closes every agent-browser session for the port (init-script ones too), stops any `throttle`, kills the server's process group (only what `launch` started), and deletes `.verify/run/<port>/`. It keeps `.verify/evidence/`. Run it after every run, including failed ones. If `launch` fails it cleans up after itself and prints the server log.

## Helpers

`verify.sh` subcommands: `launch`, `doctor`, `url` (prints the base URL), `evidence` (prints the evidence folder), `open [path]`, `check`, `proof <name>`, `throttle <ms>|off`, `tap <x> <y>`, `browser <agent-browser args...>`, `stop`. Set `VERIFY_PORT` for a non-default instance and `VERIFY_INIT` for an init-script session. `throttle` and `tap` run `cdp.ts` in this folder with `bun`; it needs the session's tab to be on our URL. `check` needs `jq`. Server output goes to `.verify/run/<port>/server.log`. Read it when a page errors, along with `$V browser errors` and `$V browser console`.
