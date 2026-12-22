import type Lenis from "lenis";

/** Single shared Lenis instance so nav links and the section rail can drive the same smooth scroll. */
export const lenisRef: { current: Lenis | null } = { current: null };

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisRef.current) {
    lenisRef.current.scrollTo(el, { offset: 0, duration: 1.5 });
  } else {
    el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  }
  if (history.replaceState) history.replaceState(null, "", `#${id}`);
}
