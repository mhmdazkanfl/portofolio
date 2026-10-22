<script lang="ts">
  import ThemeToggleArt from "./ThemeToggleArt.svelte";
  import { getTheme, type ThemeName } from "#lib/context/theme.svelte.ts";

  type Props = {
    /** Switch only, no label, for tight spots like the tablet top bar. */
    compact?: boolean;
    class?: string;
  };

  let { compact = false, class: className }: Props = $props();

  const theme = getTheme();

  const labels: Record<ThemeName, string> = { light: "Light", dark: "Dark" };

  let next = $derived<ThemeName>(theme.current === "dark" ? "light" : "dark");
</script>

<button
  type="button"
  data-theme-switch
  aria-label="Theme: {labels[theme.current]}. Switch to {labels[next].toLowerCase()}."
  onclick={() => theme.toggle()}
  class={[
    "flex min-h-12 items-center gap-wk-3 rounded-wk-md text-wk-ink-muted wk-focus-ring wk-transition-colors hover:bg-wk-surface-soft hover:text-wk-ink",
    compact ? "px-wk-1" : "px-wk-4",
    className
  ]}
>
  <ThemeToggleArt />

  {#if !compact}
    <span class="wk-label">{labels[theme.current]}</span>
  {/if}
</button>
