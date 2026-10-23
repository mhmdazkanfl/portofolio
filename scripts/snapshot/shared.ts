import type { ElsewhereProfile } from "#lib/constant.ts";

/** The card fields a snapshot owns. Links, handles, and image imports stay hand-written in constant.ts. */
export type Fields = Partial<Omit<ElsewhereProfile, "platform" | "href" | "label" | "handle" | "avatar" | "banner">>;

/**
 * What one platform reader found: card fields, plus image URLs to save over the platform's avatar and banner files.
 * Saved pages carry their images inline, so these are usually `data:` URLs.
 */
export type Snapshot = { fields: Fields; avatar?: string; banner?: string };

/** "1,234" → 1234, "1.2K" → 1200, "3M" → 3000000. Keeps "500+" as text, since the true number is hidden. */
export function parseCount(text: string): number | string {
  const clean = text.trim().replace(/,/g, "");
  if (clean.endsWith("+")) return clean;
  const match = clean.match(/^([\d.]+)\s*([KM]?)$/i);
  if (!match) throw new Error(`Not a count: "${text}"`);
  const scale = { "": 1, K: 1_000, M: 1_000_000 }[match[2]!.toUpperCase() as "" | "K" | "M"];
  return Math.round(Number(match[1]) * scale);
}

/** The first match of `pattern`, or an error that names what the page was missing. */
export function must(text: string, pattern: RegExp, what: string): RegExpMatchArray {
  const match = text.match(pattern);
  if (!match) throw new Error(`Couldn't find ${what}. The page layout may have changed.`);
  return match;
}

/** Accepts a Windows path such as C:\Users\me\page.htm when running under WSL. */
export function localPath(path: string) {
  const drive = path.match(/^([A-Za-z]):\\(.*)$/);
  return drive ? `/mnt/${drive[1]!.toLowerCase()}/${drive[2]!.replace(/\\/g, "/")}` : path;
}

/** HTMLRewriter hands over text and attributes as written in the source, so entities like `&amp;` are still encoded. */
function decodeEntities(text: string) {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    if (code[0] !== "#") return named[code.toLowerCase()] ?? entity;
    return String.fromCodePoint(code[1]?.toLowerCase() === "x" ? parseInt(code.slice(2), 16) : Number(code.slice(1)));
  });
}

/** The text inside every element that matches `selector`, whitespace collapsed. */
export async function textOf(html: string, selector: string) {
  const found: string[] = [];
  let open: string[] | null = null;
  await new HTMLRewriter()
    .on(selector, {
      element(element) {
        const parts: string[] = [];
        open = parts;
        element.onEndTag(() => {
          found.push(decodeEntities(parts.join("")).replace(/\s+/g, " ").trim());
          open = null;
        });
      }
    })
    .on("*", {
      text(chunk) {
        open?.push(chunk.text);
      }
    })
    .transform(new Response(html))
    .text();
  return found;
}

/** One attribute from every element that matches `selector`. */
export async function attributeOf(html: string, selector: string, name: string) {
  const found: string[] = [];
  await new HTMLRewriter()
    .on(selector, {
      element(element) {
        const value = element.getAttribute(name);
        if (value) found.push(decodeEntities(value));
      }
    })
    .transform(new Response(html))
    .text();
  return found;
}

/** Text up to the first match of `pattern`, so a selector only sees what comes before it on the page. */
export function before(html: string, pattern: RegExp) {
  const end = html.search(pattern);
  return end === -1 ? html : html.slice(0, end);
}

/** The page's `<title>`, without the "(5) " unread count that sites put in front. */
export async function titleOf(html: string) {
  const [title = ""] = await textOf(html, "title");
  return title.replace(/^\(\d+\+?\)\s*/, "");
}

/** A meta tag's content, such as `meta("og:title")`. */
export async function meta(html: string, property: string) {
  const [content = ""] = await attributeOf(html, `meta[property="${property}"]`, "content");
  return content;
}
