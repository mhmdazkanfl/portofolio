import { attributeOf, must, parseCount, textOf, titleOf, type Snapshot } from "./shared.ts";

/** LinkedIn labels the current position in the viewer's language. The card is in English. */
const ENGLISH: Record<string, string> = { "Pekerja Lepas": "Freelance" };

/** LinkedIn's generated class names change between releases, but each profile section keeps a `componentkey` named after it. */
const TOP_CARD = '[componentkey$="Topcard"]';
const ACTIVITY = '[componentkey$="Activity"]';

/**
 * Reads a profile page saved while signed in. In the top card, the headline, workplace and school, and location are
 * the three lines just before the lone "·" that leads to the contact info link.
 */
export async function linkedin(html: string): Promise<Snapshot> {
  const name = must(await titleOf(html), /^(.*?) \| LinkedIn$/, "the profile name in the page title")[1]!;
  const lines = await textOf(html, `${TOP_CARD} p`);
  const dot = lines.indexOf("·");
  const [headline, affiliation, location] = dot >= 3 ? lines.slice(dot - 3, dot) : [];
  if (!headline || !affiliation?.includes(" · ")) {
    throw new Error(
      "Couldn't find the headline, workplace, and location in the top card. The page layout may have changed."
    );
  }
  const connections = must(lines.join("\n"), /^([\d.,]+\+?) connections$/m, "the connection count")[1]!;
  const followers = must(
    (await textOf(html, `${ACTIVITY} p`)).join("\n"),
    /^([\d.,]+[KM]?) followers$/m,
    "the follower count"
  )[1]!;
  const [banner, avatar] = await attributeOf(html, `${TOP_CARD} img`, "src");

  return {
    avatar,
    banner,
    fields: {
      name,
      bio: headline,
      affiliation: affiliation
        .split(" · ")
        .map((part) => ENGLISH[part] ?? part)
        .join(" · "),
      location,
      stats: [
        { value: parseCount(followers), label: "followers" },
        { value: parseCount(connections), label: "connections" }
      ]
    }
  };
}
