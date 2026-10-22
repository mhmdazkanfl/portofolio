<script lang="ts">
  import WindLine from "./WindLine.svelte";
  import { LOADING_LINES } from "#lib/constant.ts";
  import { cubicOut } from "svelte/easing";
  import { prefersReducedMotion } from "svelte/motion";
  import { fade } from "svelte/transition";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = HTMLAttributes<HTMLDivElement> & {
    /** What is loading, read out by screen readers ("Loading Education"). */
    label: string;
  };

  let { label, class: className, ...rest }: Props = $props();

  // Start somewhere new each time, then move on every `--wk-loading-line`.
  let index = $state(Math.floor(Math.random() * LOADING_LINES.length));
  const line = $derived(LOADING_LINES[index]);

  // 400ms matches `duration-wk-settle`; cubicOut is close to `ease-wk-calm`.
  const lineFade = $derived({ duration: prefersReducedMotion.current ? 0 : 400, easing: cubicOut });

  $effect(() => {
    const every = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--wk-loading-line"));
    const timer = setInterval(() => (index = (index + 1) % LOADING_LINES.length), every);
    return () => clearInterval(timer);
  });
</script>

<div class={["flex flex-col gap-wk-4", className]} {...rest}>
  <WindLine variant="loading" {label} class="w-wk-9" />

  <!-- Old and new lines share one cell, so they crossfade in place. Not live: only the label is announced. -->
  <div class="grid max-w-wk-measure">
    {#key line}
      <p transition:fade={lineFade} class="col-start-1 row-start-1 text-wk-ink-muted wk-body-italic">{line}</p>
    {/key}
  </div>
</div>
