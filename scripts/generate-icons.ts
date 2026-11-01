import { copyFile, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

const source = process.argv[2];
if (!source) throw new Error("Usage: bun scripts/generate-icons.ts <Weniko logos directory>");

const root = resolve(import.meta.dirname, "..");
const favicon = await readFile(resolve(source, "weniko-favicon.svg"));
const avatar = await readFile(resolve(source, "weniko-avatar.svg"));

await writeFile(resolve(root, "static/favicon.svg"), favicon);
await copyFile(resolve(source, "weniko-apple-touch-icon-180.png"), resolve(root, "static/apple-touch-icon.png"));

for (const size of [192, 512]) {
  await sharp(avatar)
    .resize(size, size)
    .png()
    .toFile(resolve(root, `static/android-chrome-${size}x${size}.png`));
}

const frames = [];
for (const size of [16, 32]) {
  const png = await readFile(resolve(source, `weniko-favicon-${size}.png`));
  await writeFile(resolve(root, `static/favicon-${size}x${size}.png`), png);
  frames.push({ size, png });
}
frames.push({ size: 48, png: await sharp(favicon).resize(48, 48).png().toBuffer() });

const directory = Buffer.alloc(6 + frames.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(frames.length, 4);
let offset = directory.length;
for (const [index, { size, png }] of frames.entries()) {
  const entry = 6 + index * 16;
  directory[entry] = size;
  directory[entry + 1] = size;
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(png.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += png.length;
}
await writeFile(resolve(root, "static/favicon.ico"), Buffer.concat([directory, ...frames.map(({ png }) => png)]));
