# Search metadata setup

Set `PUBLIC_SITE_URL` to the confirmed production HTTPS origin in your build environment before running `bun run build`. No production domain is assumed. `.env.example` deliberately leaves it blank.

Use an origin only, without credentials, a path, query, or fragment. Localhost and loopback addresses are rejected. Changing this static public variable requires a rebuild. Missing production configuration fails the build with setup instructions.

In development, blank configuration keeps page titles and descriptions but disables indexing. It omits canonical and social tags, blocks crawling in `/robots.txt`, and serves `/sitemap.xml` with status 503. Malformed nonempty configuration is rejected in every mode.

`src/lib/seo.ts` owns the ordered public-page registry, navigation, descriptions, sitemap membership, and metadata policy. Add new public pages there. The root layout is the only head metadata owner. Error pages are not indexable and never advertise a successful page.

## Verification

Use this reserved hostname only as a local test fixture, never as deployment configuration:

```sh
PUBLIC_SITE_URL=https://seo-verification.example bun run build
PUBLIC_SITE_URL=https://seo-verification.example bun run preview --host 127.0.0.1 --port 4318
bun run verify:seo http://127.0.0.1:4318 https://seo-verification.example
```

For a blank-origin development server, pass `--unconfigured` instead of the expected origin. The checker reads served HTML, crawler endpoints, and the PNG, and compares filesystem routes with the registry. It does not fetch the configured production hostname.

A configured preview is indexable by default. Keep private previews behind deployment-level access controls or an independent noindex policy. The crawler endpoints use the existing server deployment model, not static export.
