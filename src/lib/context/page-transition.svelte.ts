import { beforeNavigate, onNavigate } from "$app/navigation";
import { NAV_ITEMS } from "#lib/constant.ts";
import { navIndex, tokenMs } from "#lib/utils.ts";
import { createContext, onMount } from "svelte";
import { prefersReducedMotion } from "svelte/motion";

type Motion = {
  axis: "x" | "y";
  outDuration: number;
  outStagger: number;
  inDuration: number;
  inStagger: number;
  loadingDelay: number;
  easing: string;
  distance: string;
};

type Move = { label: string; direction: 1 | -1; reverse: boolean; motion: Motion };

type Parts = {
  content: () => Element | undefined;
  sidebar: () => Element | undefined;
  topBar: () => Element | undefined;
};

type Step = { line: Element; from: string; delay: number };

function linesOf(container: Element): Element[] {
  let el = container;
  while (el.children.length === 1) el = el.firstElementChild!;
  return [...el.children];
}

function readMotion(): Motion {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string) => styles.getPropertyValue(name).trim();
  const ms = (name: string) => tokenMs(name, styles);
  const still = prefersReducedMotion.current;
  const moving = (name: string) => (still ? 0 : ms(name));

  return {
    axis: read("--wk-page-shift-axis") === "x" ? "x" : "y",
    outDuration: moving("--wk-page-shift-out"),
    outStagger: moving("--wk-page-shift-out-stagger"),
    inDuration: moving("--wk-page-shift-in"),
    inStagger: moving("--wk-page-shift-in-stagger"),
    loadingDelay: ms("--wk-loading-delay"),
    easing: read("--ease-wk-calm"),
    distance: still ? "0rem" : read("--wk-page-shift-distance")
  };
}

function offset(axis: Motion["axis"], distance: string, side: number) {
  const d = `calc(${side} * ${distance})`;
  return axis === "y" ? `0 ${d}` : `${d} 0`;
}

function shown(el: Element | undefined): el is Element {
  return !!el && getComputedStyle(el).display !== "none";
}

/** The sidebar slides in from the left; halfway through, the top bar and content lines drop in, top to bottom. */
function entrance(motion: Motion, content: Element, sidebar: Element | undefined, topBar: Element | undefined): Step[] {
  const { inDuration, inStagger, distance } = motion;
  const side = shown(sidebar) ? [{ line: sidebar, from: offset("x", distance, -1), delay: 0 }] : [];
  const start = side.length ? inDuration / 2 : 0;
  const column = [...(shown(topBar) ? [topBar] : []), ...linesOf(content)].map((line, i) => ({
    line,
    from: offset("y", distance, -1),
    delay: start + i * inStagger
  }));
  return [...side, ...column];
}

/**
 * Moving between nav pages, the current page's lines glide out and fade as soon as
 * a link is clicked, then the next page's lines glide in once it has loaded. Going
 * to a later nav item, content moves up (left on tablet), like scrolling down the
 * list; going to an earlier one, it moves down (right on tablet). Clicking again
 * mid-transition carries the lines on from where they are. If the next page is
 * still loading once the old one has left, `loading` names it so the layout can
 * show the loading wind line. On a fresh load, the sidebar slides in from the left,
 * then the top bar and content lines drop in from above, top to bottom.
 *
 * Create during component setup.
 */
export class PageTransition {
  /** The nav label still loading once the old page has left, or null. */
  loading = $state<string | null>(null);

  #parts: Parts;
  #running: Animation[] = [];
  #move: { id: number; plan: Move; exit: Promise<boolean> } | null = null;
  #nextId = 0;
  #loadingTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(parts: Parts) {
    this.#parts = parts;

