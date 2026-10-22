/** Main navigation, in order. The page transition reads this order to pick its direction. */
export const NAV_ITEMS = [
  { href: "/", label: "About me" },
  { href: "/education", label: "Education" },
  { href: "/experience", label: "Experience" },
  { href: "/project", label: "Project" }
] as const;

export const LOADING_LINES = [
  "A quiet kind of free.",
  "Sunlight takes about eight minutes to reach you.",
  "Slow wind, wide sky.",
  "The sky is blue because air scatters blue light more than red.",
  "Room to breathe.",
  "A small cumulus cloud can weigh as much as a hundred elephants, and still it floats.",
  "Calm is the open door.",
  "Wind is air on its way from high pressure to low.",
  "Sunsets glow red because the light crosses more air to reach you."
] as const;

/** Tablet (Tailwind `md` up to `lg`), where the nav is a row of pills, so pages move sideways. */
export const PILLS_QUERY = "(width >= 48rem) and (width < 64rem)";

export const THEME_STORAGE_KEY = "theme";

export const THEME_SHIFT_MS = 1800;
