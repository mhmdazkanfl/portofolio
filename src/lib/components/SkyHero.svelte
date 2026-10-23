<script lang="ts">
  import type { Snippet } from "svelte";
  import AsciiScene from "./AsciiScene.svelte";
  import { LOCAL_TIME } from "#lib/constant.ts";
  import { hourIn } from "#lib/utils.ts";

  /** The page heading, set on the same row as the clock where the scene fades out. */
  let { children }: { children: Snippet } = $props();

  const { timeZone, place, zone } = LOCAL_TIME;
  const MINUTE_MS = 60_000;

  const timeFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  });
  const dateFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  let now = $state(new Date());

  let time = $derived(timeFormat.format(now));
  // Joined by hand because some engines put a comma after the weekday.
  let date = $derived(
    dateFormat
      .formatToParts(now)
      .filter((part) => part.type !== "literal")
      .map((part) => part.value)
      .join(" ")
  );
  let hour = $derived(hourIn(timeZone, now));

  $effect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const current = new Date();
      now = current;
      timer = setTimeout(tick, MINUTE_MS - (current.getTime() % MINUTE_MS));
    };
    tick();
    return () => clearTimeout(timer);
  });
</script>

<!-- Bleeds out of the page padding to fill the whole content column from the top edge; `main` is the container. -->
<div class="mx-[calc(50%-50cqw)] -mt-wk-7 h-wk-hero-compact md:h-wk-hero lg:-mt-wk-9">
  <AsciiScene {hour} class="size-full mask-b-from-55% mask-b-to-100%" />
</div>

<div class="relative -mt-wk-6 flex flex-wrap items-end justify-between gap-x-wk-6 gap-y-wk-4">
  {@render children()}

  <section aria-labelledby="sky-clock-place">
    <p id="sky-clock-place" class="wk-eyebrow text-wk-ink-muted">{place} · {zone}</p>
    <p class="mt-wk-2 flex flex-wrap items-baseline gap-x-wk-3">
      <time datetime={now.toISOString()} class="text-wk-ink tabular-nums wk-h3">{time}</time>
      <span class="text-wk-ink-muted wk-small">{date}</span>
    </p>
  </section>
</div>
