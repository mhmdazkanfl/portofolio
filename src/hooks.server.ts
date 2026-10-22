import type { Handle } from "@sveltejs/kit/hooks";
import { THEME_STORAGE_KEY } from "#lib/constant.ts";

export const handle: Handle = ({ event, resolve }) =>
  resolve(event, {
    transformPageChunk: ({ html }) => html.replaceAll("%theme.key%", THEME_STORAGE_KEY)
  });
