<script lang="ts">
  import "../app.css";
  import { page } from "$app/state";
  import SiteBrand from "#lib/components/SiteBrand.svelte";
  import SiteHeader from "#lib/components/SiteHeader.svelte";
  import SiteNav from "#lib/components/SiteNav.svelte";
  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import WeatherChart from "#lib/components/WeatherChart.svelte";
  import PageLoading from "#lib/components/PageLoading.svelte";
  import { PageTransition, setPageTransition } from "#lib/context/page-transition.svelte.ts";
  import { Theme, setTheme } from "#lib/context/theme.svelte.ts";
  import { fade } from "svelte/transition";
  import { PUBLIC_SITE_URL } from "$app/env/public";
  import { metadataFor, SITE_NAME } from "#lib/seo.ts";
  import { settle } from "#lib/utils.ts";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();

  const theme = setTheme(new Theme());

  let content: HTMLElement | undefined;
  let sidebar: HTMLElement | undefined;
  let topBar: HTMLElement | undefined = $state();
  const transition = setPageTransition(
    new PageTransition({ content: () => content, sidebar: () => sidebar, topBar: () => topBar })
  );

  const metadata = $derived(
    metadataFor({
      pathname: page.url.pathname,
      status: page.status,
      failed: page.error !== null,
      origin: PUBLIC_SITE_URL
    })
  );

  $effect(() => {
    document.documentElement.dataset.theme = theme.current;
  });
</script>

<svelte:head>
  <title>{metadata.title}</title>
  <meta name="description" content={metadata.description} />
  <meta name="robots" content={metadata.robots} />
  {#if metadata.kind === "public"}
    <link rel="canonical" href={metadata.canonical} />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content={SITE_NAME} />
    <meta property="og:title" content={metadata.title} />
    <meta property="og:description" content={metadata.description} />
    <meta property="og:url" content={metadata.canonical} />
    <meta property="og:image" content={metadata.image} />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="512" />
    <meta property="og:image:height" content="512" />
    <meta property="og:image:alt" content="mhmdazkanfl site icon" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content={metadata.title} />
    <meta name="twitter:description" content={metadata.description} />
    <meta name="twitter:image" content={metadata.image} />
    <meta name="twitter:image:alt" content="mhmdazkanfl site icon" />
  {/if}
</svelte:head>

<WeatherChart />

<div class="min-h-dvh text-wk-ink lg:grid lg:grid-cols-[16rem_1fr]">
  <SiteHeader bind:element={topBar} />

  <aside
    bind:this={sidebar}
    class="sticky top-0 hidden h-dvh flex-col gap-wk-7 border-r border-wk-line px-wk-5 py-wk-8 in-data-page-enter:opacity-0 lg:flex"
  >
    <SiteBrand />
    <SiteNav variant="stack" />
    <ThemeToggle class="mt-auto w-full" />
  </aside>

  <!-- A size container, so a page can bleed a full-width section out of the padded column. -->
  <main class="@container min-w-0 overflow-x-clip">
    <div class="mx-auto grid w-full max-w-wk-page content-start px-wk-5 py-wk-7 md:px-wk-6 lg:px-wk-8 lg:py-wk-9">
      <div bind:this={content} class="col-start-1 row-start-1 min-w-0 in-data-page-enter:opacity-0">
        {@render children()}
      </div>

      {#if transition.loading}
        <div transition:fade={settle()} class="col-start-1 row-start-1 self-start">
          <PageLoading label="Loading {transition.loading}" />
        </div>
      {/if}
    </div>
  </main>
</div>
