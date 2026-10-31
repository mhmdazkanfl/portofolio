# Skill icon sources

Most SVGs are bundled from `https://api.iconify.design/{prefix}/{name}.svg`. C, Java, and Lua use the direct sources listed below. Assembly and Dear ImGui use artwork supplied by the user. The page imports local asset URLs with `?no-inline` and renders them with native SVG `<use>` references, without runtime requests to upstream sources. Disabling Vite's data URL inlining keeps external fragment references usable. Each root SVG has an added `id="skill-icon"` for its fragment reference. Monochrome marks use `currentColor`; coloured marks retain their source colours.

## Collections and licences

Licence metadata comes from [Iconify's collection registry](https://github.com/iconify/icon-sets/blob/master/collections.json).

Upstream collection licence texts are bundled in `licenses/`. Lucide's licence also includes the Feather-derived server icon's MIT notice. The supplied Assembly and Dear ImGui artwork has no stated licence. No collection licence or official-mark status is asserted for that supplied artwork.

Wikimedia Commons classifies the [C artwork by ElodinKaldwin](https://commons.wikimedia.org/wiki/File:C_Programming_Language.svg) and the [Lua artwork by Alexandre Nakonechnyj and the Lua team, vectorised by Lumu](https://commons.wikimedia.org/wiki/File:Lua-Logo.svg) as public-domain text logos. Lua's source notice requires preserving the logo's proportions and origin. Neither logo is recoloured or redrawn here.

| Collection    | Author                     | Licence                                                                          |
| ------------- | -------------------------- | -------------------------------------------------------------------------------- |
| Devicon       | konpa                      | [MIT](https://github.com/devicons/devicon/blob/master/LICENSE)                   |
| Tabler        | Paweł Kuna                 | [MIT](https://github.com/tabler/tabler-icons/blob/master/LICENSE)                |
| Simple Icons  | Simple Icons Collaborators | [CC0 1.0](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md)  |
| SVG Logos     | Gil Barbara                | [CC0 1.0](https://raw.githubusercontent.com/gilbarbara/logos/master/LICENSE.txt) |
| The SVG Color | thesvg.org                 | [MIT](https://github.com/glincker/thesvg/blob/main/LICENSE)                      |
| Lucide        | Lucide Contributors        | [ISC](https://github.com/lucide-icons/lucide/blob/main/LICENSE)                  |
| Carbon        | IBM                        | Apache 2.0                                                                       |

Brand names and marks remain the property of their owners. Collection licences do not grant trademark rights.

## Icons

Iconify assets use the icon name after the prefix, followed by `.svg`, except Lucide's `server.svg`, which is stored as `vps.svg` to avoid SvelteKit's server-only filename restriction. The direct downloads are stored as `c.svg`, `java-original.svg`, and `lua.svg`. Supplied artwork is stored as `assembly.svg` and `imgui.svg`.

Svelte/SvelteKit shares one unchanged Svelte symbol. Supplied Assembly and Dear ImGui artwork retains its geometry, colours, and styles, including Dear ImGui's colour-scheme media rule. Their root view boxes are added as `0 0 700 700` and `0 0 512 512` respectively for scaling.

| Technology                   | Icon ID and source                                                                                                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| JavaScript                   | [devicon:javascript](https://icon-sets.iconify.design/devicon/javascript/)                                                                                                             |
| TypeScript                   | [devicon:typescript](https://icon-sets.iconify.design/devicon/typescript/)                                                                                                             |
| C#                           | [devicon:csharp](https://icon-sets.iconify.design/devicon/csharp/)                                                                                                                     |
| C                            | [User-selected Wikimedia SVG](https://upload.wikimedia.org/wikipedia/commons/1/18/C_Programming_Language.svg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original) |
| C++                          | [devicon:cplusplus](https://icon-sets.iconify.design/devicon/cplusplus/)                                                                                                               |
| Kotlin                       | [devicon:kotlin](https://icon-sets.iconify.design/devicon/kotlin/)                                                                                                                     |
| Lua                          | [User-selected Wikimedia SVG](https://upload.wikimedia.org/wikipedia/commons/c/cf/Lua-Logo.svg)                                                                                        |
| Java                         | [Devicon java-original.svg](https://raw.githubusercontent.com/devicons/devicon/master/icons/java/java-original.svg)                                                                    |
| Python                       | [devicon:python](https://icon-sets.iconify.design/devicon/python/)                                                                                                                     |
| SQL                          | [tabler:sql](https://icon-sets.iconify.design/tabler/sql/)                                                                                                                             |
| Assembly                     | User-supplied ASM artwork. Licence not stated.                                                                                                                                         |
| React                        | [devicon:react](https://icon-sets.iconify.design/devicon/react/)                                                                                                                       |
| Next.js                      | [simple-icons:nextdotjs](https://icon-sets.iconify.design/simple-icons/nextdotjs/)                                                                                                     |
| Svelte/SvelteKit             | [devicon:svelte](https://icon-sets.iconify.design/devicon/svelte/)                                                                                                                     |
| Express.js                   | [simple-icons:express](https://icon-sets.iconify.design/simple-icons/express/)                                                                                                         |
| ElysiaJS                     | [thesvg-color:elysiajs](https://icon-sets.iconify.design/thesvg-color/elysiajs/)                                                                                                       |
| Dear ImGui                   | User-supplied Dear ImGui artwork. Licence not stated.                                                                                                                                  |
| Jetpack Compose              | [devicon:jetpackcompose](https://icon-sets.iconify.design/devicon/jetpackcompose/)                                                                                                     |
| Hono                         | [logos:hono](https://icon-sets.iconify.design/logos/hono/)                                                                                                                             |
| Google Cloud                 | [devicon:googlecloud](https://icon-sets.iconify.design/devicon/googlecloud/)                                                                                                           |
| Microsoft Azure              | [devicon:azure](https://icon-sets.iconify.design/devicon/azure/)                                                                                                                       |
| Cloudflare                   | [devicon:cloudflare](https://icon-sets.iconify.design/devicon/cloudflare/)                                                                                                             |
| Vercel                       | [simple-icons:vercel](https://icon-sets.iconify.design/simple-icons/vercel/)                                                                                                           |
| Pure VPS                     | [lucide:server](https://icon-sets.iconify.design/lucide/server/)                                                                                                                       |
| PostgreSQL                   | [devicon:postgresql](https://icon-sets.iconify.design/devicon/postgresql/)                                                                                                             |
| SQLite                       | [devicon:sqlite](https://icon-sets.iconify.design/devicon/sqlite/)                                                                                                                     |
| Redis                        | [devicon:redis](https://icon-sets.iconify.design/devicon/redis/)                                                                                                                       |
| S3-compatible object storage | [carbon:object-storage](https://icon-sets.iconify.design/carbon/object-storage/)                                                                                                       |

## Generic mappings

- Pure VPS uses Lucide's server icon, not a provider logo.
- S3-compatible object storage uses Carbon's object-storage icon, not the Amazon S3 logo.
- SQL uses a generic language icon, not a database vendor mark.
