import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { prefersReducedMotion } from './motion';

gsap.registerPlugin(ScrollTrigger);

let active: Lenis | null = null;

/** Brings the page to rest at `top` and keeps it there for a breath. */
export function holdScroll(top: number) {
  const lenis = active;
  if (!lenis) return;
  lenis.scrollTo(top, {
    duration: 0.7,
    lock: true,
    force: true,
    onComplete: () => {
      lenis.stop();
      window.setTimeout(() => lenis.start(), 450);
    },
  });
}

export function initSmoothScroll(): () => void {
  if (prefersReducedMotion()) {
    return () => {};
  }

  const lenis = (active = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  }));

  lenis.on('scroll', ScrollTrigger.update);

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    active = null;
  };
}

