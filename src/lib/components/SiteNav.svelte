<script lang="ts">
  import { resolve } from "$app/paths";
  import { navigating, page } from "$app/state";
  import { NAV_ITEMS } from "#lib/constant.ts";
  import { navIndex } from "#lib/utils.ts";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = HTMLAttributes<HTMLElement> & {
    /** `pills` sits in a row; `stack` lists links top to bottom. */
    variant: "pills" | "stack";
    onnavigate?: () => void;
  };

  let { variant, onnavigate, ...rest }: Props = $props();

  // Follow the link as soon as it's clicked, not once the page transition ends.
  const activeIndex = $derived(navIndex((navigating.to ?? page).url.pathname));
</script>

<nav aria-label="Main" {...rest}>
  <ul class={["flex", variant === "pills" ? "items-center gap-wk-1" : "flex-col gap-wk-1"]}>
    {#each NAV_ITEMS as item, i (item.href)}
      {@const active = i === activeIndex}
      <li>
        <a
          href={resolve(item.href)}
          aria-current={active ? "page" : undefined}
          onclick={onnavigate}
          class={[
            "flex min-h-12 items-center whitespace-nowrap wk-focus-ring transition-colors duration-wk-quick ease-wk-calm wk-label motion-reduce:transition-none",
            variant === "pills" ? "rounded-wk-pill px-wk-3" : "rounded-wk-md px-wk-4",
            active
              ? "bg-wk-surface-soft text-wk-link hover:bg-wk-surface-panel"
              : "text-wk-ink-muted hover:bg-wk-surface-soft hover:text-wk-ink"
          ]}
        >
          {item.label}
        </a>
      </li>
    {/each}
  </ul>
</nav>
