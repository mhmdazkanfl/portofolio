<script lang="ts">
  import type { Picture } from "@sveltejs/enhanced-img";
  import { slide } from "svelte/transition";
  import { settle } from "#lib/utils.ts";
  import primaKurniaDarma from "#lib/assets/employers/prima-kurnia-darma.webp?enhanced";
  import cced from "#lib/assets/employers/cced.webp?enhanced";

  type Month = Readonly<{ iso: `${number}-${number}`; label: string }>;
  type Experience = Readonly<{
    id: string;
    employer: string;
    roles: string;
    start: Month;
    end: Month | null;
    engagement: "Freelance" | "Internship";
    arrangement: "Remote" | "On-site";
    location: string;
    logo: Picture;
    responsibilities: readonly [string, ...string[]];
  }>;

  let expanded = $state<Partial<Record<Experience["id"], boolean>>>({});

  const experiences: readonly Experience[] = [
    {
      id: "pkd-freelance-2026",
      employer: "PT. Prima Kurnia Darma",
      roles: "Frontend developer, Android developer, and DevOps engineer",
      start: { iso: "2026-09", label: "September 2026" },
      end: null,
      engagement: "Freelance",
      arrangement: "Remote",
      location: "Jakarta, Indonesia",
      logo: primaKurniaDarma,
      responsibilities: [
        "Build the frontend of a client-facing web app for booking occupational health and safety, or OHS, inspections and testing.",
        "Maintain and improve Nakersolution.id, the internal Android app technical experts use for OHS inspections and testing.",
        "Automate web and Android builds, deployments, and publishing through CI/CD pipelines."
      ]
    },
    {
      id: "cced-internship-2025",
      employer: "Academic Support Unit (UPA) Center for Career and Entrepreneurship Development Lampung University",
      roles: "Backend developer, Frontend developer, DevOps engineer, Infrastructure engineer",
      start: { iso: "2025-09", label: "September 2025" },
      end: { iso: "2026-04", label: "April 2026" },
      engagement: "Internship",
      arrangement: "On-site",
      location: "Bandar Lampung, Indonesia",
      logo: cced,
      responsibilities: [
        "Developed and maintained 28 REST API services for talent assessment platform used by 10,000+ students using TypeScript, and ElysiaJS.",
        "Built and managed CI/CD pipelines for frontend and backend builds and deployments.",
        "Collaborated with the frontend team to integrate the talent assessment website with backend APIs.",
        "Managed VPS and production infrastructure using Dokploy and Docker, including deployments, security, reliability, and availability."
      ]
    },
    {
      id: "pkd-internship-2025",
      employer: "PT. Prima Kurnia Darma",
      roles: "Android developer",
      start: { iso: "2025-06", label: "June 2025" },
      end: { iso: "2025-08", label: "August 2025" },
      engagement: "Internship",
      arrangement: "On-site",
      location: "Jakarta, Indonesia",
      logo: primaKurniaDarma,
      responsibilities: [
        "Developed and maintained Nakersolution.id Android app for OHS inspections and testing, including its UI, local databases, and API integration.",
        "Integrated the AI team's retrieval-augmented generation (RAG) system to automate inspection conclusions and recommendations.",
        "Collaborated directly with technical experts during field inspections and testing to adapt Nakersolution.id Android app to their workflows."
      ]
    }
  ];
</script>

<svelte:head>
  <meta
    name="description"
    content="My software development experience at PT. Prima Kurnia Darma and the Academic Support Unit (UPA) Center for Career and Entrepreneurship Development."
  />
</svelte:head>

<h1 class="wk-h1 md:wk-display">Experience</h1>

<ol class="mt-wk-7 grid list-none gap-wk-5">
  {#each experiences as experience (experience.id)}
    <li class="min-w-0">
      <article class="rounded-wk-md bg-wk-surface-soft p-wk-5 md:p-wk-6">
        <header class="flex flex-col items-start gap-wk-5 md:flex-row">
          <span class="size-wk-8 shrink-0">
            <enhanced:img src={experience.logo} alt="" class="size-full object-contain" />
          </span>
          <div class="min-w-0 wrap-anywhere">
            <h2 class="text-wk-ink wk-h4">{experience.roles}</h2>
            <p class="mt-wk-2 text-wk-ink wk-body">{experience.employer}</p>
            <p class="mt-wk-3 text-wk-ink-muted wk-small">
              <time datetime={experience.start.iso}>{experience.start.label}</time>
              to
              {#if experience.end}
                <time datetime={experience.end.iso}>{experience.end.label}</time>
              {:else}
                present
              {/if}
            </p>
            <dl class="mt-wk-4 grid grid-cols-2 gap-x-wk-5 gap-y-wk-3 md:flex md:flex-wrap">
              <div>
                <dt class="text-wk-ink-muted wk-small">Engagement</dt>
                <dd class="text-wk-ink wk-small">{experience.engagement}</dd>
              </div>
              <div>
                <dt class="text-wk-ink-muted wk-small">Work style</dt>
                <dd class="text-wk-ink wk-small">{experience.arrangement}</dd>
              </div>
              <div class="col-span-2">
                <dt class="text-wk-ink-muted wk-small">Location</dt>
                <dd class="text-wk-ink wk-small">{experience.location}</dd>
              </div>
            </dl>
          </div>
        </header>

        <div class="mt-wk-4 md:ml-wk-8 md:pl-wk-5">
          <button
            type="button"
            class="flex min-h-12 w-full cursor-pointer items-center justify-between gap-wk-3 rounded-wk-md px-wk-3 py-wk-3 text-left text-wk-link wk-focus-ring wk-transition-colors wk-label hover:bg-wk-surface-panel hover:text-wk-ink active:bg-wk-surface-panel active:text-wk-ink active:transition-none"
            aria-expanded={!!expanded[experience.id]}
            aria-controls={`responsibilities-${experience.id}`}
            onclick={() => (expanded[experience.id] = !expanded[experience.id])}
          >
            <span>Responsibilities<span class="sr-only"> for {experience.roles} at {experience.employer}</span></span>
            <svg
              class={[
                "size-wk-icon shrink-0 transition-transform duration-wk-settle ease-wk-calm motion-reduce:transition-none",
                expanded[experience.id] && "rotate-180"
              ]}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <div id={`responsibilities-${experience.id}`}>
            {#if expanded[experience.id]}
              <div transition:slide={settle()}>
                <ul class="mt-wk-3 grid max-w-wk-measure list-disc gap-wk-4 pl-wk-5 wrap-anywhere text-wk-ink wk-body">
                  {#each experience.responsibilities as responsibility (responsibility)}
                    <li>{responsibility}</li>
                  {/each}
                </ul>
              </div>
            {/if}
          </div>
        </div>
      </article>
    </li>
  {/each}
</ol>