    onMount(() => this.#enter());

    beforeNavigate((navigation) => {
      if (navigation.willUnload) return;
      const plan = this.#plan(navigation.from?.url.pathname, navigation.to?.url.pathname);
      this.#stopLoading();
      this.#move = null;
      this.#leave(plan);
      if (!plan) return;

      const id = ++this.#nextId;
      const exit = Promise.all(this.#running.map((animation) => animation.finished)).then(
        () => true,
        () => false
      );
      this.#move = { id, plan, exit };

      void exit.then((left) => {
        if (!left || this.#move?.id !== id) return;
        this.#loadingTimer = setTimeout(() => {
          if (this.#move?.id === id) this.loading = plan.label;
        }, plan.motion.loadingDelay);
      });

      navigation.complete.catch(() => {
        if (this.#move?.id !== id) return;
        this.#stopLoading();
        this.#move = null;
        for (const animation of this.#running) animation.cancel();
        this.#running = [];
      });
    });

    onNavigate(async () => {
      const move = this.#move;
      if (!move) return;
      const left = await move.exit;
      if (!left || this.#move?.id !== move.id) return;

      this.#stopLoading();
      this.#move = null;
      return () => this.#arrive(move.plan);
    });
  }

  #plan(fromPath = "", toPath = ""): Move | null {
    const from = navIndex(fromPath);
    const to = navIndex(toPath);
    const label = NAV_ITEMS[to]?.label;
    if (from < 0 || !label || from === to || !this.#parts.content()) return null;

    const motion = readMotion();
    const direction = to > from ? 1 : -1;
    const reverse = motion.axis === "y" && direction < 0;
    return { label, direction, reverse, motion };
  }

  #enter() {
    const root = document.documentElement;
    const content = this.#parts.content();
    if (root.dataset.pageEnter === undefined || !content) return;

    const motion = readMotion();
    const steps = entrance(motion, content, this.#parts.sidebar(), this.#parts.topBar());
    const lines: Animation[] = [];
    for (const { line, from, delay } of steps) {
      const animation = line.animate(
        [
          { opacity: 0, translate: from },
          { opacity: 1, translate: "0 0" }
        ],
        { duration: motion.inDuration, delay, easing: motion.easing, fill: "backwards" }
      );
      // Only content lines hand off to a nav click; the chrome finishes its own glide.
      if (content.contains(line)) lines.push(animation);
    }
    // The backwards fill now holds every part hidden, so dropping the attribute in
    // this same turn hands over without a painted frame of visible content.
    delete root.dataset.pageEnter;
    this.#running = lines;
  }

  #stopLoading() {
    clearTimeout(this.#loadingTimer);
    this.loading = null;
  }

  #leave(plan: Move | null) {
    const container = this.#parts.content();
    const current = (container ? linesOf(container) : []).map((line) => {
      const { opacity, translate } = getComputedStyle(line);
      return { line, state: { opacity: Number(opacity), translate } };
    });
    for (const animation of this.#running) animation.cancel();
    this.#running = [];
    if (!plan) return;

    const { motion, direction, reverse } = plan;
    const queue = current.filter(({ state }) => state.opacity >= 1).length;
    let queued = 0;
    this.#running = current.map(({ line, state }) => {
      const fresh = state.opacity >= 1;
      const position = fresh ? queued++ : 0;
      const delay = fresh ? (reverse ? queue - 1 - position : position) * motion.outStagger : 0;
      return line.animate([state, { opacity: 0, translate: offset(motion.axis, motion.distance, -direction) }], {
        duration: motion.outDuration * state.opacity,
        delay,
        easing: motion.easing,
        fill: "forwards"
      });
    });
  }

  #arrive({ motion, direction, reverse }: Move) {
    const container = this.#parts.content();
    if (!container) return;
    const lines = linesOf(container);
    this.#running = lines.map((line, i) =>
      line.animate(
        [
          { opacity: 0, translate: offset(motion.axis, motion.distance, direction) },
          { opacity: 1, translate: "0 0" }
        ],
        {
          duration: motion.inDuration,
          delay: (reverse ? lines.length - 1 - i : i) * motion.inStagger,
          easing: motion.easing,
          fill: "backwards"
        }
      )
    );
  }
}

export const [getPageTransition, setPageTransition] = createContext<PageTransition>();
