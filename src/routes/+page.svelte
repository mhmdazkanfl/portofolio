<script lang="ts">
  import { resolve } from "$app/paths";
  import javascript from "#lib/assets/icons/technologies/javascript.svg?no-inline";
  import typescript from "#lib/assets/icons/technologies/typescript.svg?no-inline";
  import csharp from "#lib/assets/icons/technologies/csharp.svg?no-inline";
  import c from "#lib/assets/icons/technologies/c.svg?no-inline";
  import cplusplus from "#lib/assets/icons/technologies/cplusplus.svg?no-inline";
  import kotlin from "#lib/assets/icons/technologies/kotlin.svg?no-inline";
  import lua from "#lib/assets/icons/technologies/lua.svg?no-inline";
  import java from "#lib/assets/icons/technologies/java.svg?no-inline";
  import python from "#lib/assets/icons/technologies/python.svg?no-inline";
  import sql from "#lib/assets/icons/technologies/sql.svg?no-inline";
  import assembly from "#lib/assets/icons/technologies/assembly.svg?no-inline";
  import react from "#lib/assets/icons/technologies/react.svg?no-inline";
  import nextjs from "#lib/assets/icons/technologies/nextjs-monochrome.svg?no-inline";
  import svelte from "#lib/assets/icons/technologies/svelte.svg?no-inline";
  import express from "#lib/assets/icons/technologies/express.svg?no-inline";
  import elysia from "#lib/assets/icons/technologies/elysia-color.svg?no-inline";
  import imgui from "#lib/assets/icons/technologies/imgui.svg?no-inline";
  import jetpackCompose from "#lib/assets/icons/technologies/jetpack-compose-iconify.svg?no-inline";
  import hono from "#lib/assets/icons/technologies/hono.svg?no-inline";
  import googleCloud from "#lib/assets/icons/technologies/google-cloud.svg?no-inline";
  import azure from "#lib/assets/icons/technologies/azure.svg?no-inline";
  import cloudflare from "#lib/assets/icons/technologies/cloudflare.svg?no-inline";
  import vercel from "#lib/assets/icons/technologies/vercel.svg?no-inline";
  import vps from "#lib/assets/icons/technologies/vps.svg?no-inline";
  import postgresql from "#lib/assets/icons/technologies/postgresql.svg?no-inline";
  import sqlite from "#lib/assets/icons/technologies/sqlite.svg?no-inline";
  import redis from "#lib/assets/icons/technologies/redis.svg?no-inline";
  import objectStorage from "#lib/assets/icons/technologies/object-storage.svg?no-inline";
  import ElsewhereLink from "#lib/components/ElsewhereLink.svelte";
  import SkyHero from "#lib/components/SkyHero.svelte";
  import { ELSEWHERE_PROFILES, EMAIL } from "#lib/constant.ts";

  const skills = [
    {
      category: "Programming languages",
      technologies: [
        { name: "JavaScript", icon: javascript },
        { name: "TypeScript", icon: typescript },
        { name: "C#", icon: csharp },
        { name: "C", icon: c },
        { name: "C++", icon: cplusplus },
        { name: "Kotlin", icon: kotlin },
        { name: "Lua", icon: lua },
        { name: "Java", icon: java },
        { name: "Python", icon: python },
        { name: "SQL", icon: sql },
        { name: "Assembly", icon: assembly }
      ]
    },
    {
      category: "Libraries & frameworks",
      technologies: [
        { name: "React", icon: react },
        { name: "Next.js", icon: nextjs },
        { name: "Svelte/SvelteKit", icon: svelte },
        { name: "Express.js", icon: express },
        { name: "ElysiaJS", icon: elysia },
        { name: "Dear ImGui", icon: imgui },
        { name: "Jetpack Compose", icon: jetpackCompose },
        { name: "Hono", icon: hono }
      ]
    },
    {
      category: "Cloud infrastructure",
      technologies: [
        { name: "Google Cloud", icon: googleCloud },
        { name: "Microsoft Azure", icon: azure },
        { name: "Cloudflare", icon: cloudflare },
        { name: "Vercel", icon: vercel },
        { name: "Pure VPS", icon: vps }
      ]
    },
    {
      category: "Databases & storage",
      technologies: [
        { name: "PostgreSQL", icon: postgresql },
        { name: "SQLite", icon: sqlite },
        { name: "Redis", icon: redis },
        { name: "S3-compatible object storage", icon: objectStorage }
      ]
    }
  ];
</script>

<SkyHero>
  <h1 class="wk-h1">About me</h1>
</SkyHero>
<p class="mt-wk-5 max-w-wk-measure text-wk-ink-muted wk-body">
  Hello, I'm <span class="text-wk-ink">Muhammad Azka Naufal</span>. I'm a
  <span class="text-wk-ink">software engineer</span> and a recent
  <span class="text-wk-ink">cum laude graduate</span> of the
  <a
    href={resolve("/education")}
    class="rounded-wk-sm text-wk-link underline underline-offset-4 wk-focus-ring wk-transition-colors hover:text-wk-link-hover"
    >Lampung University</a
  >. I work across
  <span class="text-wk-ink">frontend, backend, Android, DevOps, and infrastructure engineer</span>. I care deeply about
  <span class="text-wk-ink">performance and code quality</span>. Outside of work, I like
  <span class="text-wk-ink">reverse engineering</span>, tinkering with <span class="text-wk-ink">electronics</span>, and
  <span class="text-wk-ink">reading</span>. I like exploring new technologies and trying new things, and I'm used to
  learning independently to improve my technical skills.
</p>
<p class="mt-wk-4 max-w-wk-measure text-wk-ink-muted wk-body-italic">Design is the part I'm still working on.</p>
<p class="mt-wk-4 max-w-wk-measure text-wk-ink-muted wk-body">
  Got something in mind?
  <a
    href="mailto:{EMAIL}"
    class="rounded-wk-sm text-wk-link underline underline-offset-4 wk-focus-ring wk-transition-colors hover:text-wk-link-hover"
    >Work with me</a
  >.
</p>

<section aria-labelledby="skills-heading" class="mt-wk-8">
  <h2 id="skills-heading" class="wk-h3">Skills & other</h2>
  <dl class="mt-wk-5 grid max-w-wk-measure gap-wk-5">
    {#each skills as skill (skill.category)}
      <div>
        <dt class="text-wk-ink wk-label">{skill.category}</dt>
        <dd class="mt-wk-4">
          <ul class="flex flex-wrap items-center gap-wk-5">
            {#each skill.technologies as technology (technology.name)}
              <li>
                <span
                  role="img"
                  aria-label={technology.name}
                  title={technology.name}
                  class="block size-wk-6 shrink-0 text-wk-ink"
                >
                  <svg aria-hidden="true" class="size-full">
                    <use href={`${technology.icon}#skill-icon`} width="100%" height="100%" />
                  </svg>
                </span>
              </li>
            {/each}
          </ul>
        </dd>
      </div>
    {/each}
  </dl>
</section>

<section aria-labelledby="elsewhere-heading" class="mt-wk-8">
  <h2 id="elsewhere-heading" class="wk-h3">My presence elsewhere</h2>
  <ul class="mt-wk-5 flex flex-wrap gap-wk-3">
    {#each ELSEWHERE_PROFILES as profile (profile.platform)}
      <li>
        <ElsewhereLink {profile} />
      </li>
    {/each}
  </ul>
</section>
