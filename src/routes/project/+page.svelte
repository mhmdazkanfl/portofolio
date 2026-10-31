<script lang="ts">
  import typescriptIcon from "#lib/assets/icons/technologies/typescript.svg";
  import nextjsIcon from "#lib/assets/icons/technologies/nextjs.svg";
  import reactIcon from "#lib/assets/icons/technologies/react.svg";
  import elysiaIcon from "#lib/assets/icons/technologies/elysia.svg";
  import drizzleIcon from "#lib/assets/icons/technologies/drizzle.svg";
  import postgresqlIcon from "#lib/assets/icons/technologies/postgresql.svg";
  import sqliteIcon from "#lib/assets/icons/technologies/sqlite.svg";
  import redisIcon from "#lib/assets/icons/technologies/redis.svg";
  import kotlinIcon from "#lib/assets/icons/technologies/kotlin.svg";
  import tensorflowIcon from "#lib/assets/icons/technologies/tensorflow.svg";
  import jetpackComposeIcon from "#lib/assets/icons/technologies/jetpack-compose.svg";
  import googleCloudSqlIcon from "#lib/assets/icons/technologies/google-cloud-sql.svg";
  import nextjsDarkIcon from "#lib/assets/icons/technologies/nextjs-dark.svg";

  const technologyIcons = {
    TypeScript: typescriptIcon,
    "Next.js": { light: nextjsIcon, dark: nextjsDarkIcon },
    React: reactIcon,
    Elysia: elysiaIcon,
    "Drizzle ORM": drizzleIcon,
    PostgreSQL: postgresqlIcon,
    SQLite: sqliteIcon,
    Redis: redisIcon,
    Kotlin: kotlinIcon,
    TensorFlow: tensorflowIcon,
    "Jetpack Compose": jetpackComposeIcon,
    "Google Cloud SQL": googleCloudSqlIcon
  } satisfies Record<string, string | { light: string; dark: string }>;

  type Technology = keyof typeof technologyIcons;

  type Project = {
    id: string;
    name: string;
    href: string;
    category: "personal" | "work";
    description: string;
    thumbnail?: { src: string; alt: string; width: number; height: number };
    stack: { languages: Technology[]; frameworks: Technology[]; storage: Technology[]; platforms: string[] };
  };

  const projects: Project[] = [
    {
      id: "nakersolution-id",
      name: "Nakersolution.id",
      href: "https://github.com/PT-Prima-Kurnia-Darma/nakersolution-id",
      category: "work",
      description:
        "Nakersolution.id is an internal Android app for recording occupational health and safety inspection findings in the field. I built it during my internship at PT. Prima Kurnia Darma, working with technical experts on their field workflows. I designed and developed the app independently, including its interface, local database, and integration with the report-generation backend.",
      thumbnail: {
        src: "/projects/nakersolution-id/thumbnail.png",
        alt: "Nakersolution graphic with the Prima Kurnia Darma logo and Android screens for inspection reports, inspection types, report history, and sign-in.",
        width: 3840,
        height: 2160
      },
      stack: {
        languages: ["Kotlin"],
        frameworks: ["Jetpack Compose"],
        storage: ["SQLite"],
        platforms: ["Android"]
      }
    },
    {
      id: "talenta-mahasiswa",
      name: "Asesmen talenta mahasiswa",
      href: "https://pembinaantalenta.unila.ac.id/",
      category: "work",
      description:
        "Asesmen talenta mahasiswa is a talent assessment platform that helps University of Lampung students assess their interests and potential as they plan their careers. My team built it during my internship at UPA CCED. I built and maintained the backend and deployment infrastructure in collaboration with the frontend team.",
      thumbnail: {
        src: "/projects/talenta-mahasiswa/thumbnail.png",
        alt: "CCED homepage with a University of Lampung campus photo, a career introduction, and the Mulai Eksplorasi button.",
        width: 1440,
        height: 900
      },
      stack: {
        languages: ["TypeScript"],
        frameworks: ["Next.js", "React", "Elysia", "Drizzle ORM"],
        storage: ["PostgreSQL", "Redis"],
        platforms: ["Web"]
      }
    },
    {
      id: "mindcraft",
      name: "Mindcraft",
      href: "https://github.com/The-Petot/Mindcraft",
      category: "personal",
      description:
        "Mindcraft is an Android study app that helps students test their understanding with AI-generated quizzes based on their own learning materials. My team built it for our Bangkit Academy 2024 Batch 2 capstone. I worked on the Android app as part of the mobile development team.",
      thumbnail: {
        src: "/projects/mindcraft/thumbnail.png",
        alt: 'Mindcraft graphic reading "Notes in. Quiz out." with an Android quiz list and leaderboard.',
        width: 3840,
        height: 2160
      },
      stack: {
        languages: ["Kotlin"],
        frameworks: ["Jetpack Compose", "TensorFlow"],
        storage: ["Google Cloud SQL"],
        platforms: ["Android"]
      }
    }
  ];
  const categories = ["personal", "work"] as const;
  let query = $state("");
  let category = $state<Project["category"] | null>(null);
  let searchInput: HTMLInputElement | undefined;
  const normalizedQuery = $derived(query.trim().toLowerCase().replace(/\s+/g, " "));
  const visibleProjects = $derived(
    projects.filter(
      (project) =>
        (category === null || project.category === category) &&
        [project.name, project.description, project.category, ...Object.values(project.stack).flat()]
          .join(" ")
          .toLowerCase()
          .replace(/\s+/g, " ")
          .includes(normalizedQuery)
    )
  );
