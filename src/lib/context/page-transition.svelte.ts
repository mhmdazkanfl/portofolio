import { beforeNavigate, onNavigate } from "$app/navigation";
import { NAV_ITEMS, PILLS_QUERY } from "#lib/constant.ts";
import { navIndex } from "#lib/utils.ts";
import { createContext } from "svelte";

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

/** A nav-to-nav move: where it starts, where it goes, and how it looks. */
type Move = { label: string; direction: 1 | -1; reverse: boolean; motion: Motion };

/**
 * The page's lines: the children of its first element that holds more than one,
 * so a page wrapped in a single `<section>` still moves line by line.
 */
function linesOf(container: Element): Element[] {
  let el = container;
  while (el.children.length === 1) el = el.firstElementChild!;
  return [...el.children];
}

/** Motion values from the `--wk-page-shift*` tokens. Under reduced motion, nothing moves. */
function readMotion(): Motion {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string) => styles.getPropertyValue(name).trim();
  const ms = (name: string) => {
    const value = read(name);
    return value.endsWith("ms") ? parseFloat(value) : parseFloat(value) * 1000;
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const moving = (name: string) => (still ? 0 : ms(name));

  return {
    axis: matchMedia(PILLS_QUERY).matches ? "x" : "y",
    outDuration: moving("--wk-page-shift-out"),
    outStagger: moving("--wk-page-shift-out-stagger"),
    inDuration: moving("--wk-page-shift-in"),
    inStagger: moving("--wk-page-shift-in-stagger"),
    loadingDelay: ms("--wk-loading-delay"),
    easing: read("--ease-wk-calm"),
    distance: still ? "0rem" : read("--wk-page-shift-distance")
  };
}

/** A translate that sits `side` (-1 or 1) distances away along the axis. */
function offset({ axis, distance }: Motion, side: number) {
  const d = `calc(${side} * ${distance})`;
  return axis === "y" ? `0 ${d}` : `${d} 0`;
}

/**
 * Moving between nav pages, the current page's lines glide out and fade as soon as
 * a link is clicked, then the next page's lines glide in once it has loaded. Going
 * to a later nav item, content moves up (left on tablet), like scrolling down the
 * list; going to an earlier one, it moves down (right on tablet). Clicking again
 * mid-transition carries the lines on from where they are. If the next page is
 * still loading once the old one has left, `loading` names it so the layout can
 * show the loading wind line.
 *
 * Create during component setup.
 */
export class PageTransition {
  /** The nav label still loading once the old page has left, or null. */
  loading = $state<string | null>(null);

  #getContainer: () => Element | undefined;
  #running: Animation[] = [];
  /** The current move and its exit, which settles true once the old page has fully left. */
  #move: { id: number; plan: Move; exit: Promise<boolean> } | null = null;
  #nextId = 0;
  #loadingTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(getContainer: () => Element | undefined) {
    this.#getContainer = getContainer;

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
        // Cancelled: a newer click took over, or the navigation failed.
        () => false
      );
      this.#move = { id, plan, exit };

      // Once the old page has left, wait a moment before showing the loading line,
      // so quick loads never flash it.
      void exit.then((left) => {
        if (!left || this.#move?.id !== id) return;
        this.#loadingTimer = setTimeout(() => {
          if (this.#move?.id === id) this.loading = plan.label;
        }, plan.motion.loadingDelay);
      });

      // If the navigation fails, put the old page back.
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
    if (from < 0 || !label || from === to || !this.#getContainer()) return null;

    const motion = readMotion();
    // 1 when heading further down the nav: content leaves towards -1 and arrives from 1.
    const direction = to > from ? 1 : -1;
    // Scrolling up, the bottom line leads, so lines go in reverse order.
    const reverse = motion.axis === "y" && direction < 0;
    return { label, direction, reverse, motion };
  }

  #stopLoading() {
    clearTimeout(this.#loadingTimer);
    this.loading = null;
  }

  /**
   * Stop whatever is moving and, given a plan, send the shown lines out. Lines still
   * fully shown leave one after another; lines already on their way keep going at
   * once, taking only the time their remaining fade needs.
   */
  #leave(plan: Move | null) {
    const container = this.#getContainer();
    // Read where each line is before stopping the old animations, so the exit picks up from there.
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
      return line.animate([state, { opacity: 0, translate: offset(motion, -direction) }], {
        duration: motion.outDuration * state.opacity,
        delay,
        easing: motion.easing,
        fill: "forwards"
      });
    });
  }

  #arrive({ motion, direction, reverse }: Move) {
    const container = this.#getContainer();
    if (!container) return;
    const lines = linesOf(container);
    this.#running = lines.map((line, i) =>
      line.animate(
        [
          { opacity: 0, translate: offset(motion, direction) },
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
