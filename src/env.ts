import { defineEnvVars } from "@sveltejs/kit/env";
import { dev } from "$app/env";
import { parseSiteOrigin } from "#lib/seo.ts";

export const variables = defineEnvVars({
  PUBLIC_SITE_URL: {
    public: true,
    static: true,
    schema: (value) => {
      const origin = parseSiteOrigin(value);
      if (!origin && !dev) {
        throw new Error(
          "PUBLIC_SITE_URL is required for production. Set it to your production HTTPS origin before running bun run build. See docs/seo.md."
        );
      }
      return origin;
    }
  }
});
