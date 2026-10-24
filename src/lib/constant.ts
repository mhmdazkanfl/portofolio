import type { Picture } from "@sveltejs/enhanced-img";
import facebookAvatar from "#lib/assets/avatars/facebook.jpg?w=128&enhanced";
import githubAvatar from "#lib/assets/avatars/github.jpg?w=128&enhanced";
import instagramAvatar from "#lib/assets/avatars/instagram.jpg?w=128&enhanced";
import linkedinAvatar from "#lib/assets/avatars/linkedin.jpg?w=128&enhanced";
import threadsAvatar from "#lib/assets/avatars/threads.jpg?w=128&enhanced";
import linkedinBanner from "#lib/assets/banners/linkedin.jpg?w=640&enhanced";

export const SITE_NAME = "mhmdazkanfl";

export const EMAIL = "mhmdazkanfl@gmail.com";

/** Main navigation, in order. The page transition reads this order to pick its direction. */
export const NAV_ITEMS = [
  { href: "/", label: "About me" },
  { href: "/education", label: "Education" },
  { href: "/experience", label: "Experience" },
  { href: "/project", label: "Project" }
] as const;

export type Platform = "instagram" | "linkedin" | "facebook" | "github" | "threads";

/** GitHub's five contribution levels, from none to the busiest quarter. */
export type HeatLevel = 0 | 1 | 2 | 3 | 4;

export type Contributions = {
  year: number;
  total: number;
  /** The latest weeks of the year, Sunday first, one entry per day. `null` pads the first week so columns stay aligned. */
  days: (HeatLevel | null)[];
};

/** One profile on another site, and what its hover card shows. Optional fields are left off the card when unknown. */
export type ElsewhereProfile = {
  platform: Platform;
  href: string;
  label: string;
  /** Shown 64px wide, so it is served at 128px for sharp screens. */
  avatar: Picture;
  /** A 4:1 cover image. Without one the card shows a plain band. */
  banner?: Picture;
  name: string;
  handle: string;
  bio?: string;
  /** Where the person works or studies, as one line. */
  affiliation?: string;
  location?: string;
  tags?: readonly string[];
  /** A value is text when the platform hides the exact number, as LinkedIn does with "500+". */
  stats?: readonly { value: number | string; label: string }[];
  contributions?: Contributions;
};

/**
 * Profiles on other sites, in display order. The fields between each `snapshot` marker pair are written by
 * `bun run snapshot` (see scripts/snapshot/index.ts); everything else is hand-written.
 */
export const ELSEWHERE_PROFILES: readonly ElsewhereProfile[] = [
  {
    platform: "instagram",
    href: "https://instagram.com/mhmdazkanfl",
    label: "Instagram",
    handle: "@mhmdazkanfl",
    avatar: instagramAvatar,
    // snapshot:instagram:start from 2026-10-23, written by `bun run snapshot`. Don't edit by hand.
    name: "Azkaaaaaaaaà",
    stats: [
      { value: 16, label: "posts" },
      { value: 462, label: "followers" },
      { value: 799, label: "following" }
    ]
    // snapshot:instagram:end
  },
  {
    platform: "linkedin",
    href: "https://www.linkedin.com/in/mhmdazkanfl/",
    label: "LinkedIn",
    handle: "in/mhmdazkanfl",
    avatar: linkedinAvatar,
    banner: linkedinBanner,
    // snapshot:linkedin:start from 2026-10-23, written by `bun run snapshot`. Don't edit by hand.
    name: "Muhammad Azka Naufal",
    bio: "Fullstack Developer | Android Developer | Desktop Developer",
    affiliation: "Freelance · Universitas Lampung",
    location: "Greater Bandar Lampung",
    stats: [
      { value: 425, label: "followers" },
      { value: 405, label: "connections" }
    ]
    // snapshot:linkedin:end
  },
  {
    platform: "facebook",
    href: "https://www.facebook.com/mhmdazkanfl/",
    label: "Facebook",
    handle: "@mhmdazkanfl",
    avatar: facebookAvatar,
    // snapshot:facebook:start from 2026-10-23, written by `bun run snapshot`. Don't edit by hand.
    name: "Muhammad Azka Naufal",
    bio: "I like programming. thats it",
    stats: [{ value: 199, label: "friends" }]
    // snapshot:facebook:end
  },
  {
    platform: "github",
    href: "https://github.com/mhmdazkanfl",
    label: "GitHub",
    handle: "@mhmdazkanfl",
    avatar: githubAvatar,
    // snapshot:github:start from 2026-10-23, written by `bun run snapshot`. Don't edit by hand.
    name: "Muhammad Azka Naufal",
    bio: "Chillin",
    location: "Indonesia",
    stats: [
      { value: 2, label: "followers" },
      { value: 4, label: "following" },
      { value: 4, label: "repositories" }
    ],
    contributions: {
      year: 2026,
      total: 1377,
      days: [
        0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0,
        0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 1, 1, 2, 1, 2, 0, 0, 0, 0, 0, 0,
        2, 0, 0, 0, 2, 1, 0, 1, 0, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 2, 1, 4, 1, 0, 3, 0, 0, 2,
        4, 4, 1, 2, 3, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 3, 0
      ]
    }
    // snapshot:github:end
  },
  {
    platform: "threads",
    href: "https://www.threads.com/@mhmdazkanfl",
    label: "Threads",
    handle: "@mhmdazkanfl",
    avatar: threadsAvatar,
    // snapshot:threads:start from 2026-10-23, written by `bun run snapshot`. Don't edit by hand.
    name: "Azkaaaaaaaaà",
    bio: "I like programming.",
    tags: ["programming", "sofwareengineer"],
    stats: [
      { value: 3, label: "threads" },
      { value: 8, label: "followers" }
    ]
    // snapshot:threads:end
  }
];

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

export const THEME_STORAGE_KEY = "theme";

/** Where I live, for the clock on the About me page. */
export const LOCAL_TIME = { timeZone: "Asia/Jakarta", place: "Bandar Lampung, Indonesia" } as const;
