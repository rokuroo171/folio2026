import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';

interface LoaderProps {
  heroTitleRef: RefObject<HTMLHeadingElement | null>;
  onComplete: () => void;
}

export function Loader({ heroTitleRef, onComplete }: LoaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const noteRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const brand = brandRef.current;
    const counter = counterRef.current;
    const note = noteRef.current;
    if (!overlay || !brand || !counter || !note) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const tl = gsap.timeline({ onComplete });
      tl.to(overlay, { opacity: 0, duration: 0.25, ease: 'power2.out' });
      return () => {
        tl.kill();
      };
    }

    const coarse = window.matchMedia('(pointer: coarse)').matches;
    let removePointer: (() => void) | undefined;

    if (!coarse) {
      const xTo = gsap.quickTo(brand, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(brand, 'y', { duration: 0.35, ease: 'power3.out' });
      const cxTo = gsap.quickTo(counter, 'x', { duration: 0.45, ease: 'power3.out' });
      const cyTo = gsap.quickTo(counter, 'y', { duration: 0.45, ease: 'power3.out' });

      const onMove = (e: MouseEvent) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        xTo(nx * 18);
        yTo(ny * 12);
        cxTo(nx * -10);
        cyTo(ny * -8);
      };

      window.addEventListener('mousemove', onMove, { passive: true });
      removePointer = () => window.removeEventListener('mousemove', onMove);
    }

    const progress = { value: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        removePointer?.();
        onComplete();
      },
    });

    tl.to(progress, {
      value: 100,
      duration: 1.6,
      ease: 'power2.inOut',
      onUpdate: () => {
        counter.textContent = String(Math.round(progress.value)).padStart(2, '0');
      },
    });

    tl.to([counter, note], {
      opacity: 0,
      y: -8,
      duration: 0.25,
      ease: 'power2.in',
    });

    tl.add(() => {
      removePointer?.();
      const target = heroTitleRef.current;
      if (!target) return;

      const fromRect = brand.getBoundingClientRect();
      const toRect = target.getBoundingClientRect();
      const dx = toRect.left - fromRect.left;
      const dy = toRect.top - fromRect.top;
      const scale = toRect.height / Math.max(fromRect.height, 1);

      gsap.to(brand, {
        x: dx,
        y: dy,
        scale,
        transformOrigin: 'top left',
        duration: 0.85,
        ease: 'power4.inOut',
      });
    });

    tl.to(
      overlay,
      {
        yPercent: -100,
        duration: 0.85,
        ease: 'power4.inOut',
      },
      '<'
    );

    return () => {
      removePointer?.();
      tl.kill();
    };
  }, [heroTitleRef, onComplete]);

  return (
    <div ref={overlayRef} className="loader" aria-hidden="true">
      <div className="loader__center">
        <span ref={brandRef} className="loader__brand">
          rakka.
        </span>
      </div>
      <div className="loader__meta">
        <span ref={noteRef} className="loader__note">
          warming up the pixels
        </span>
        <span ref={counterRef} className="loader__counter">
          00
        </span>
      </div>
    </div>
  );
}

