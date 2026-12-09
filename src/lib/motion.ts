export function prefersReducedMotion() {
  if (new URLSearchParams(window.location.search).has('reduced')) return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
