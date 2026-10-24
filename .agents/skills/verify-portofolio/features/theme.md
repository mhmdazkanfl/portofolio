# Theme switch

Visitors switch the whole site between light and dark with a sun-and-moon switch. The choice is saved and comes back on the next visit. On a first visit, with nothing saved, the site follows the device's colour setting and saves it.

## Sub-features

- `theme-toggle` switches light to dark and back from the switch.
- `theme-label` renames the switch to its current theme and the one it switches to.
- `theme-persist` keeps the chosen theme after a reload.
- `theme-first-visit` follows the device setting when nothing is saved.

## How to get to it (user POV)

- Desktop: the switch at the bottom of the sidebar, labelled `Light` or `Dark`.
- Tablet: the switch with no label at the right end of the top bar.
- Phone: open the menu. The switch is under the links, and exists in the page only while the menu is open.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`. `localStorage` is cleared and media is `light`, so the page starts light.

- **Start light.** Run `$V browser snapshot -i | grep Theme`. It shows `button "Theme: Light. Switch to dark."`.
- **Switch to dark.** Run `$V browser find role button click --name "Theme:"` then `$V browser wait --fn '!document.documentElement.hasAttribute("data-theme-shift")'`. The button reads `Theme: Dark. Switch to light.`
- **Read back.** Run `$V browser eval 'document.documentElement.dataset.theme + " / " + localStorage.getItem("theme")'`. It prints `"dark / dark"`.
- **Persist.** Run `$V browser reload` and `$V browser wait --load networkidle`, then read back again. It still prints `"dark / dark"`, and the button still reads `Theme: Dark…`.
- **Switch back.** Click again and wait as before. It reads `"light / light"`.
- **First visit.** Run `$V browser storage local clear` and `$V browser set media dark`, then `$V browser reload` and wait for network idle. The read-back prints `"dark / dark"`, so the device setting was followed and saved.
- **Proof.** Take `$V browser screenshot "$($V evidence)/theme-<state>.png"` at light, dark, after reload, and first visit, and `tee` each read-back into `$($V evidence)/theme-<state>.txt`.

## Gotchas

- The colours ease through the change for about 1.6 seconds while `data-theme-shift` sits on `<html>`. Wait for it to go before you screenshot, or the picture is caught mid-blend.
- The saved theme stays in the session's `localStorage` across steps and viewport changes. Clear it at the start of any recipe that expects light.
- Once a theme is saved, `set media` has no effect. Only `theme-first-visit` uses media, and only after a clear.
- The tablet switch has no visible text. Find it by its accessible name, `Theme:`.
