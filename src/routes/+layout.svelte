<script lang="ts">
    import { resolve } from "$app/paths";
    import { page } from "$app/state";
    import { getLocale, locales, localizeHref, setLocale, type Locale } from "$lib/paraglide/runtime";
    import "./layout.css";
    import favicon from "$lib/assets/favicon.svg";
    import { type Pathname } from "$app/types";

    const navItems = [
        { href: "/", label: "Profile" },
        { href: "/experience", label: "Experience" },
        { href: "/project", label: "Project" },
        { href: "/system-design", label: "System Design" }
    ] as const;

    let { children } = $props();
    let selected: Locale = $state(getLocale());

    function normalizePath(path: string) {
        if (path !== "/" && path.endsWith("/")) {
            return path.slice(0, -1);
        }

        return path;
    }

    function isActive(href: string) {
        const current = normalizePath(page.url.pathname);
        const target = normalizePath(localizeHref(href));

        if (href === "/") {
            return current === target;
        }

        return current === target || current.startsWith(`${target}/`);
    }
</script>

<svelte:head
    ><link
        rel="icon"
        href={favicon}
    /></svelte:head
>

<div
    class="min-h-dvh
       bg-[#f5f5f3]
       bg-[linear-gradient(to_right,rgba(60,65,75,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(60,65,75,0.045)_1px,transparent_1px)] bg-size-[32px_32px]"
>
    <div class="sticky top-0 z-50 flex items-center justify-center pt-3 pb-1">
        <nav class="flex items-center justify-center rounded-full border border-black/10 bg-white/35 backdrop-blur">
            {#each navItems as item (item)}
                <a
                    href={resolve(localizeHref(item.href) as Pathname)}
                    class={["m-1 rounded-full px-2 py-1 text-sm", isActive(item.href) && "bg-sky-500 text-white"]}
                    >{item.label}</a
                >
            {/each}
        </nav>

        <div class="absolute right-0 mr-2 rounded-full border border-black/10">
            <label
                for="locale"
                style:display="none">Select Language</label
            >

            <select
                id="locale"
                bind:value={selected}
                onchange={({ currentTarget }) => {
                    setLocale(currentTarget.value as Locale);
                }}
                class="locale-switcher rounded-full border-none bg-white/35 py-2 text-sm backdrop-blur"
                aria-label="Languages"
            >
                {#each locales as locale (locale)}
                    <option
                        value={locale}
                        class="text-sm">{locale.toUpperCase()}</option
                    >
                {/each}
            </select>
        </div>
    </div>

    <main>
        {@render children()}
    </main>
</div>
