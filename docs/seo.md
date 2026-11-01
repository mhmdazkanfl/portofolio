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

## Production crawler policy

The public origin is `https://mhmdazkanfl.qzz.io`. Search indexing, canonical URLs, social previews, and the sitemap remain enabled. No `noai`, `nosnippet`, or site-wide `noindex` tags are added. These controls do not guarantee search rankings; submit the sitemap in Google Search Console and Bing Webmaster Tools separately.

Cloudflare zone `513ba04b5a3cff75ba7b2a24c02bf2fb` keeps Bot Fight Mode and AI-training protection enabled. HTTPS redirection was already enabled and is preserved. AI search, assistants, and all named agent blocking presets are disabled. Here `disabled` means blocking is disabled, not that the agent is disabled. The legacy `ai_bots_protection` toggle is disabled by Cloudflare when using the newer training policy.

Cloudflare merges its managed training exclusions and `search=yes,ai-train=no,use=reference` signal into the application's `robots.txt`. Training opt-out also applies to major vendors: ClaudeBot and GPTBot are distinct from Claude-SearchBot, Claude-User, OAI-SearchBot, and ChatGPT-User. Mixed-purpose training crawlers may lose access. No search/assistant-wide block is enabled.

There is no custom vendor allowlist, crawler denylist, or impersonation block. The two previously added rules (`portfolio_known_unapproved_ai` and `portfolio_ai_impersonators`) have been deleted. Crawlers and AI services are otherwise welcome regardless of vendor. This is not a bypass of Cloudflare security: Bot Fight Mode can still challenge automated clients, and training crawlers remain subject to the training policy.

Public content, email addresses, certificates, and images remain publicly retrievable. Neither robots directives nor WAF rules make published information private, and authorized search/AI services may retain copies under their own policies. Remove sensitive content from the public site if confidentiality is required.

Do not enable blanket HTML caching or challenges for every request as an SEO shortcut.

### Managing and verifying the settings

Worker deployments apply `wrangler.jsonc`; they **do not manage zone bot settings**. Manage those through Cloudflare's dashboard or API:

- Bot configuration: `GET` / `PUT /zones/{zone_id}/bot_management`. Read current settings before updating and preserve unrelated fields.
- If a crawler reports access problems, inspect Security Events for Bot Fight Mode or training-policy decisions rather than adding blanket security bypasses. Training policy can be changed independently in Security Settings.

Verify ordinary HTML, canonical URLs, sitemap, robots, and static assets over HTTPS. A synthetic user-agent test does not prove real-provider access; monitor Cloudflare Security Events and use provider tools to check false positives.

References: [AI bot policies](https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/), [managed robots.txt](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/), [Bot Management API](https://developers.cloudflare.com/api/resources/bot_management/methods/update/), and [AI Crawl Control limitations](https://developers.cloudflare.com/ai-crawl-control/features/manage-ai-crawlers/).
