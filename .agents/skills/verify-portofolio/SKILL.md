---
name: verify-portofolio
description: Launch the mhmdazkanfl portfolio site (SvelteKit + Vite) on its own port and drive it in a real headless browser with agent-browser to prove a UI change works, the way a visitor uses it. Use after changing anything under src/, to check navigation, page transitions, the theme switch, the mobile menu, the home page, or the certificate viewer, or when asked to verify, screenshot, or demo the site.
---

# Verify the portfolio site

The site is a four-page SvelteKit app: About me (`/`), Education, Experience, Project. Visitors touch one surface, the web UI, at three layouts: desktop sidebar (`width >= 64rem`), tablet pill row (`48rem` to `64rem`), and phone menu (below `48rem`). There is no backend, database, or login.

Everything goes through `verify.sh` in this folder. It starts a Vite dev server that it owns and drives it through an agent-browser session that it owns. From the repo root:

```bash
V=.claude/skills/verify-portofolio/verify.sh
```

## Launch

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

This is read-only. It checks that the server process is alive, that our process group holds the port, and that `/` renders the site. It also prints the commit the server launched at, whether the tree has changes, the evidence folder, and the browser session name. Run it first whenever a command fails or a page looks wrong. Any `FAIL` line means `$V stop` then `$V launch`.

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

The DOM holds two copies of the nav and the theme switch (top bar and sidebar), and the layout's CSS hides one. `snapshot -i` and `find role` see only the visible copy. A raw `document.querySelectorAll` sees both.

The feature map in `features/` holds the recipe for each feature. Read `features/README.md` first.

## Evidence

Save everything under the folder that `$V evidence` prints, `.verify/evidence/<run-id>/`. It is gitignored and survives `stop`. Name files `<feature-id>-<step>.<ext>`.

- **Screenshot:** `$V browser screenshot "$($V evidence)/theme-dark.png"`. Take one at each state change, not only the last.
- **Accessibility tree:** `$V browser snapshot -i > "$($V evidence)/nav-education.aria.txt"`.
- **State read-back:** `$V browser eval '<js>' | tee "$($V evidence)/<id>.txt"` for things the eye can't check, like `localStorage`, `data-theme`, `aria-current`, or recorded animations.

Proof standards:

- Act as a visitor does: click, press keys, resize. Never call component code or set `data-theme` yourself to fake a state.
- Capture the action and the state that results, then read the state back a second way. A theme change is proved by the button's new name, then `data-theme` on `<html>`, then `localStorage.theme`, then a reload that keeps it.
- A route change on desktop proves nothing for tablet or phone. Each layout has its own nav entry point. Verify each one the change touched.
- The site makes no network writes, so a side effect means browser state (`localStorage`, URL, history).

## Cleanup

```bash
$V stop
```

This closes the agent-browser session, kills the server's process group (only what `launch` started), and deletes `.verify/run/<port>/`. It keeps `.verify/evidence/`. Run it after every run, including failed ones. If `launch` fails it cleans up after itself and prints the server log.

## Helpers

`verify.sh` subcommands: `launch`, `doctor`, `url` (prints the base URL), `evidence` (prints the evidence folder), `open [path]`, `browser <agent-browser args...>`, `stop`. Set `VERIFY_PORT` for a non-default instance. Server output goes to `.verify/run/<port>/server.log`. Read it when a page errors, along with `$V browser errors` and `$V browser console`.
