<script lang="ts">
    import type { Pathname } from "$app/types";
    import { resolve } from "$app/paths";
    import { page } from "$app/state";
    import { getLocale, locales, localizeHref } from "$lib/paraglide/runtime";
    import "./layout.css";
    import favicon from "$lib/assets/favicon.svg";
    import { goto } from "$app/navigation";

    let { children } = $props();

    let selected = $state(getLocale());

    function handleChange() {
        goto(resolve(localizeHref(page.url.pathname, { locale: selected }) as Pathname));
    }

    function isActive(href: string) {
        return page.url.pathname === href;
    }
</script>

<svelte:head><link rel="icon" href={favicon} /></svelte:head>

<!-- <nav
        class="fixed top-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-6 rounded-full bg-white/35 px-4 py-2 shadow-md backdrop-blur"
    > -->

<div class="sticky top-0 z-50 flex items-center justify-center pt-3 pb-1">
    <nav class="flex items-center justify-center rounded-full border border-black/10 bg-white/35 backdrop-blur">
        <a href={resolve("/")} class={`m-1 rounded-full px-2 py-1 text-sm ${isActive("/") && "bg-sky-500 text-white"}`}
            >Profile</a
        >
        <a
            href={resolve("/experience")}
            class={`m-1 rounded-full px-2 py-1 text-sm ${isActive("/experience") && "bg-sky-500 text-white"}`}
            >Experience</a
        >
        <a
            href={resolve("/project")}
            class={`m-1 rounded-full px-2 py-1 text-sm ${isActive("/project") && "bg-sky-500 text-white"}`}>Project</a
        >
    </nav>

    <div class="absolute right-0 mr-2 rounded-full border border-black/10">
        <label for="locale" style:display="none">Select Language</label>

        <select
            id="locale"
            bind:value={selected}
            onchange={handleChange}
            class="rounded-full border-none bg-white/35 py-2 text-sm backdrop-blur"
        >
            {#each locales as locale (locale)}
                <option value={locale} class="text-sm">{locale}</option>
            {/each}
        </select>
    </div>
</div>

<main>
    {@render children()}
</main>
