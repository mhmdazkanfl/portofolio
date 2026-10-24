<script lang="ts">
  import BrandLogo from "#lib/components/BrandLogo.svelte";
  import ContributionHeatmap from "#lib/components/ContributionHeatmap.svelte";
  import type { ElsewhereProfile } from "#lib/constant.ts";

  let { profile }: { profile: ElsewhereProfile } = $props();
</script>

<span class={["relative flex justify-end bg-wk-surface-soft p-wk-3", profile.banner ? "aspect-4/1" : "h-wk-7"]}>
  {#if profile.banner}
    <enhanced:img
      src={profile.banner}
      alt=""
      width="800"
      height="200"
      loading="lazy"
      class="absolute inset-0 size-full object-cover"
    />
  {/if}
  <span class="relative h-fit rounded-wk-sm bg-wk-surface p-wk-1"><BrandLogo platform={profile.platform} /></span>
</span>
<span class="block px-wk-4 pb-wk-4">
  <enhanced:img
    src={profile.avatar}
    alt=""
    width="64"
    height="64"
    loading="lazy"
    class="relative -mt-wk-6 size-wk-8 rounded-wk-pill object-cover ring-4 ring-wk-surface"
  />
  <span class="mt-wk-3 block wk-label">{profile.name}</span>
  <span class="block text-wk-ink-muted wk-small">
    {[profile.handle, profile.location].filter(Boolean).join(" · ")}
  </span>
  {#if profile.bio}
    <span class="mt-wk-2 block wk-small">{profile.bio}</span>
  {/if}
  {#if profile.affiliation}
    <span class="block text-wk-ink-muted wk-small">{profile.affiliation}</span>
  {/if}
  {#if profile.tags}
    <span class="mt-wk-2 flex flex-wrap gap-wk-2">
      {#each profile.tags as tag, i (tag)}
        {#if i > 0}<span class="sr-only">, </span>{/if}
        <span class="rounded-wk-sm bg-wk-surface-soft px-wk-2 text-wk-ink-muted wk-small">{tag}</span>
      {/each}
    </span>
  {/if}
  {#if profile.stats}
    <span class="mt-wk-3 flex flex-wrap gap-x-wk-4 text-wk-ink-muted wk-small">
      {#each profile.stats as stat, i (stat.label)}
        {#if i > 0}<span class="sr-only">, </span>{/if}
        <span
          ><span class="text-wk-ink"
            >{typeof stat.value === "number" ? stat.value.toLocaleString("en") : stat.value}</span
          >
          {stat.label}</span
        >
      {/each}
    </span>
  {/if}
  {#if profile.contributions}
    <ContributionHeatmap contributions={profile.contributions} />
  {/if}
</span>
