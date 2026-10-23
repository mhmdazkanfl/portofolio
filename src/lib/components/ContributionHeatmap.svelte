<script lang="ts">
  import type { Contributions } from "#lib/constant.ts";

  let { contributions }: { contributions: Contributions } = $props();

  const HEAT = ["bg-wk-heat-0", "bg-wk-heat-1", "bg-wk-heat-2", "bg-wk-heat-3", "bg-wk-heat-4"] as const;
</script>

<span class="mt-wk-4 block text-wk-ink-muted wk-small">
  <span class="text-wk-ink">{contributions.total.toLocaleString("en")}</span> contributions in {contributions.year}
</span>
<span aria-hidden="true" class="mt-wk-2 grid auto-cols-fr grid-flow-col grid-rows-7 gap-wk-hairline">
  {#each contributions.days as level, day (day)}
    <span class={["aspect-square rounded-wk-cell", level === null ? "invisible" : HEAT[level]]}></span>
  {/each}
</span>
