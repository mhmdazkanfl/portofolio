<script lang="ts">
  import SiteBrand from "./SiteBrand.svelte";
  import SiteNav from "./SiteNav.svelte";
  import ThemeToggle from "./ThemeToggle.svelte";
  import { slide } from "svelte/transition";
  import { settle } from "#lib/utils.ts";

  let { element = $bindable() }: { element?: HTMLElement } = $props();

  let menuOpen = $state(false);

  const bar =
    "col-start-1 row-start-1 h-0.5 w-wk-4 rounded-wk-pill bg-current transition-[translate,rotate,opacity] duration-wk-settle ease-wk-calm motion-reduce:transition-none";

  function closeMenu() {
    menuOpen = false;
  }
</script>

<svelte:window
  onkeydown={(event) => {
    if (event.key === "Escape") closeMenu();
  }}
  onpointerdown={(event) => {
    if (!(event.target instanceof Element)) return;
    if (!event.target.closest('#mobile-menu, [aria-controls="mobile-menu"]')) closeMenu();
  }}
/>

<header
  bind:this={element}
  class="sticky top-0 z-10 border-b border-wk-line bg-wk-surface in-data-page-enter:opacity-0 lg:hidden"
>
  <div class="mx-auto flex max-w-wk-page items-center justify-between gap-wk-4 px-wk-5 py-wk-3 md:px-wk-6">
    <SiteBrand onclick={closeMenu} />

    <div class="hidden items-center gap-wk-2 md:flex">
      <SiteNav variant="pills" />
      <ThemeToggle compact />
    </div>

    <button
      type="button"
      class="group flex size-12 items-center justify-center rounded-wk-md text-wk-ink wk-focus-ring wk-transition-colors hover:bg-wk-surface-soft md:hidden"
      aria-expanded={menuOpen}
      aria-controls="mobile-menu"
      aria-label={menuOpen ? "Close menu" : "Open menu"}
      onclick={() => (menuOpen = !menuOpen)}
    >
      <span class="grid size-6 place-items-center" aria-hidden="true">
        <span class={[bar, "-translate-y-wk-2 group-aria-expanded:translate-y-0 group-aria-expanded:rotate-45"]}></span>
        <span class={[bar, "group-aria-expanded:opacity-0"]}></span>
        <span class={[bar, "translate-y-wk-2 group-aria-expanded:translate-y-0 group-aria-expanded:-rotate-45"]}></span>
      </span>
    </button>
  </div>

  {#if menuOpen}
    <div
      id="mobile-menu"
      transition:slide={settle()}
      class="absolute inset-x-wk-4 top-full mt-wk-2 flex flex-col gap-wk-3 rounded-wk-lg bg-wk-surface p-wk-3 shadow-wk-float md:hidden"
    >
      <SiteNav variant="stack" onnavigate={closeMenu} />
      <hr class="border-wk-line" />
      <ThemeToggle class="w-full" />
    </div>
  {/if}
</header>
