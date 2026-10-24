import type { Handle } from "@sveltejs/kit/hooks";
import { THEME_STORAGE_KEY } from "#lib/constant.ts";

export const handle: Handle = ({ event, resolve }) =>
  resolve(event, {
    transformPageChunk: ({ html }) => html.replaceAll("%theme.key%", THEME_STORAGE_KEY),
    // The upright faces set every page's text, so they load alongside the CSS instead of after it.
    preload: ({ type, path }) => type === "js" || type === "css" || (type === "font" && !path.includes("Italic"))
  });
