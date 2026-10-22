<script lang="ts">
  import SiteBrand from "./SiteBrand.svelte";
  import SiteNav from "./SiteNav.svelte";
  import ThemeToggle from "./ThemeToggle.svelte";

  let menuOpen = $state(false);

  function closeMenu() {
    menuOpen = false;
  }
</script>

<svelte:window
  onkeydown={(event) => {
    if (event.key === "Escape") closeMenu();
  }}
/>

<!-- Mobile and tablet top bar. Mobile folds the links into a menu. -->
<header class="sticky top-0 z-10 border-b border-wk-line bg-wk-surface lg:hidden">
  <div class="mx-auto flex max-w-wk-page items-center justify-between gap-wk-4 px-wk-5 py-wk-3 md:px-wk-6">
    <SiteBrand onclick={closeMenu} />

    <div class="hidden items-center gap-wk-2 md:flex">
      <SiteNav variant="pills" />
      <ThemeToggle compact />
    </div>

    <button
      type="button"
      class="flex size-12 items-center justify-center rounded-wk-md text-wk-ink wk-focus-ring transition-colors duration-wk-quick ease-wk-calm hover:bg-wk-surface-soft motion-reduce:transition-none md:hidden"
      aria-expanded={menuOpen}
      aria-controls="mobile-menu"
      aria-label={menuOpen ? "Close menu" : "Open menu"}
      onclick={() => (menuOpen = !menuOpen)}
    >
      <svg
        class="size-6"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        {#if menuOpen}
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        {:else}
          <path d="M4 5h16" />
          <path d="M4 12h16" />
          <path d="M4 19h16" />
        {/if}
      </svg>
    </button>
  </div>

  {#if menuOpen}
    <div
      id="mobile-menu"
      class="absolute inset-x-wk-4 top-full mt-wk-2 flex flex-col gap-wk-3 rounded-wk-lg bg-wk-surface p-wk-3 shadow-wk-float md:hidden"
    >
      <SiteNav variant="stack" onnavigate={closeMenu} />
      <hr class="border-wk-line" />
      <ThemeToggle class="w-full" />
    </div>
  {/if}
</header>
