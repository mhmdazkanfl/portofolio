import { attributeOf, must, parseCount, type Snapshot } from "./shared.ts";

const decode = (jsonString: string) => JSON.parse(`"${jsonString}"`) as string;

/**
 * Reads a profile page saved while signed in. Facebook's class names are generated, so this reads the profile data the
 * page embeds as JSON instead. The photo is the 168px one in the profile header, kept inline by the saved page.
 */
export async function facebook(html: string): Promise<Snapshot> {
  const name = must(
    html,
    /"profile_header_renderer":\{[^{]*"user":\{[^{]*?"name":"((?:[^"\\]|\\.)*)"/,
    "the profile name"
  )[1]!;
  const bio = html.match(/"profile_status_text":\{[^{}]*?"text":"((?:[^"\\]|\\.)*)"/)?.[1];
  const friends = must(html, /"text":"([\d.,]+[KM]?) friends"/, "the friend count")[1]!;
  const [avatar] = await attributeOf(html, 'image[style*="168px"]', "xlink:href");
  if (!avatar) throw new Error("Couldn't find the profile photo. The page layout may have changed.");

  return {
    avatar,
    fields: {
      name: decode(name),
      bio: bio ? decode(bio) : undefined,
      stats: [{ value: parseCount(friends), label: "friends" }]
    }
  };
}
