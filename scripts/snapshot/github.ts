import { $ } from "bun";
import type { HeatLevel } from "#lib/constant.ts";
import type { Snapshot } from "./shared.ts";

const LOGIN = "mhmdazkanfl";
const WEEKS_SHOWN = 20;

const LEVELS: Record<string, HeatLevel> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4
};

const CALENDAR_QUERY = `query ($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { contributionLevel } }
      }
    }
  }
}`;

type User = {
  name: string | null;
  bio: string | null;
  location: string | null;
  avatar_url: string;
  followers: number;
  following: number;
  public_repos: number;
};
type Calendar = {
  data: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: { contributionDays: { contributionLevel: string }[] }[];
        };
      };
    };
  };
};

/** Reads the profile through the REST API and this year's contribution calendar through GraphQL, both via `gh`. */
export async function github(): Promise<Snapshot> {
  const now = new Date();
  const year = now.getUTCFullYear();
  const user: User = await $`gh api users/${LOGIN}`.json();
  const calendar: Calendar =
    await $`gh api graphql -f query=${CALENDAR_QUERY} -f login=${LOGIN} -f from=${`${year}-01-01T00:00:00Z`} -f to=${now.toISOString()}`.json();

  const { totalContributions, weeks } = calendar.data.user.contributionsCollection.contributionCalendar;
  const shown = weeks
    .slice(-WEEKS_SHOWN)
    .map((week) => week.contributionDays.map((day) => LEVELS[day.contributionLevel] ?? 0));
  const padding = Array<null>(7 - (shown[0]?.length ?? 7)).fill(null);

  return {
    avatar: `${user.avatar_url}&s=256`,
    fields: {
      name: user.name ?? LOGIN,
      bio: user.bio ?? undefined,
      location: user.location ?? undefined,
      stats: [
        { value: user.followers, label: "followers" },
        { value: user.following, label: "following" },
        { value: user.public_repos, label: "repositories" }
      ],
      contributions: { year, total: totalContributions, days: [...padding, ...shown.flat()] }
    }
  };
}
