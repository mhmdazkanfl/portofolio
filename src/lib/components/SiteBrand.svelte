<script lang="ts">
  import { resolve } from "$app/paths";

  let { onclick }: { onclick?: () => void } = $props();
</script>

<a
  href={resolve("/")}
  class="group flex items-center gap-wk-2 rounded-wk-sm text-wk-ink wk-focus-ring transition-colors duration-wk-quick ease-wk-calm wk-h4 hover:text-wk-link-hover motion-reduce:transition-none"
  {onclick}
>
  mhmdazkanfl
  <span
    aria-hidden="true"
    class="size-wk-2 rounded-wk-pill bg-wk-accent-dot transition-transform duration-wk-settle ease-wk-calm group-hover:translate-x-wk-1 motion-reduce:transition-none"
  ></span>
</a>
