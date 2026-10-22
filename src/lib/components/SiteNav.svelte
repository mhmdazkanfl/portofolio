<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = HTMLAttributes<HTMLElement> & {
    /** `pills` sits in a row; `stack` lists links top to bottom. */
    variant: "pills" | "stack";
    onnavigate?: () => void;
  };

  let { variant, onnavigate, ...rest }: Props = $props();

  const navItems = [
    { href: "/", label: "About me" },
    { href: "/education", label: "Education" },
    { href: "/experience", label: "Experience" },
    { href: "/project", label: "Project" }
  ] as const;

  function isActive(href: string) {
    const path = page.url.pathname;
    return href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
  }
</script>

<nav aria-label="Main" {...rest}>
  <ul class={["flex", variant === "pills" ? "items-center gap-wk-1" : "flex-col gap-wk-1"]}>
    {#each navItems as item (item.href)}
      {@const active = isActive(item.href)}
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
