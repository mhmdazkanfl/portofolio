<script lang="ts">
  import type { Picture } from "@sveltejs/enhanced-img";
  import bangkitCapstone from "#lib/assets/certificates/bangkit-capstone.jpg?w=1600&enhanced";
  import bangkitDistinction from "#lib/assets/certificates/bangkit-distinction.jpg?w=1600&enhanced";
  import CertificateViewer from "#lib/components/CertificateViewer.svelte";

  type YearMonth = `${number}-${number}`;

  type Achievement = {
    id: string;
    /** The headline number, set large at the top of the card. */
    highlight: string;
    outOf: string;
    title: string;
    detail: string;
    track: string;
    issued: YearMonth;
    certificate: { src: Picture; alt: string };
  };

  let viewer = $state<CertificateViewer>();

  /** Opens the certificate in place. Modified clicks still open it in a new tab. */
  function view(event: MouseEvent & { currentTarget: HTMLAnchorElement }, certificate: Achievement["certificate"]) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // The file the thumbnail already loaded, in the format this browser picked, so the viewer opens from cache.
    viewer?.open(event.currentTarget, event.currentTarget.querySelector("img")!.currentSrc, certificate.alt);
  }

  const monthYear = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });

  function formatMonth(value: YearMonth) {
    return monthYear.format(new Date(`${value}-01T00:00:00Z`));
  }

  const education = {
    university: "University of Lampung",
    location: "Bandar Lampung, Indonesia",
    degree: "Bachelor",
    major: "Informatics Engineering",
    gpa: "3.90 / 4.00",
    honors: "cum laude",
    start: "2022-08",
    end: "2026-06"
  } as const;

  const achievements: readonly Achievement[] = [
    {
      id: "distinction",
      highlight: "Top 10%",
      outOf: "of 1,164 participants",
      title: "Graduated with distinction",
      detail: "I finished the Mobile Development path with distinction.",
      track: "Mobile Development",
      issued: "2025-01",
      certificate: {
        src: bangkitDistinction,
        alt: "Bangkit Academy certificate of completion with distinction, issued to Muhammad Azka Naufal"
      }
    },
    {
      id: "capstone",
      highlight: "Top 50",
      outOf: "of 644 projects",
      title: "Best product-based capstone",
      detail: "Our capstone was picked as one of the best on the product track.",
      track: "Product track",
      issued: "2025-01",
      certificate: {
        src: bangkitCapstone,
        alt: "Bangkit Academy certificate of achievement for a top 50 product-track capstone project, issued to Muhammad Azka Naufal"
      }
    }
  ];
</script>

<h1 class="wk-h1">Education</h1>
<div class="mt-wk-7 flex flex-col gap-wk-5 sm:flex-row sm:items-center sm:justify-between">
  <div>
    <p class="flex flex-wrap items-baseline gap-x-wk-3 gap-y-wk-1">
      <span class="text-wk-ink wk-h3">{education.university}</span>
      <span class="text-wk-ink-muted wk-small">{education.location}</span>
    </p>
    <p class="mt-wk-2 text-wk-ink wk-body">{education.degree} of {education.major}</p>
    <p class="mt-wk-1 text-wk-ink-muted wk-body">GPA {education.gpa}, {education.honors}</p>
  </div>
  <p class="text-wk-ink-muted wk-small sm:shrink-0 sm:text-right">
    <time datetime={education.start} class="whitespace-nowrap">{formatMonth(education.start)}</time> to
    <time datetime={education.end} class="whitespace-nowrap">{formatMonth(education.end)}</time>
  </p>
</div>

<section aria-labelledby="achievements-heading" class="mt-wk-8">
  <h2 id="achievements-heading" class="wk-h3">Achievements</h2>
  <p class="mt-wk-4 max-w-wk-measure text-wk-ink-muted wk-body">
    I earned both during Bangkit Academy 2024 Batch 2, a Google-led academy I joined while at university.
  </p>
  <ul class="mt-wk-5 grid gap-wk-5 md:grid-cols-2">
    {#each achievements as achievement, index (achievement.id)}
      <li class="flex flex-col overflow-hidden rounded-wk-lg bg-wk-surface-soft px-wk-6 pt-wk-6">
        <p class="wk-eyebrow text-wk-ink-muted">
          {achievement.track} · <time datetime={achievement.issued}>{formatMonth(achievement.issued)}</time>
        </p>
        <p class="mt-wk-5 wk-display text-wk-ink">{achievement.highlight}</p>
        <p class="text-wk-ink-muted wk-small">{achievement.outOf}</p>
        <h3 class="mt-wk-5 text-wk-ink wk-h4">{achievement.title}</h3>
        <p class="mt-wk-2 mb-wk-7 text-wk-ink-muted wk-body">{achievement.detail}</p>
        <a
          href={achievement.certificate.src.img.src}
          target="_blank"
          rel="external noopener"
          onclick={(event) => view(event, achievement.certificate)}
          class={[
            "mx-auto mt-auto -mb-wk-9 block w-11/12 overflow-hidden rounded-wk-md border border-wk-line wk-focus-ring",
            "transition duration-wk-settle ease-wk-calm motion-reduce:transition-none",
            "hover:-translate-y-wk-4 hover:rotate-0 focus-visible:-translate-y-wk-4 focus-visible:rotate-0",
            "data-lifted:-translate-y-wk-4 data-lifted:rotate-0",
            index % 2 ? "rotate-2" : "-rotate-2"
          ]}
        >
          <span class="sr-only">View certificate: {achievement.title}</span>
          <enhanced:img
            src={achievement.certificate.src}
            alt={achievement.certificate.alt}
            width="1600"
            height="1132"
            loading="lazy"
            class="h-auto w-full"
          />
        </a>
      </li>
    {/each}
  </ul>
</section>

<CertificateViewer bind:this={viewer} />
