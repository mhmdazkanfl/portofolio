import assert from "node:assert/strict";
import { PUBLIC_PAGES } from "../src/lib/seo.ts";

const [baseArgument, originArgument] = process.argv.slice(2);
assert(
  baseArgument && originArgument,
  "Usage: bun run verify:seo <local base URL> <expected HTTPS origin | --unconfigured>"
);
const base = new URL(baseArgument);
assert(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname), "Use a local served base URL");
const origin = originArgument === "--unconfigured" ? null : new URL(originArgument);
if (origin) {
  assert.equal(origin.protocol, "https:");
  assert.equal(origin.href, `${origin.origin}/`, "Expected an HTTPS origin only");
}

const routes = await Array.fromAsync(new Bun.Glob("**/+page.svelte").scan("src/routes"));
assert.deepEqual(
  routes.map((path) => `/${path.replace(/\/?\+page\.svelte$/, "")}`).sort(),
  PUBLIC_PAGES.map(({ href }) => href).sort(),
  "Every public route must have registry metadata"
);

async function readHead(path: string, status = 200) {
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, status, `${path} status`);
  assert.match(response.headers.get("content-type") ?? "", /text\/html/);
  const tags = new Map<string, string[]>();
  const add = (key: string, value: string) => tags.set(key, [...(tags.get(key) ?? []), value]);
  let title = "";
  await new HTMLRewriter()
    .on("head title", {
      element() {
        title = "";
      },
      text(chunk) {
        title += chunk.text;
        if (chunk.lastInTextNode) add("title", title);
      }
    })
    .on("head meta", {
      element(element) {
        const key = element.getAttribute("name") ?? element.getAttribute("property");
        if (key) add(key, element.getAttribute("content") ?? "");
      }
    })
    .on('head link[rel="canonical"]', {
      element(element) {
        add("canonical", element.getAttribute("href") ?? "");
      }
    })
    .transform(response)
    .text();
  function one(key: string, expected?: string) {
    const values = tags.get(key) ?? [];
    assert.equal(values.length, 1, `${path} has exactly one ${key}`);
    const value = values[0]!;
    assert(value.trim(), `${path} has nonempty ${key}`);
    if (expected !== undefined) assert.equal(value, expected, `${path} ${key}`);
    return value;
  }
  function noPublicTags() {
    assert(!tags.has("canonical"), `${path} has no canonical`);
    assert(
      ![...tags.keys()].some((key) => key.startsWith("og:") || key.startsWith("twitter:")),
      `${path} has no social metadata`
    );
  }
  assert(!tags.has("keywords"), "No keyword metadata");
  return { tags, one, noPublicTags };
}

const titles = new Set<string>();
const descriptions = new Set<string>();
for (const entry of PUBLIC_PAGES) {
  for (const query of ["", "?utm_source=seo-check&tracking=1"]) {
    const head = await readHead(`${entry.href}${query}`);
    const title = head.one("title", entry.title);
    const description = head.one("description", entry.description);
    head.one("robots", origin ? "index, follow" : "noindex, nofollow");
    if (!query) {
      assert(!titles.has(title), "Unique page title");
      assert(!descriptions.has(description), "Unique page description");
      titles.add(title);
      descriptions.add(description);
    }
    if (!origin) {
      head.noPublicTags();
      continue;
    }
    const canonical = `${origin.origin}${entry.href}`;
    const image = `${origin.origin}/android-chrome-512x512.png`;
    const expected = {
      canonical,
      "og:type": "website",
      "og:site_name": "mhmdazkanfl",
      "og:title": title,
      "og:description": description,
      "og:url": canonical,
      "og:image": image,
      "og:image:type": "image/png",
      "og:image:width": "512",
      "og:image:height": "512",
      "og:image:alt": "mhmdazkanfl site icon",
      "twitter:card": "summary",
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": image,
      "twitter:image:alt": "mhmdazkanfl site icon"
    };
    for (const [key, value] of Object.entries(expected)) head.one(key, value);
    for (const key of ["canonical", "og:url", "og:image", "twitter:image"]) {
      const url = new URL(head.one(key));
      assert.equal(url.origin, origin.origin);
      assert.equal(url.search, "");
      assert.equal(url.hash, "");
    }
  }
}

for (const path of ["/__seo_missing_page", "/project/__seo_missing_page?utm_source=seo-check"]) {
  const head = await readHead(path, 404);
  const title = head.one("title");
  const description = head.one("description");
  assert(!titles.has(title), "Error title does not advertise a public page");
  assert(!descriptions.has(description), "Error description does not advertise a public page");
  head.one("robots", "noindex, nofollow");
  head.noPublicTags();
}

const png = await fetch(new URL("/android-chrome-512x512.png", base));
assert.equal(png.status, 200);
assert.match(png.headers.get("content-type") ?? "", /image\/png/);
const bytes = new Uint8Array(await png.arrayBuffer());
assert.deepEqual([...bytes.slice(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], "PNG signature");
assert.equal(new TextDecoder().decode(bytes.slice(12, 16)), "IHDR");
const dimensions = new DataView(bytes.buffer);
assert.equal(dimensions.getUint32(16), 512);
assert.equal(dimensions.getUint32(20), 512);

const sitemap = await fetch(new URL("/sitemap.xml", base));
const xml = await sitemap.text();
const robots = await fetch(new URL("/robots.txt", base));
assert.equal(robots.status, 200);
assert.match(robots.headers.get("content-type") ?? "", /text\/plain/);
const directives = await robots.text();
if (origin) {
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.headers.get("content-type") ?? "", /application\/xml/);
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  const root = xml.replace(/^<\?xml[^?]*\?>\s*/, "");
  const match = root.match(
    /^<urlset\s+xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">([\s\S]*)<\/urlset>\s*$/
  );
  assert(match, "Sitemap has the XML namespace and a single root");
  const items = [...match[1]!.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<\/url>/g)];
  assert.equal(
    match[1]!.replace(/<url>\s*<loc>[^<]+<\/loc>\s*<\/url>/g, "").trim(),
    "",
    "Only URL locations, no invented dates or priorities"
  );
  const decode = (text: string) =>
    text.replace(
      /&(amp|lt|gt|quot|apos);/g,
      (_, name: string) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" })[name]!
    );
  assert.deepEqual(
    items.map((item) => decode(item[1]!)).sort(),
    PUBLIC_PAGES.map(({ href }) => `${origin.origin}${href}`).sort(),
    "Exact sitemap membership without duplicates"
  );
  assert.match(directives, /^User-agent: \*$/m);
  assert.match(directives, /^Disallow:\s*$/m);
  assert(!/^Disallow:\s*\//m.test(directives), "Crawling is allowed");
  assert.deepEqual(
    directives.split("\n").filter((line) => line.startsWith("Sitemap:")),
    [`Sitemap: ${origin.origin}/sitemap.xml`]
  );
} else {
  assert.equal(sitemap.status, 503);
  assert.equal(sitemap.headers.get("cache-control"), "no-store");
  assert(!xml.includes("<loc>"));
  assert.match(directives, /^Disallow: \/$/m);
  assert(!directives.includes("Sitemap:"));
}
console.log(
  `SEO verified for ${PUBLIC_PAGES.length} routes, tracking queries, 404s, PNG, sitemap, and robots (${origin?.origin ?? "unconfigured"}).`
);
