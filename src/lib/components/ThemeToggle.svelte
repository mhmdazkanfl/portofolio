<script lang="ts">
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

  /** Angles for the sun's twelve rays. */
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);

  // The scene reads `data-theme` on <html>, which is set before first paint, so the switch starts in place and only animates on a click.
  const motion = "duration-wk-settle ease-wk-calm motion-reduce:transition-none";

  // The knob's eclipse: it slides while a shadow sweeps across it. The sun swaps for
  // the moon in the moment the shadow covers the disc, about a third of the way in.
  const morph = "duration-wk-morph ease-wk-calm motion-reduce:transition-none";
  const swap = "duration-wk-quick ease-wk-calm delay-125 motion-reduce:transition-none";
</script>

<button
  type="button"
  data-theme-switch
  aria-label="Theme: {labels[theme.current]}. Switch to {labels[next].toLowerCase()}."
  onclick={() => theme.toggle()}
  class={[
    "flex min-h-12 items-center gap-wk-3 rounded-wk-md text-wk-ink-muted wk-focus-ring transition-colors duration-wk-quick ease-wk-calm hover:bg-wk-surface-soft hover:text-wk-ink motion-reduce:transition-none",
    compact ? "px-wk-1" : "px-wk-4",
    className
  ]}
>
  <!-- Track: a recessed window onto the sky. -->
  <span aria-hidden="true" class="relative isolate flex shrink-0 overflow-hidden rounded-wk-pill p-wk-1">
    <!-- Scene, drawn at the track's own size (4.5rem by 2.5rem). -->
    <svg class="absolute inset-0 -z-10 size-full" viewBox="0 0 72 40" preserveAspectRatio="xMidYMid slice">
      <!-- Sky: day underneath, night fades in over it. -->
      <rect width="72" height="40" class="fill-wk-haze" />
      <rect
        width="72"
        height="40"
        class={["fill-wk-deep-sky opacity-0 transition-opacity in-data-[theme=dark]:opacity-100", motion]}
      />

      <!-- Day: clouds drift on the right, clear of the sun. At night they sink away. -->
      <g
        class={[
          "fill-wk-cloud transition-[translate,opacity] in-data-[theme=dark]:translate-y-wk-3 in-data-[theme=dark]:opacity-0",
          motion
        ]}
      >
        <circle cx="47" cy="9" r="2.4" />
        <circle cx="50.5" cy="7.4" r="3" />
        <circle cx="54" cy="9.2" r="2.2" />
        <rect x="45" y="9" width="11" height="2.6" rx="1.3" />
        <circle cx="63" cy="14.6" r="1.8" />
        <circle cx="65.6" cy="13.4" r="2.3" />
        <rect x="61.4" y="14.4" width="7" height="2" rx="1" />
      </g>

      <!-- Night: stars on the left, clear of the moon. -->
      <g
        class={[
          "origin-center scale-50 fill-wk-cloud opacity-0 transition-[scale,opacity] transform-fill in-data-[theme=dark]:scale-100 in-data-[theme=dark]:opacity-100",
          motion
        ]}
      >
        <circle cx="7" cy="7" r="0.8" />
        <circle cx="14" cy="13" r="0.6" opacity="0.7" />
        <circle cx="25" cy="5" r="0.7" />
        <circle cx="31" cy="12" r="0.5" opacity="0.6" />
        <circle cx="10" cy="17" r="0.5" opacity="0.6" />
        <path d="M19 7.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z" />
      </g>

      <!-- Landscape: back hill, a mixed row of trees, front ground. Dims at night. -->
      <g class={["transition-[filter] in-data-[theme=dark]:brightness-50 in-data-[theme=dark]:saturate-75", motion]}>
        <path d="M0 30C12 24 22 26 34 29s22-5 38-3v14H0z" class="fill-wk-switch-leaf-light" />

        <g class="fill-wk-switch-trunk">
          <rect x="12.5" y="29" width="1.2" height="7" />
          <rect x="19.4" y="30" width="1.2" height="6" />
          <rect x="33.4" y="29" width="1.2" height="7" />
          <rect x="49.4" y="30" width="1.2" height="6" />
          <rect x="56.4" y="29" width="1.2" height="7" />
          <rect x="63.4" y="29" width="1.2" height="7" />
        </g>

        <!-- Pines -->
        <g class="fill-wk-switch-leaf-deep">
          <path d="M6 20l4.5 9h-9zM6 24l5.5 11H.5z" />
          <path d="M42 15l5 10H37zM42 20l6 13H36z" />
          <path d="M70 19l4.5 9h-9zM70 23l5.5 12h-11z" />
        </g>
        <!-- Round trees in autumn -->
        <circle cx="13" cy="27" r="4.6" class="fill-wk-dawn" />
        <circle cx="50" cy="28.5" r="3.6" class="fill-wk-dawn" />
        <circle cx="64" cy="26" r="4.4" class="fill-wk-switch-sun" />
        <!-- Poplars and a full round tree -->
        <ellipse cx="20" cy="26" rx="2.6" ry="6" class="fill-wk-switch-leaf" />
        <ellipse cx="57" cy="24.5" rx="2.4" ry="6.5" class="fill-wk-switch-leaf" />
        <circle cx="34" cy="25.5" r="5" class="fill-wk-switch-leaf" />
        <!-- Bushes -->
        <g class="fill-wk-switch-leaf-deep">
          <circle cx="26" cy="34.5" r="2.8" />
          <circle cx="29" cy="33.6" r="3.2" />
          <circle cx="44.5" cy="35" r="2.6" />
        </g>

        <path d="M0 36c16-3 30-1 44 0s20-2 28-1v5H0z" class="fill-wk-switch-leaf" />
      </g>
    </svg>

    <!-- The inner shadow sits over the sky so the whole track reads as sunk in. -->
    <span class="absolute inset-0 -z-10 rounded-wk-pill inset-shadow-wk-well inset-ring inset-ring-wk-line"></span>

    <!-- Rail: the knob rests left by day and right by night. -->
    <span class="relative h-wk-6 w-wk-8">
      <span
        class={["absolute top-0 left-0 size-wk-6 transition-[translate] in-data-[theme=dark]:translate-x-wk-6", morph]}
      >
        <!-- Sun rays behind the disc. They shrink away first into night and return
             last into day, after the sun is back. -->
        <span
          class={[
            "absolute -inset-wk-2 transition-[rotate,scale,opacity] delay-250 in-data-[theme=dark]:scale-75 in-data-[theme=dark]:rotate-45 in-data-[theme=dark]:opacity-0 in-data-[theme=dark]:delay-0",
            motion
          ]}
        >
          <svg
            class="size-full fill-none stroke-wk-switch-sun"
            viewBox="0 0 48 48"
            stroke-width="2"
            stroke-linecap="round"
          >
            {#each rays as angle, i (angle)}
              <line x1="24" y1={i % 2 ? 3.5 : 2} x2="24" y2="6" transform="rotate({angle} 24 24)" />
            {/each}
          </svg>
        </span>

        <!-- Disc: the sun by day, the moon by night. -->
        <span
          class={[
            "relative block size-full overflow-hidden rounded-wk-pill bg-wk-switch-sun shadow-wk-raised ring-3 ring-transparent transition-[background-color,box-shadow] in-data-[theme=dark]:bg-wk-haze in-data-[theme=dark]:ring-wk-haze/15",
            swap
          ]}
        >
          <!-- Sun surface, only by day. -->
          <svg
            class={["absolute inset-0 size-full transition-opacity in-data-[theme=dark]:opacity-0", swap]}
            viewBox="0 0 32 32"
          >
            <!-- A bright core. -->
            <circle cx="14" cy="14" r="10" class="fill-wk-cloud" opacity="0.18" />
            <circle cx="13" cy="13" r="6" class="fill-wk-cloud" opacity="0.22" />
            <!-- The edge burns deeper orange, as the real sun's limb does. -->
            <circle cx="16" cy="16" r="14.5" class="fill-none stroke-wk-dawn" stroke-width="3" opacity="0.45" />
            <!-- Soft surface swirls. -->
            <g class="fill-none stroke-wk-cloud" stroke-width="0.9" stroke-linecap="round" opacity="0.4">
              <path d="M9 19c2 1.5 5 1.8 7.5.8" />
              <path d="M18 9.5c2 .3 3.8 1.6 4.6 3.4" />
              <path d="M20 21.5c1.2-.6 2.2-1.6 2.7-2.8" />
            </g>
            <!-- Sphere: lit edge upper left, warmer shade lower right. -->
            <path d="M5.46 28.04A16 16 0 1 1 28.04 5.46A16 16 0 0 0 5.46 28.04Z" class="fill-wk-cloud" opacity="0.4" />
            <path d="M25.71 3.29A16 16 0 1 1 3.29 25.71A16 16 0 0 0 25.71 3.29Z" class="fill-wk-dawn" opacity="0.45" />
          </svg>

          <!-- Moon surface, only at night. Light falls from the upper left. -->
          <svg
            class={["absolute inset-0 size-full opacity-0 transition-opacity in-data-[theme=dark]:opacity-100", swap]}
            viewBox="0 0 32 32"
          >
            <!-- Maria: the darker plains. -->
            <g class="fill-wk-slate-mist" opacity="0.35">
              <path d="M8 9c2-2 6-2.2 7.2-.2s-.2 4-2.2 5-5 1-6-1-1-2 1-3.8z" />
              <path d="M17 13c2-1 5.2-.2 6.2 1.8s-1 4.2-3 4.2-4-1-4.2-3 0-2 1-3z" />
              <path d="M10.6 19.2c1.5-1 4-.6 4.6 1s-1 3-2.6 3-3-1-3-2.2.4-1.3 1-1.8z" />
              <path d="M20 5.4c1.2-.6 3 0 3.2 1.2s-.8 2-2 2-2-.6-2-1.6.2-1.2.8-1.6z" />
            </g>

            <!-- Craters: a dark bowl with the moon's own colour offset inside, so the
               shadow sits on the upper-left rim. -->
            <g class="fill-wk-slate-mist" opacity="0.45">
              <circle cx="22" cy="23" r="2.4" />
              <circle cx="9" cy="23.5" r="1.5" />
              <circle cx="25.5" cy="10.5" r="1.3" />
              <circle cx="15" cy="27" r="1" />
              <circle cx="13" cy="5.5" r="0.9" />
              <circle cx="17.5" cy="20" r="0.8" />
            </g>
            <g class="fill-wk-haze">
              <circle cx="22.6" cy="23.6" r="1.8" />
              <circle cx="9.4" cy="23.9" r="1.1" />
              <circle cx="25.8" cy="10.8" r="0.95" />
              <circle cx="15.25" cy="27.25" r="0.7" />
              <circle cx="13.25" cy="5.75" r="0.6" />
              <circle cx="17.7" cy="20.2" r="0.55" />
            </g>

            <!-- Sphere: lit edge upper left, shadowed limb lower right. -->
            <path d="M5.46 28.04A16 16 0 1 1 28.04 5.46A16 16 0 0 0 5.46 28.04Z" class="fill-wk-cloud" opacity="0.45" />
            <path
              d="M25.71 3.29A16 16 0 1 1 3.29 25.71A16 16 0 0 0 25.71 3.29Z"
              class="fill-wk-deep-sky"
              opacity="0.3"
            />
          </svg>

          <!-- Eclipse shadow, wider than the disc so it covers it fully mid-sweep.
               It rests off to the left by day and off to the right by night. -->
          <span
            class={[
              "absolute -inset-wk-2 -translate-x-wk-7 rounded-wk-pill bg-wk-deep-sky transition-[translate] in-data-[theme=dark]:translate-x-wk-7",
              morph
            ]}
          ></span>
        </span>
      </span>
    </span>
  </span>

  {#if !compact}
    <span class="wk-label">{labels[theme.current]}</span>
  {/if}
</button>
