<script lang="ts">
  import type { SVGAttributes } from "svelte/elements";

  type Props = SVGAttributes<SVGSVGElement> & {
    /** `divider` sits still between sections; `loading` breathes while something loads. */
    variant?: "divider" | "loading";
    /** What is loading, read out by screen readers ("Loading notes"). */
    label?: string;
    /** Adds the dawn dot, which spends the view's one dot outside the logo. */
    dot?: boolean;
  };

  let { variant = "divider", label = "Loading", dot = false, class: className, ...rest }: Props = $props();

  const loading = $derived(variant === "loading");
</script>

<!-- The symbol's wind line, its exact geometry from the logo, lifting toward the dawn. Set the width with a class. -->
<svg
  viewBox="-34 -26 64 44"
  role={loading ? "status" : "separator"}
  aria-label={loading ? label : undefined}
  aria-hidden={loading ? undefined : "true"}
  class={["block h-auto overflow-visible", className]}
  {...rest}
>
  <path
    d="M-30,14 C-12,14 -6,-8 8,-8 C16,-8 22,-2 22,5"
    pathLength="100"
    class={["fill-none stroke-wk-wind", loading && "breathing motion-reduce:opacity-60"]}
  />
  {#if dot}
    <circle cx="26" cy="-17" r="6.5" class="fill-wk-accent-dot" />
  {/if}
</svg>

<style>
  path {
    stroke-width: var(--wk-wind-stroke);
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  }

  /* A gust, a third of the line, travels along it in one slow breath. */
  @media (prefers-reduced-motion: no-preference) {
    .breathing {
      stroke-dasharray: 30 70;
      animation: breeze var(--wk-breath) ease-in-out infinite;
    }
  }

  @keyframes breeze {
    from {
      stroke-dashoffset: 100;
    }
    to {
      stroke-dashoffset: 0;
    }
  }
</style>
