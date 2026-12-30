// Bridge between loader handoff, hero still paint and hero entrance.

let stillPainted = false;

export const HERO_STILL_EVENT = 'rakka:hero-still';
export const HERO_ENTER_EVENT = 'rakka:hero-enter';

export function markStillPainted() {
  if (!stillPainted) {
    stillPainted = true;
    window.dispatchEvent(new Event(HERO_STILL_EVENT));
  }
}

export function stillIsPainted(): boolean {
  return stillPainted;
}

export function signalHeroEnter() {
  window.dispatchEvent(new Event(HERO_ENTER_EVENT));
}
