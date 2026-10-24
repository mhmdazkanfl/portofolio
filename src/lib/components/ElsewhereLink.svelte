<script lang="ts">
  import BrandLogo from "#lib/components/BrandLogo.svelte";
  import ProfileCard from "#lib/components/ProfileCard.svelte";
  import type { ElsewhereProfile } from "#lib/constant.ts";
  import { tokenMs } from "#lib/utils.ts";

  let { profile }: { profile: ElsewhereProfile } = $props();

  const cardId = $props.id();
  let open = $state(false);
  let below = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  /** Waits one settle beat on hover, so sweeping the pointer across the row doesn't flash every card. */
  function showSoon(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    clearTimeout(timer);
    timer = setTimeout(() => (open = true), tokenMs("--wk-settle"));
  }

  function hide() {
    clearTimeout(timer);
    open = false;
  }

  /**
   * Opens the card above its button, or below when the top would leave the screen and there is more room below.
   * Lines it up with the button, then slides it sideways if it would cross the page gutter.
   */
  function keepInView(card: HTMLElement) {
    if (!open) return;
    const gutter = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const button = card.parentElement!.getBoundingClientRect();
    below = button.top - card.offsetHeight < gutter && innerHeight - button.bottom > button.top;
    card.style.setProperty("--shift", "0px");
    const { left, right } = card.getBoundingClientRect();
    const edge = document.documentElement.clientWidth - gutter;
    card.style.setProperty("--shift", `${Math.max(gutter - left, 0) + Math.min(edge - right, 0)}px`);
  }
</script>

<svelte:window onkeydown={(event) => event.key === "Escape" && hide()} />

<span role="group" class="relative inline-flex" onpointerenter={showSoon} onpointerleave={hide}>
  <a
    href={profile.href}
    target="_blank"
    rel="me external noopener noreferrer"
    aria-describedby={cardId}
    onfocus={(event) => event.currentTarget.matches(":focus-visible") && (open = true)}
    onblur={hide}
    class="inline-flex min-h-12 items-center gap-wk-3 rounded-wk-md bg-wk-surface-soft px-wk-5 text-wk-ink wk-focus-ring wk-transition-colors wk-label hover:bg-wk-surface-panel"
  >
    <BrandLogo platform={profile.platform} />
    {profile.label}
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="-ml-wk-1 size-wk-icon shrink-0 fill-none stroke-wk-ink-muted stroke-2"
    >
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
    <span class="sr-only">(opens in a new tab)</span>
  </a>
  <span
    {@attach keepInView}
    hidden={!open}
    class={[
      "absolute left-0 z-10 translate-x-(--shift) transition-[opacity,display] transition-discrete duration-wk-settle ease-wk-calm motion-reduce:transition-none starting:opacity-0",
      below ? "top-full pt-wk-2" : "bottom-full pb-wk-2"
    ]}
  >
    <span
      id={cardId}
      class="block w-wk-card overflow-hidden rounded-wk-lg border border-wk-line bg-wk-surface text-wk-ink shadow-wk-float"
    >
      <ProfileCard {profile} />
    </span>
  </span>
</span>
