<script lang="ts">
  import { tick } from "svelte";
  import { prefersReducedMotion } from "svelte/motion";
  import { tokenMs } from "#lib/utils.ts";

  /** `keyboard` is true when the thumbnail was opened from the keyboard, so focus goes back to it on close. */
  type Shown = { src: string; alt: string; origin: HTMLElement; keyboard: boolean };

  let dialog = $state<HTMLDialogElement>();
  let image = $state<HTMLImageElement>();
  let closeButton = $state<HTMLButtonElement>();
  let shown = $state<Shown | null>(null);
  let closing = false;
  let running: Animation[] = [];

  /**
   * How long the image keeps the thumbnail's pose after a close lands. The dialog closes inside this
   * tail, while the image's animation still runs: Chromium can paint a `clip-path` animation unclipped
   * for one frame as it finishes.
   */
  const HOLD_MS = 100;

  /**
   * Grows the certificate out of `origin`, the thumbnail that was clicked, and darkens the page behind it.
   * While it is out, `origin` carries `data-lifted`, so the page can hold it in its hover pose for the
   * certificate to land on before it settles.
   */
  export async function open(origin: HTMLElement, src: string, alt: string) {
    if (shown) return;
    shown = { src, alt, origin, keyboard: origin.matches(":focus-visible") };
    await tick();
    dialog!.showModal();
    origin.style.visibility = "hidden";
    origin.dataset.lifted = "";
    // A close during the open cancels it.
    fly(false).catch(() => {});
  }

  async function close() {
    if (!shown || closing) return;
    closing = true;
    await fly(true);
    shown.origin.style.visibility = "";
    dialog!.close();
  }

  /** Puts the thumbnail back. Also runs when the browser closes the dialog itself, skipping the animation. */
  function reset() {
    if (!shown) return;
    for (const animation of running) animation.cancel();
    running = [];
    shown.origin.style.visibility = "";
    delete shown.origin.dataset.lifted;
    // A focused thumbnail straightens and lifts, which would make it jump after a mouse close.
    if (shown.keyboard) shown.origin.focus({ preventScroll: true });
    else shown.origin.blur();
    shown = null;
    closing = false;
  }

  /** Moves the image between the thumbnail's spot, tilt, and size and its centred place in the dialog. */
  async function fly(back: boolean) {
    const { origin } = shown!;
    // How far the open got, so a close during it turns around there. The image is measured at rest.
    const elapsed = Number(running[0]?.currentTime ?? 0);
    for (const animation of running) animation.cancel();
    const styles = getComputedStyle(document.documentElement);
    const from = origin.getBoundingClientRect();
    const to = image!.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const tilt = parseFloat(getComputedStyle(origin).rotate) || 0;
    const scale = origin.offsetWidth / image!.offsetWidth;
    // The card clips the thumbnail's lower part, so the flying copy starts clipped at the card's edge too.
    const card = origin.parentElement!.getBoundingClientRect();
    const top = from.top + from.height / 2 - origin.offsetHeight / 2;
    const tucked = Math.min(Math.max((top + origin.offsetHeight - card.bottom) / origin.offsetHeight, 0), 1);
    const rem = parseFloat(styles.fontSize);
    const startRadius = (parseFloat(styles.getPropertyValue("--radius-wk-md")) * rem) / scale;
    const endRadius = parseFloat(styles.getPropertyValue("--radius-wk-lg")) * rem;
    const duration = prefersReducedMotion.current ? 0 : tokenMs("--wk-morph", styles);
    const easing = styles.getPropertyValue("--ease-wk-calm").trim();
    const timing: KeyframeAnimationOptions = { duration, easing, direction: back ? "reverse" : "normal", fill: "both" };
    const thumbnail = {
      transform: `translate(${dx}px, ${dy}px) rotate(${tilt}deg) scale(${scale})`,
      clipPath: `inset(0 0 ${tucked * 100}% 0 round ${startRadius}px)`
    };
    const centred = { transform: "none", clipPath: `inset(0 0 0% 0 round ${endRadius}px)` };
    const hold = back && duration ? HOLD_MS : 0;
    // Played in reverse, the held first keyframe becomes the tail after the image lands.
    const flight = hold
      ? image!.animate([thumbnail, { ...thumbnail, offset: hold / (duration + hold), easing }, centred], {
          ...timing,
          duration: duration + hold,
          easing: "linear"
        })
      : image!.animate([thumbnail, centred], timing);
    const fade = [{ opacity: 0 }, { opacity: 1 }];
    const fades = [
      dialog!.animate(fade, { ...timing, pseudoElement: "::backdrop" }),
      closeButton!.animate(fade, timing)
    ];
    running = [flight, ...fades];
    if (back) for (const animation of running) animation.currentTime = duration - elapsed;
    await Promise.all(fades.map((animation) => animation.finished));
  }
</script>

<dialog
  bind:this={dialog}
  aria-label="Certificate"
  oncancel={(event) => {
    if (!event.cancelable) return;
    event.preventDefault();
    close();
  }}
  onclose={reset}
  onclick={close}
  class="m-0 size-full max-h-none max-w-none place-items-center overflow-clip bg-transparent p-wk-5 backdrop:bg-wk-scrim open:grid"
>
  {#if shown}
    <img
      bind:this={image}
      src={shown.src}
      alt={shown.alt}
      width="1600"
      height="1132"
      class="h-auto w-[min(100%,calc((100dvh-3rem)*1.413))] max-w-wk-page rounded-wk-lg"
    />
    <button
      bind:this={closeButton}
      type="button"
      class="fixed top-wk-4 right-wk-4 min-h-12 rounded-wk-pill bg-wk-surface px-wk-5 text-wk-ink wk-focus-ring wk-transition-colors wk-label hover:bg-wk-surface-soft"
    >
      Close
    </button>
  {/if}
</dialog>
