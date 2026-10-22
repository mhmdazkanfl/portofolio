<script lang="ts">
  import "../app.css";
  import favicon from "#lib/assets/favicon.svg";
  import SiteBrand from "#lib/components/SiteBrand.svelte";
  import SiteHeader from "#lib/components/SiteHeader.svelte";
  import SiteNav from "#lib/components/SiteNav.svelte";
  import ThemeToggle from "#lib/components/ThemeToggle.svelte";
  import { Theme, setTheme } from "#lib/context/theme.svelte.ts";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();

  const theme = setTheme(new Theme());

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

  <main class="mx-auto w-full max-w-wk-page px-wk-5 py-wk-7 md:px-wk-6 lg:px-wk-8 lg:py-wk-9">
    {@render children()}
  </main>
</div>
