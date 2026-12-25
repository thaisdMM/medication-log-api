export const FOCUS_STYLES =
  "focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-800";

export function moveLostFocusTo(element: HTMLElement | null) {
  const focused = document.activeElement;
  const isFocusLost = focused === null || focused === document.body;
  if (isFocusLost) {
    element?.focus({ preventScroll: true });
  }
}
