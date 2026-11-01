import { PUBLIC_SITE_URL } from "$app/env/public";
import { sitemapXml } from "#lib/seo.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = () => {
  const xml = sitemapXml(PUBLIC_SITE_URL);
  return new Response(xml ?? "Sitemap unavailable until PUBLIC_SITE_URL is configured.", {
    status: xml === null ? 503 : 200,
    headers: {
      "content-type": xml === null ? "text/plain; charset=utf-8" : "application/xml; charset=utf-8",
      "cache-control": "no-store"
    }
  });
};
