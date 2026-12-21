const forcedReduced = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('reduced') === '1';

if (forcedReduced) {
  document.documentElement.dataset.reducedMotion = 'true';
}

export function prefersReducedMotion() {
  if (forcedReduced) return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
