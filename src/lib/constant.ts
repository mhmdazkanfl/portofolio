import facebookAvatar from "#lib/assets/avatars/facebook.jpg";
import githubAvatar from "#lib/assets/avatars/github.jpg";
import instagramAvatar from "#lib/assets/avatars/instagram.jpg";
import linkedinAvatar from "#lib/assets/avatars/linkedin.jpg";
import threadsAvatar from "#lib/assets/avatars/threads.jpg";
import linkedinBanner from "#lib/assets/banners/linkedin.jpg";

export const SITE_NAME = "mhmdazkanfl";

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
  avatar: string;
  /** A 4:1 cover image. Without one the card shows a plain band. */
  banner?: string;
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
 * Profiles on other sites, in display order. Each is a snapshot of that profile from 23 October 2026: GitHub through
 * its API, the rest from pages saved while signed in.
 */
export const ELSEWHERE_PROFILES: readonly ElsewhereProfile[] = [
  {
    platform: "instagram",
    href: "https://instagram.com/mhmdazkanfl",
    label: "Instagram",
    handle: "@mhmdazkanfl",
    avatar: instagramAvatar,
    name: "Azkaaaaaaaaà",
    stats: [
      { value: 16, label: "posts" },
      { value: 462, label: "followers" },
      { value: 799, label: "following" }
    ]
  },
  {
    platform: "linkedin",
    href: "https://www.linkedin.com/in/mhmdazkanfl/",
    label: "LinkedIn",
    handle: "in/mhmdazkanfl",
    avatar: linkedinAvatar,
    banner: linkedinBanner,
    name: "Muhammad Azka Naufal",
    bio: "Fullstack Developer | Android Developer | Desktop Developer",
    affiliation: "Freelance · Universitas Lampung",
    location: "Greater Bandar Lampung",
    stats: [
      { value: 425, label: "followers" },
      { value: 405, label: "connections" }
    ]
  },
  {
    platform: "facebook",
    href: "https://www.facebook.com/mhmdazkanfl/",
    label: "Facebook",
    handle: "@mhmdazkanfl",
    avatar: facebookAvatar,
    name: "Muhammad Azka Naufal",
    bio: "I like programming. thats it",
    stats: [{ value: 199, label: "friends" }]
  },
  {
    platform: "github",
    href: "https://github.com/mhmdazkanfl",
    label: "GitHub",
    handle: "@mhmdazkanfl",
    avatar: githubAvatar,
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
  },
  {
    platform: "threads",
    href: "https://www.threads.com/@mhmdazkanfl",
    label: "Threads",
    handle: "@mhmdazkanfl",
    avatar: threadsAvatar,
    name: "Azkaaaaaaaaà",
    bio: "I like programming.",
    tags: ["programming", "sofwareengineer"],
    stats: [
      { value: 3, label: "threads" },
      { value: 8, label: "followers" }
    ]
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
