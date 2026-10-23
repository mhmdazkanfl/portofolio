import { attributeOf, before, meta, must, parseCount, textOf, type Snapshot } from "./shared.ts";

const HANDLE = "mhmdazkanfl";

/** "Azkaaaaaaaaà (@mhmdazkanfl) • Threads, Say more" → "Azkaaaaaaaaà". */
const nameFrom = (title: string) => must(title, /^(.*?) \(@/, "the display name in the page's preview title")[1]!;

const decode = (jsonString: string) => JSON.parse(`"${jsonString}"`) as string;

/** The profile photo, which both apps label with the handle. Other people's photos on the page get other labels. */
async function avatarOf(html: string) {
  const [avatar] = await attributeOf(html, `img[alt="${HANDLE}'s profile picture"]`, "src");
  return avatar;
}

/**
 * Reads a profile page saved while signed in. The counts come from the profile header, which is current. The page's
 * preview text has them too, but it can lag behind.
 */
export async function instagram(html: string): Promise<Snapshot> {
  const [header = ""] = await textOf(html, "header");
  const [, posts, followers, following] = must(
    header,
    /([\d.,]+[KM]?)\s*posts\s*([\d.,]+[KM]?)\s*followers\s*([\d.,]+[KM]?)\s*following/i,
    "the post, follower, and following counts in the profile header"
  );
  const bio = html.match(/"biography":"((?:[^"\\]|\\.)*)"/)?.[1];
  return {
    avatar: await avatarOf(html),
    fields: {
      name: nameFrom(await meta(html, "og:title")),
      bio: bio ? decode(bio) : undefined,
      stats: [
        { value: parseCount(posts!), label: "posts" },
        { value: parseCount(followers!), label: "followers" },
        { value: parseCount(following!), label: "following" }
      ]
    }
  };
}

/**
 * Reads a profile page saved while signed in: counts and bio from its preview text, topic tags from the profile
 * header. Posts can carry tags too, so only tags that come before the follower count belong to the profile.
 */
export async function threads(html: string): Promise<Snapshot> {
  const [, followers, posts, rest] = must(
    await meta(html, "og:description"),
    /^([\d.,]+[KM]?) Followers • ([\d.,]+[KM]?) Threads • (.*)$/i,
    "the counts in the page's preview text"
  );
  const tags = [...new Set(await textOf(before(html, />\s*followers\s*</i), 'a[href*="serp_type=tags"]'))];
  return {
    avatar: await avatarOf(html),
    fields: {
      name: nameFrom(await meta(html, "og:title")),
      bio: rest!.replace(/\s*See the latest conversations with @\S+$/, "") || undefined,
      tags: tags.length > 0 ? tags : undefined,
      stats: [
        { value: parseCount(posts!), label: "threads" },
        { value: parseCount(followers!), label: "followers" }
      ]
    }
  };
}