</script>

<h1 class="wk-h1">Project</h1>
<p class="mt-wk-5 max-w-wk-measure text-wk-ink-muted wk-body">Things I’ve made. Not much, but I’m proud of them</p>

<div class="mt-wk-6 flex flex-col gap-wk-4 sm:flex-row sm:items-end">
  <div class="min-w-0 flex-1">
    <label for="project-search" class="mb-wk-2 block wk-label">Search projects</label>
    <input
      id="project-search"
      type="search"
      bind:this={searchInput}
      bind:value={query}
      placeholder="Name, purpose, or technology"
      class="min-h-12 w-full rounded-wk-sm border border-wk-line-strong bg-wk-surface px-wk-4 py-wk-2 text-wk-ink wk-focus-ring wk-body placeholder:text-wk-ink-muted"
    />
  </div>
  <div class="flex gap-wk-3" role="group" aria-label="Project category">
    {#each categories as value (value)}
      <button
        type="button"
        aria-pressed={category === value}
        onclick={() => (category = category === value ? null : value)}
        class={[
          "flex min-h-12 flex-1 items-center justify-center gap-wk-2 rounded-wk-md border px-wk-4 py-wk-3 wk-focus-ring wk-transition-colors wk-label sm:flex-none",
          category === value
            ? "border-wk-action bg-wk-action text-wk-on-action hover:bg-wk-action-hover"
            : "border-wk-line-strong bg-wk-surface text-wk-ink hover:bg-wk-surface-soft"
        ]}
      >
        <span
          class={[
            "category-check size-wk-icon shrink-0 bg-current mask-contain mask-center mask-no-repeat",
            category !== value && "opacity-0"
          ]}
          aria-hidden="true"
        ></span>
        {value === "personal" ? "Personal" : "Work"}
      </button>
    {/each}
  </div>
</div>

<p role="status" aria-live="polite" aria-atomic="true" class="mt-wk-4 text-wk-ink-muted wk-small">
  {visibleProjects.length} of {projects.length}
  {projects.length === 1 ? "project" : "projects"}{category
    ? ` · ${category === "personal" ? "Personal" : "Work"}`
    : " · All categories"}.
</p>

<div class="mt-wk-5 grid grid-cols-1 gap-wk-6 @4xl:grid-cols-2">
  {#each visibleProjects as project, index (project.id)}
    <article class="h-full min-w-0" aria-labelledby={`project-${project.id}`}>
      <a
        href={project.href}
        target="_blank"
        rel="external noopener noreferrer"
        aria-labelledby={`project-${project.id}`}
        aria-describedby={`project-${project.id}-new-tab`}
        class="group flex h-full min-w-0 flex-col overflow-hidden rounded-wk-md bg-wk-surface-soft text-wk-ink wk-focus-ring wk-transition-colors hover:bg-wk-surface-panel"
      >
        {#if project.thumbnail}
          <div class="relative aspect-video shrink-0">
            <img
              src={project.thumbnail.src}
              alt={project.thumbnail.alt}
              width={project.thumbnail.width}
              height={project.thumbnail.height}
              loading={index < 2 ? "eager" : "lazy"}
              decoding="async"
              class="absolute inset-0 block h-full w-full object-cover"
            />
            <p class="absolute top-wk-3 right-wk-3 rounded-wk-sm bg-wk-surface px-wk-3 py-wk-1 text-wk-ink wk-small">
              {project.category === "personal" ? "Personal" : "Work"}
            </p>
          </div>
        {/if}
        <div class="flex flex-1 flex-col p-wk-5">
          {#if !project.thumbnail}
            <p class="mb-wk-4 self-start rounded-wk-sm bg-wk-surface px-wk-3 py-wk-1 text-wk-ink wk-small">
              {project.category === "personal" ? "Personal" : "Work"}
            </p>
          {/if}
          <div class="mb-wk-4 flex flex-wrap items-baseline justify-between gap-wk-2">
            <h2 id={`project-${project.id}`} class="wk-h4">{project.name}</h2>
            <p class="text-wk-ink-muted wk-small group-hover:text-wk-ink">
              <span class="sr-only">Platform. </span>{project.stack.platforms.join(", ")}
            </p>
          </div>
          <p class="wk-body">{project.description}</p>
          <ul aria-label="Technologies" class="mt-auto flex flex-wrap gap-wk-2 pt-wk-5 wk-small">
            {#each [...project.stack.languages, ...project.stack.frameworks, ...project.stack.storage] as technology (technology)}
              {@const icon = technologyIcons[technology]}
              <li class="inline-flex items-center gap-wk-2 rounded-wk-pill bg-wk-surface px-wk-3 py-wk-2 text-wk-ink">
                {#if typeof icon === "string"}
                  <img src={icon} alt="" aria-hidden="true" class="size-wk-icon shrink-0 object-contain" />
                {:else}
                  <img
                    src={icon.light}
                    alt=""
                    aria-hidden="true"
                    class="technology-logo-light size-wk-icon shrink-0 object-contain"
                  />
                  <img
                    src={icon.dark}
                    alt=""
                    aria-hidden="true"
                    class="technology-logo-dark hidden size-wk-icon shrink-0 object-contain"
                  />
                {/if}
                {technology}
              </li>
            {/each}
          </ul>
          <p id={`project-${project.id}-new-tab`} class="mt-wk-4 text-wk-ink-muted wk-small group-hover:text-wk-ink">
            Opens in a new tab
          </p>
        </div>
      </a>
    </article>
  {:else}
    <div class="rounded-wk-md bg-wk-surface-soft p-wk-6 @4xl:col-span-2">
      <h2 class="mb-wk-6 wk-h4">No projects found.</h2>
      <p class="wk-body">Try another search, or reset the filters to see all projects.</p>
      <button
        type="button"
        onclick={() => {
          query = "";
          category = null;
          searchInput?.focus();
        }}
        class="mt-wk-5 min-h-12 rounded-wk-md bg-wk-action px-wk-5 py-wk-3 text-wk-on-action wk-focus-ring wk-transition-colors wk-label hover:bg-wk-action-hover"
        >Reset filters</button
      >
    </div>
  {/each}
</div>

<style>
  :global([data-theme="dark"]) .technology-logo-light {
    display: none;
  }

  :global([data-theme="dark"]) .technology-logo-dark {
    display: block;
  }

  .category-check {
    mask-image: url("../../lib/assets/icons/check.svg");
  }
</style>
