<script lang="ts">
  import "../app.css";
  import { page } from "$app/state";
  import favicon from "#lib/assets/favicon.svg";
  import SiteBrand from "#lib/components/SiteBrand.svelte";
  import SiteHeader from "#lib/components/SiteHeader.svelte";
  import SiteNav from "#lib/components/SiteNav.svelte";
  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import WeatherChart from "#lib/components/WeatherChart.svelte";
  import PageLoading from "#lib/components/PageLoading.svelte";
  import { PageTransition, setPageTransition } from "#lib/context/page-transition.svelte.ts";
  import { Theme, setTheme } from "#lib/context/theme.svelte.ts";
  import { fade } from "svelte/transition";
  import { NAV_ITEMS, SITE_NAME } from "#lib/constant.ts";
  import { navIndex, settle } from "#lib/utils.ts";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();

  const theme = setTheme(new Theme());

  let content: HTMLElement | undefined;
  let sidebar: HTMLElement | undefined;
  let topBar: HTMLElement | undefined = $state();
  const transition = setPageTransition(
    new PageTransition({ content: () => content, sidebar: () => sidebar, topBar: () => topBar })
  );

  const pageLabel = $derived(NAV_ITEMS[navIndex(page.url.pathname)]?.label);

  $effect(() => {
    document.documentElement.dataset.theme = theme.current;
  });
</script>

<svelte:head>
  <title>{pageLabel ? `${pageLabel} · ${SITE_NAME}` : SITE_NAME}</title>
  <link rel="icon" href={favicon} />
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
