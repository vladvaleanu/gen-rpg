import { motion } from "../theme/tokens";

/**
 * When a tooltip shows (docs/design-system/components.md, "Tooltip"): after 300 ms of hover, at
 * once on keyboard focus; it closes when the pointer leaves, on blur and on Esc.
 */
export class TooltipControl {
  open = $state(false);
  #timer: ReturnType<typeof setTimeout> | undefined;

  readonly pointerEnter = (): void => {
    this.#clear();
    this.#timer = setTimeout(() => {
      this.open = true;
    }, motion.ui.tooltipDelayMs);
  };

  readonly pointerLeave = (): void => this.hide();

  /** Only keyboard focus opens it: a click already went through hover. */
  readonly focusIn = (event: FocusEvent): void => {
    const target = event.target;
    if (target instanceof Element && target.matches(":focus-visible")) this.show();
  };

  readonly focusOut = (): void => this.hide();

  readonly keyDown = (event: KeyboardEvent): void => {
    if (event.key === "Escape" && this.open) this.hide();
  };

  show(): void {
    this.#clear();
    this.open = true;
  }

  hide(): void {
    this.#clear();
    this.open = false;
  }

  #clear(): void {
    if (this.#timer !== undefined) clearTimeout(this.#timer);
    this.#timer = undefined;
  }
}
