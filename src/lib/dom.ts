/**
 * SSR-safe browser access. Every window/document touch in the app goes
 * through here so feature code never repeats the guard.
 */

export const isBrowser = typeof window !== "undefined";

export function scrollToTop(behavior: ScrollBehavior = "auto"): void {
  if (!isBrowser) return;
  window.scrollTo({ top: 0, behavior });
}

export function scrollToElement(
  el: Element | null | undefined,
  behavior: ScrollBehavior = "smooth",
  block: ScrollLogicalPosition = "start"
): void {
  if (!isBrowser || !el) return;
  el.scrollIntoView({ behavior, block });
}

/** Returns false if the element was not found. */
export function scrollToId(
  id: string,
  behavior: ScrollBehavior = "smooth",
  block: ScrollLogicalPosition = "start"
): boolean {
  if (!isBrowser) return false;
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior, block });
  return true;
}
