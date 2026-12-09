import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../lib/motion';

interface LoaderProps {
  heroTitleRef: RefObject<HTMLHeadingElement | null>;
  onComplete: () => void;
}

export function Loader({ heroTitleRef, onComplete }: LoaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const brand = brandRef.current;
    if (!overlay || !brand) return;

    const reduced = prefersReducedMotion();
    if (reduced) {
      const tl = gsap.timeline({ onComplete });
      tl.to(overlay, { opacity: 0, duration: 0.2 });
      return () => {
        tl.kill();
      };
    }

    const tl = gsap.timeline({ onComplete });
    tl.from(brand, { scale: 0.86, opacity: 0, duration: 0.45, ease: 'power3.out' });
    tl.to(brand, { x: () => {
      const from = brand.getBoundingClientRect();
      const to = heroTitleRef.current?.getBoundingClientRect();
      return to ? to.left - from.left : 0;
    }, y: () => {
      const from = brand.getBoundingClientRect();
      const to = heroTitleRef.current?.getBoundingClientRect();
      return to ? to.top - from.top : 0;
    }, scale: () => {
      const from = brand.getBoundingClientRect();
      const to = heroTitleRef.current?.getBoundingClientRect();
      return to && from.height ? to.height / from.height : 1;
    }, transformOrigin: 'top left', duration: 0.7, ease: 'power4.inOut' }, '+=0.15');
    tl.to(overlay, { yPercent: -100, duration: 0.7, ease: 'power4.inOut' }, '<');

    return () => tl.kill();
  }, [heroTitleRef, onComplete]);

  return (
    <div ref={overlayRef} className="loader" aria-hidden="true">
      <span ref={brandRef} className="loader__brand">rakka.</span>
    </div>
  );
}
