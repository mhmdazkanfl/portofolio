<script module lang="ts">
  import instagram from "#lib/assets/icons/brands/instagram.svg";
  import linkedin from "#lib/assets/icons/brands/linkedin.svg";
  import facebook from "#lib/assets/icons/brands/facebook.svg";
  import github from "#lib/assets/icons/brands/github.svg";
  import threads from "#lib/assets/icons/brands/threads.svg";
  import type { Platform } from "#lib/constant.ts";

  const LOGOS: Record<Platform, string> = { instagram, linkedin, facebook, github, threads };
</script>

<script lang="ts">
  let { platform }: { platform: Platform } = $props();
</script>

<img src={LOGOS[platform]} alt="" aria-hidden="true" class="size-wk-icon shrink-0" />
