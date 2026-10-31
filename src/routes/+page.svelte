<script lang="ts">
  import { resolve } from "$app/paths";
  import ElsewhereLink from "#lib/components/ElsewhereLink.svelte";
  import SkyHero from "#lib/components/SkyHero.svelte";
  import { ELSEWHERE_PROFILES, EMAIL } from "#lib/constant.ts";
</script>

<SkyHero>
  <h1 class="wk-h1">About me</h1>
</SkyHero>
<p class="mt-wk-5 max-w-wk-measure text-wk-ink-muted wk-body">
  Hello, I'm <span class="text-wk-ink">Muhammad Azka Naufal</span>. I'm a
  <span class="text-wk-ink">software engineer</span> and a recent
  <span class="text-wk-ink">cum laude graduate</span> of the
  <a
    href={resolve("/education")}
    class="rounded-wk-sm text-wk-link underline underline-offset-4 wk-focus-ring wk-transition-colors hover:text-wk-link-hover"
    >University of Lampung</a
  >. I work across
  <span class="text-wk-ink">frontend, backend, Android, DevOps, and infrastructure engineer</span>. I care deeply about
  <span class="text-wk-ink">performance and code quality</span>. Outside of work, I like
  <span class="text-wk-ink">reverse engineering</span>, tinkering with <span class="text-wk-ink">electronics</span>, and
  <span class="text-wk-ink">reading</span>. I like exploring new technologies and trying new things, and I'm used to
  learning independently to improve my technical skills.
</p>
<p class="mt-wk-4 max-w-wk-measure text-wk-ink-muted wk-body-italic">Design is the part I'm still working on.</p>
<p class="mt-wk-4 max-w-wk-measure text-wk-ink-muted wk-body">
  Got something in mind?
  <a
    href="mailto:{EMAIL}"
    class="rounded-wk-sm text-wk-link underline underline-offset-4 wk-focus-ring wk-transition-colors hover:text-wk-link-hover"
    >Work with me</a
  >.
</p>

<section aria-labelledby="elsewhere-heading" class="mt-wk-8">
  <h2 id="elsewhere-heading" class="wk-h3">My presence elsewhere</h2>
  <ul class="mt-wk-5 flex flex-wrap gap-wk-3">
    {#each ELSEWHERE_PROFILES as profile (profile.platform)}
      <li>
        <ElsewhereLink {profile} />
      </li>
    {/each}
  </ul>
</section>
