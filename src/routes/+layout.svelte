<script lang="ts">
  import "../app.css";
  import favicon from "#lib/assets/favicon.svg";
  import SiteBrand from "#lib/components/SiteBrand.svelte";
  import SiteHeader from "#lib/components/SiteHeader.svelte";
  import SiteNav from "#lib/components/SiteNav.svelte";
  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import PageLoading from "#lib/components/PageLoading.svelte";
  import { PageTransition, setPageTransition } from "#lib/context/page-transition.svelte.ts";
  import { Theme, setTheme } from "#lib/context/theme.svelte.ts";
  import { cubicOut } from "svelte/easing";
  import { prefersReducedMotion } from "svelte/motion";
  import { fade } from "svelte/transition";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();

  const theme = setTheme(new Theme());

  let content: HTMLElement | undefined;
  const transition = setPageTransition(new PageTransition(() => content));

  // 400ms matches `duration-wk-settle`; cubicOut is close to `ease-wk-calm`.
  const loadingFade = $derived({ duration: prefersReducedMotion.current ? 0 : 400, easing: cubicOut });

  $effect(() => {
    document.documentElement.dataset.theme = theme.current;
  });
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

<div class="min-h-dvh bg-wk-surface text-wk-ink lg:grid lg:grid-cols-[16rem_1fr]">
  <SiteHeader />

  <!-- Desktop: sticky sidebar. -->
  <aside class="sticky top-0 hidden h-dvh flex-col gap-wk-7 border-r border-wk-line px-wk-5 py-wk-8 lg:flex">
    <SiteBrand />
    <SiteNav variant="stack" />
    <ThemeToggle class="mt-auto w-full" />
  </aside>

  <main class="mx-auto grid w-full max-w-wk-page content-start px-wk-5 py-wk-7 md:px-wk-6 lg:px-wk-8 lg:py-wk-9">
    <!-- The page and its loading line share one grid cell, so the line sits where the page will appear. -->
    <div bind:this={content} class="col-start-1 row-start-1 min-w-0">
      {@render children()}
    </div>

    {#if transition.loading}
      <div transition:fade={loadingFade} class="col-start-1 row-start-1 self-start">
        <PageLoading label="Loading {transition.loading}" />
      </div>
    {/if}
  </main>
</div>
