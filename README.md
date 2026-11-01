# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
bun x sv@1.1.1 create --template minimal --types ts --add experimental="features:async,remoteFunctions,forkPreloads" --install bun .
```

## Adding features

Add features to your project with `sv add`:

```sh
npx sv add
```

For example, to add Tailwind CSS:

```sh
npx sv add tailwindcss
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `bun run preview`.

## Cloudflare Workers

The project uses `@sveltejs/adapter-cloudflare` with Workers Static Assets, not Cloudflare Pages. `wrangler.jsonc` defines the Worker name (`portofolio`), target account, custom domain (`mhmdazkanfl.qzz.io`), runtime compatibility, asset binding, logs, and traces.

Use Bun to install dependencies and Node.js 22.18 or later to run the Cloudflare tooling:

```sh
bun install
bun run cf:types
bun run dev
```

Production builds require `PUBLIC_SITE_URL` in `.env` or the build environment, set to the intended public HTTPS origin. It is embedded at build time; setting it only as a deployed Worker variable is not sufficient. See [SEO configuration](docs/seo.md).

The adapter emulates Cloudflare bindings during Vite development. To test the production build in the local Workers runtime:

```sh
bun run preview:worker
```

Validate build and Worker packaging without uploading or deploying anything:

```sh
bun run deploy:dry-run
```

`bun run cf:types` generates `worker-configuration.d.ts` from the Wrangler configuration. That file and local runtime state are ignored by Git. The generated file is not included in the app's TypeScript project: Wrangler imports the built Worker entrypoint into it, which pulls compiled SvelteKit output into source checks. The adapter supplies its own Cloudflare module declarations. Keep local secrets in `.dev.vars` (also ignored); never commit them.

When deployment is explicitly wanted, sign in using `bunx wrangler login`, confirm the target account and Worker name, then run:

```sh
PUBLIC_SITE_URL=https://mhmdazkanfl.qzz.io bun run deploy
```

This command builds and publishes the Worker and attaches the custom domain; it is not part of local setup or validation. Cloudflare manages the domain's DNS record and TLS certificate.

Wrangler is used because the current `cf` CLI beta explicitly rejects SvelteKit projects. See the [SvelteKit Cloudflare adapter documentation](https://svelte.dev/docs/kit/adapter-cloudflare) and [Cloudflare SvelteKit guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/sveltekit/).
