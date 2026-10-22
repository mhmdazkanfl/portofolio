<script lang="ts">
  import { resolve } from "$app/paths";
  import { SITE_NAME } from "#lib/constant.ts";

  let { onclick }: { onclick?: () => void } = $props();
</script>

<a
  href={resolve("/")}
  class="group flex items-center gap-wk-2 rounded-wk-sm text-wk-ink wk-focus-ring wk-transition-colors wk-h4 hover:text-wk-link-hover"
  {onclick}
>
  {SITE_NAME}
  <span
    aria-hidden="true"
    class="size-wk-2 rounded-wk-pill bg-wk-accent-dot transition-transform duration-wk-settle ease-wk-calm group-hover:translate-x-wk-1 motion-reduce:transition-none"
  ></span>
</a>
