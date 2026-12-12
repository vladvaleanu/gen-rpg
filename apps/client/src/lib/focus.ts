/**
 * Focus on screen change (docs/screens/README.md, "Accesibilitate"): a screen's heading takes the
 * focus when it appears, so a screen reader starts reading the new screen. Used as `use:focusOnMount`
 * on an element with `tabindex="-1"`.
 */
export function focusOnMount(node: HTMLElement): void {
  queueMicrotask(() => node.focus({ preventScroll: true }));
}
