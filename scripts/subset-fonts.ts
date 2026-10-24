/**
 * Writes the served web fonts in src/lib/assets/fonts/subset from the full variable fonts beside them.
 * Each font keeps every character it ships with and only the axis values the type styles in
 * src/lib/styles/weniko.css use, which cuts the files to about a third. Run `bun run fonts` after
 * changing a weight or size there, and match the `font-weight` in each `@font-face`.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as fontkit from "fontkit";
import subsetFont from "subset-font";

type Axes = Record<string, number | { min: number; max: number }>;

// Optical size spans 12 to 32 so text keeps its shapes when a phone scales it up.
const FONTS: Record<string, Axes> = {
  "Quicksand-Variable.woff2": { wght: 600 },
  "SourceSerif4-Variable.woff2": { wght: 400, opsz: { min: 12, max: 32 } },
  "SourceSerif4-Italic-Variable.woff2": { wght: 400, opsz: { min: 12, max: 32 } }
};

const SOURCE = new URL("../src/lib/assets/fonts/", import.meta.url);
const TARGET = new URL("subset/", SOURCE);
mkdirSync(TARGET, { recursive: true });

for (const [name, variationAxes] of Object.entries(FONTS)) {
  const full = readFileSync(new URL(name, SOURCE));
  const font = fontkit.create(full);
  if (!("characterSet" in font)) throw new Error(`${name} is a font collection`);
  const text = String.fromCodePoint(...font.characterSet);
  const subset = await subsetFont(full, text, { targetFormat: "woff2", variationAxes });
  writeFileSync(new URL(name, TARGET), subset);
  console.log(`${name}: ${full.length} -> ${subset.length} bytes`);
}
