// Small bridge between the loader and the hero without coupling their props.
// The loader waits for the real still paint and signals the reveal; the hero
// arms its automatic dust sweep from that moment.

let stillPainted = false;

export const HERO_STILL_EVENT = 'rakka:hero-still';
export const HERO_REVEAL_EVENT = 'rakka:reveal';

export function markStillPainted() {
  if (!stillPainted) {
    stillPainted = true;
    window.dispatchEvent(new Event(HERO_STILL_EVENT));
  }
}

export function stillIsPainted(): boolean {
  return stillPainted;
}

export function signalReveal() {
  window.dispatchEvent(new Event(HERO_REVEAL_EVENT));
}
