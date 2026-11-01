# Icon sources and licences

All file-based icons live here. `technologies/` contains technology marks and generic infrastructure symbols. `brands/` contains social platform marks. `ui/` contains interface icons. Upstream licence texts live in `licenses/`.

Routes import SVG URLs directly. The homepage uses `?no-inline` and native SVG `<use>` references to the root `id="skill-icon"`. The ID keeps external fragment references usable and lets monochrome marks inherit `currentColor`. Shared technology files retain that ID when the project page uses them as images.

Original artwork, colours, and view boxes are retained except for the supplied artwork adjustments below. Next.js, Elysia, and Jetpack Compose have distinct artwork variants. Their filenames distinguish the variants rather than the pages that use them.

## Technology icons

Most files come from the [Iconify API](https://api.iconify.design/). Each linked collection ID identifies its source artwork.

| File                                       | Source                                                                                                                                      |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `technologies/javascript.svg`              | [devicon:javascript](https://icon-sets.iconify.design/devicon/javascript/)                                                                  |
| `technologies/typescript.svg`              | [devicon:typescript](https://icon-sets.iconify.design/devicon/typescript/)                                                                  |
| `technologies/csharp.svg`                  | [devicon:csharp](https://icon-sets.iconify.design/devicon/csharp/)                                                                          |
| `technologies/c.svg`                       | [Wikimedia C artwork by ElodinKaldwin](https://commons.wikimedia.org/wiki/File:C_Programming_Language.svg)                                  |
| `technologies/cplusplus.svg`               | [devicon:cplusplus](https://icon-sets.iconify.design/devicon/cplusplus/)                                                                    |
| `technologies/kotlin.svg`                  | [devicon:kotlin](https://icon-sets.iconify.design/devicon/kotlin/)                                                                          |
| `technologies/lua.svg`                     | [Wikimedia Lua artwork by Alexandre Nakonechnyj and the Lua team, vectorised by Lumu](https://commons.wikimedia.org/wiki/File:Lua-Logo.svg) |
| `technologies/java.svg`                    | [Devicon java-original.svg](https://raw.githubusercontent.com/devicons/devicon/master/icons/java/java-original.svg)                         |
| `technologies/python.svg`                  | [devicon:python](https://icon-sets.iconify.design/devicon/python/)                                                                          |
| `technologies/sql.svg`                     | [tabler:sql](https://icon-sets.iconify.design/tabler/sql/)                                                                                  |
| `technologies/assembly.svg`                | User-supplied ASM artwork. Licence not stated.                                                                                              |
| `technologies/react.svg`                   | [devicon:react](https://icon-sets.iconify.design/devicon/react/)                                                                            |
| `technologies/nextjs-monochrome.svg`       | [simple-icons:nextdotjs](https://icon-sets.iconify.design/simple-icons/nextdotjs/)                                                          |
| `technologies/nextjs.svg`                  | User-provided Next.js SVG, light variant.                                                                                                   |
| `technologies/nextjs-dark.svg`             | User-provided Next.js SVG, dark variant with a white outline.                                                                               |
| `technologies/svelte.svg`                  | [devicon:svelte](https://icon-sets.iconify.design/devicon/svelte/)                                                                          |
| `technologies/express.svg`                 | [simple-icons:express](https://icon-sets.iconify.design/simple-icons/express/)                                                              |
| `technologies/elysia-color.svg`            | [thesvg-color:elysiajs](https://icon-sets.iconify.design/thesvg-color/elysiajs/)                                                            |
| `technologies/elysia.svg`                  | [Official Elysia SVG](https://elysiajs.com/assets/elysia.svg)                                                                               |
| `technologies/imgui.svg`                   | User-supplied Dear ImGui artwork. Licence not stated.                                                                                       |
| `technologies/jetpack-compose-iconify.svg` | [devicon:jetpackcompose](https://icon-sets.iconify.design/devicon/jetpackcompose/)                                                          |
| `technologies/jetpack-compose.svg`         | [Devicon original Jetpack Compose SVG](https://github.com/devicons/devicon/blob/master/icons/jetpackcompose/jetpackcompose-original.svg)    |
| `technologies/hono.svg`                    | [logos:hono](https://icon-sets.iconify.design/logos/hono/)                                                                                  |
| `technologies/google-cloud.svg`            | [devicon:googlecloud](https://icon-sets.iconify.design/devicon/googlecloud/)                                                                |
| `technologies/azure.svg`                   | [devicon:azure](https://icon-sets.iconify.design/devicon/azure/)                                                                            |
| `technologies/cloudflare.svg`              | [devicon:cloudflare](https://icon-sets.iconify.design/devicon/cloudflare/)                                                                  |
| `technologies/vercel.svg`                  | [simple-icons:vercel](https://icon-sets.iconify.design/simple-icons/vercel/)                                                                |
| `technologies/vps.svg`                     | [lucide:server](https://icon-sets.iconify.design/lucide/server/)                                                                            |
| `technologies/postgresql.svg`              | [devicon:postgresql](https://icon-sets.iconify.design/devicon/postgresql/)                                                                  |
| `technologies/sqlite.svg`                  | [devicon:sqlite](https://icon-sets.iconify.design/devicon/sqlite/)                                                                          |
| `technologies/redis.svg`                   | [devicon:redis](https://icon-sets.iconify.design/devicon/redis/)                                                                            |
| `technologies/object-storage.svg`          | [carbon:object-storage](https://icon-sets.iconify.design/carbon/object-storage/)                                                            |
| `technologies/drizzle.svg`                 | [devicon:drizzle](https://icon-sets.iconify.design/devicon/drizzle/)                                                                        |
| `technologies/tensorflow.svg`              | [devicon:tensorflow](https://icon-sets.iconify.design/devicon/tensorflow/)                                                                  |
| `technologies/google-cloud-sql.svg`        | [gcp:cloud-sql](https://icon-sets.iconify.design/gcp/cloud-sql/)                                                                            |

Svelte and SvelteKit share one Svelte symbol. The project page selects the matching Next.js light or dark SVG when the theme changes. Elysia's official SVG and Devicon's original Jetpack Compose SVG remain separate from their Iconify alternatives.

Pure VPS uses Lucide's server icon, not a provider logo. Its filename avoids SvelteKit's server-only filename restriction. Object storage uses Carbon's generic symbol, not the Amazon S3 logo. SQL uses a generic language icon, not a database vendor mark.

The supplied Assembly and Dear ImGui artwork retains its geometry and colours. Assembly uses the root view box `0 0 700 700`. Dear ImGui uses `64 64 384 384` and has no colour-scheme media rule.

Wikimedia Commons classifies the linked C and Lua artwork as public-domain text logos. Lua's source notice requires preserving the logo's proportions and origin. Neither logo is recoloured or redrawn here.

## Social brand icons

These SVGs were downloaded from Iconify on 31 October 2026 and remain unchanged.

| File                   | Source                                                              |
| ---------------------- | ------------------------------------------------------------------- |
| `brands/instagram.svg` | https://api.iconify.design/skill-icons/instagram.svg                |
| `brands/linkedin.svg`  | https://api.iconify.design/logos/linkedin-icon.svg                  |
| `brands/facebook.svg`  | https://api.iconify.design/logos/facebook.svg                       |
| `brands/github.svg`    | https://api.iconify.design/logos/github-icon.svg                    |
| `brands/threads.svg`   | https://api.iconify.design/simple-icons/threads.svg?color=%23000000 |

Instagram uses the multicolour Skill Icons artwork, including its source gradients, rather than the monochrome SVG Logos alternative. GitHub retains its source fill, `#161614`. Threads uses explicit `#000000`, matching its original brand colour in [Simple Icons metadata](https://raw.githubusercontent.com/simple-icons/simple-icons/develop/data/simple-icons.json). These assets do not follow the site theme.

## Interface icons

| File           | Source                                                         |
| -------------- | -------------------------------------------------------------- |
| `ui/check.svg` | [lucide:check](https://icon-sets.iconify.design/lucide/check/) |

The project category check uses a CSS mask to inherit the control's text colour. Component-owned inline SVGs, including animated theme artwork and wind lines, remain with their components.

## Collections and licences

Collection metadata comes from [Iconify's collection registry](https://github.com/iconify/icon-sets/blob/master/collections.json). Brand names and marks remain the property of their owners. Collection licences do not grant trademark rights. No collection licence or official-mark status is asserted for supplied Assembly or Dear ImGui artwork.

| Collection    | Author                                        | Licence text                                      |
| ------------- | --------------------------------------------- | ------------------------------------------------- |
| Devicon       | konpa, copyright 2015                         | [MIT](licenses/devicon.txt)                       |
| Tabler        | Paweł Kuna                                    | [MIT](licenses/tabler.txt)                        |
| Simple Icons  | Simple Icons Collaborators                    | [CC0 1.0](licenses/simple-icons.txt)              |
| SVG Logos     | Gil Barbara                                   | [CC0 1.0](licenses/svg-logos.txt)                 |
| The SVG Color | thesvg.org                                    | [MIT](licenses/thesvg.txt)                        |
| Lucide        | Lucide Icons and Contributors, copyright 2026 | [ISC and Feather MIT notice](licenses/lucide.txt) |
| Carbon        | IBM                                           | [Apache 2.0](licenses/carbon.txt)                 |
| Google Cloud  | Google                                        | [Apache 2.0](licenses/google-cloud.txt)           |
| Skill Icons   | tandpfun, copyright 2022                      | [MIT](licenses/skill-icons.txt)                   |

Lucide's licence includes the MIT notice for Feather-derived artwork, copyright 2013-present Cole Bemis, and the upstream list of Feather-derived icons.
