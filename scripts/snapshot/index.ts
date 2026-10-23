/**
 * Refreshes the profile cards in src/lib/constant.ts. Each platform's fields sit between its
 * `// snapshot:<platform>:start` and `:end` comments, and its photos in src/lib/assets.
 *
 *   bun run snapshot github                    GitHub, through the signed-in `gh` CLI
 *   bun run snapshot instagram <page.html>     Instagram, Threads, LinkedIn, or Facebook, from the profile page
 *                                              saved from a signed-in browser ("Save page as", complete)
 */
import { $ } from "bun";
import type { Platform } from "#lib/constant.ts";
import { facebook } from "./facebook.ts";
import { github } from "./github.ts";
import { linkedin } from "./linkedin.ts";
import { instagram, threads } from "./meta.ts";
import { localPath, type Snapshot } from "./shared.ts";

type Source = { read: () => Promise<Snapshot> } | { readSaved: (html: string) => Promise<Snapshot> };

const SOURCES: Record<Platform, Source> = {
  github: { read: github },
  instagram: { readSaved: instagram },
  threads: { readSaved: threads },
  linkedin: { readSaved: linkedin },
  facebook: { readSaved: facebook }
};

const TARGET = new URL("../../src/lib/constant.ts", import.meta.url);
const ASSETS = new URL("../../src/lib/assets/", import.meta.url);

const isPlatform = (name: string): name is Platform => name in SOURCES;

async function read(platform: Platform, savedPage?: string) {
  const source = SOURCES[platform];
  if ("read" in source) return source.read();
  if (!savedPage) throw new Error(`${platform} needs a saved profile page: bun run snapshot ${platform} <page.html>`);
  return source.readSaved(await Bun.file(localPath(savedPage)).text());
}

async function save(url: string | undefined, file: URL) {
  if (!url) return;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Downloading ${url} answered ${response.status}`);
  await Bun.write(file, response);
}

async function write(platform: Platform, snapshot: Snapshot) {
  const marked = new RegExp(`(// snapshot:${platform}:start)[^\\n]*[\\s\\S]*?(\\n\\s*// snapshot:${platform}:end)`);
  const source = await Bun.file(TARGET).text();
  if (!marked.test(source)) throw new Error(`No snapshot:${platform} markers in ${TARGET.pathname}`);

  await save(snapshot.avatar, new URL(`avatars/${platform}.jpg`, ASSETS));
  await save(snapshot.banner, new URL(`banners/${platform}.jpg`, ASSETS));

  const stamp = `from ${new Date().toISOString().slice(0, 10)}, written by \`bun run snapshot\`. Don't edit by hand.`;
  const fields = JSON.stringify(snapshot.fields).slice(1, -1);
  await Bun.write(
    TARGET,
    source.replace(marked, (_, open: string, close: string) => `${open} ${stamp}\n${fields},${close}`)
  );
}

const args = Bun.argv.slice(2);
const requested = args.filter(isPlatform);
const savedPage = args.find((arg) => !isPlatform(arg));
if (requested.length !== 1) throw new Error("Name one platform: bun run snapshot <platform> [saved page]");

const [platform] = requested as [Platform];
const snapshot = await read(platform, savedPage);
await write(platform, snapshot);
console.log(`${platform}: ${JSON.stringify(snapshot.fields).slice(0, 120)}…`);
await $`bunx prettier --write ${TARGET.pathname}`.quiet();
