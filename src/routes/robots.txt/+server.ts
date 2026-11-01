import { PUBLIC_SITE_URL } from "$app/env/public";
import { robotsText } from "#lib/seo.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = () =>
  new Response(robotsText(PUBLIC_SITE_URL), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
  });
