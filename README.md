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
pnpm dlx sv@0.17.0 create --template minimal --types ts --add prettier eslint vitest="usages:unit,component" tailwindcss="plugins:forms,typography" sveltekit-adapter="adapter:cloudflare+cfTarget:workers" ai-tools="ide:other" mdsvex paraglide="languageTags:en, id+demo:no" playwright --install pnpm ./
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

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.


◇  What's next? ───────────────────────────────────────────────────────────────────╮
│                                                                                  │
│  📁 Project steps                                                                │
│                                                                                  │
│    1: pnpm run dev --open                                                        │
│                                                                                  │
│  To close the dev server, hit Ctrl-C                                             │
│                                                                                  │
│  🧩 Add-on steps                                                                 │
│                                                                                  │
│    sveltekit-adapter:                                                            │
│      - Run pnpm run gen to update cloudflare types                               │
│    ai-tools:                                                                     │
│      - For other clients: https://svelte.dev/docs/ai/remote-setup#Other-clients  │
│    playwright:                                                                   │
│      - Run pnpm exec playwright install to download browsers                     │
│      - Visit /demo/playwright to see the demo page                               │
│      - Run pnpm run test:e2e to execute the example tests                        │
│    paraglide:                                                                    │
│      - Edit your messages in messages/en.json                                    │
│      - Visit /demo/paraglide route to view the demo                              │
│                                                                                  │
│  Stuck? Visit us at https://svelte.dev/chat                                      │
│                                                                                  │
├──────────────────────────────────────────────────────────────────────────────────╯
│
└  You're all set!
