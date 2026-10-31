# Project

The Project page shows project cards with thumbnails, descriptions, category, platform, technologies, and an external project link. Visitors can search and filter by Personal or Work. An empty result offers Reset filters.

## Sub-features

- `project-cards` shows matching projects and links that open in a new tab.
- `project-search` matches name, description, category, and technologies without case sensitivity or surrounding whitespace.
- `project-category` selects one category; clicking the selected category again removes it.
- `project-status` announces the result count and selected category.
- `project-empty` shows No projects found. and a reset button that clears search/category and focuses search.

## How to get to it (user POV)

- Click Project in the main nav, or open `/project`.
- Type in Search projects, toggle Personal or Work, or use Reset filters when no results match.

## Driving it with verify.sh

Preconditions:

- Baseline from `README.md`, then `$V open /project`.

- **Card.** Run `$V browser snapshot -i`. Current data shows the Work project Asesmen talenta mahasiswa. Read its external destination with `$V browser eval '[...document.querySelectorAll("main article a")].map(a => ({ href: a.href, target: a.target, rel: a.rel }))'`. Inspect the destination without opening the external site. Run `$V proof project-cards-desktop`.
- **Search.** Run `$V browser find role searchbox fill --name "Search projects" "  TALENTA  "`. The card remains. Search `no-such-project` instead; No projects found. and Reset filters appear. Run `$V proof project-empty-desktop`.
- **Reset.** Run `$V browser find role button click --name "Reset filters"`. The card returns. Run `$V browser eval 'JSON.stringify({ value: document.querySelector("input[type=search]").value, focused: document.activeElement === document.querySelector("input[type=search]") })'`; expect an empty value and `focused: true`.
- **Categories.** Click Personal with `$V browser find role button click --name "Personal"`. Current data has no Personal projects, so the empty state is expected. Click Work; the card returns. Click Work again; its `aria-pressed` becomes false and the unfiltered card remains. Run `$V browser eval 'document.querySelector("[role=status]").textContent'` to read the result announcement, then `$V proof project-filters-desktop`.
- **Phone.** Set viewport `390 844`, open `/project`, and repeat Search and Reset. Run `$V proof project-reset-phone`.

## Gotchas

- Search and category filters combine. Clear both through Reset filters when recovering from an empty result.
- Project inventory can grow; an empty Personal category is a current data condition, not a permanent requirement.
- External links are not local navigation. Keep this harness's tab on its own URL.
