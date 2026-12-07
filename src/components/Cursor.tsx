import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

type CursorMode = 'default' | 'link' | 'label' | 'hidden';

export function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [mode, setMode] = useState<CursorMode>('default');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (coarse || reduced) {
      return;
    }

    setEnabled(true);
    const el = cursorRef.current;
    if (!el) return;

    gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0 });

    const xTo = gsap.quickTo(el, 'x', { duration: 0.22, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);

      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-cursor], a, button'
      );

      if (!target) {
        setMode('default');
        setLabel('');
        gsap.to(el, { opacity: 1, duration: 0.18, overwrite: 'auto' });
        return;
      }

      const cursorType = target.dataset.cursor;
      const cursorLabel = target.dataset.cursorLabel;

      if (cursorType === 'hidden') {
        setMode('hidden');
        setLabel('');
        gsap.to(el, { opacity: 0, duration: 0.15, overwrite: 'auto' });
      } else if (cursorLabel) {
        setMode('label');
        setLabel(cursorLabel);
        gsap.to(el, { opacity: 1, duration: 0.18, overwrite: 'auto' });
      } else {
        setMode('link');
        setLabel('');
        gsap.to(el, { opacity: 1, duration: 0.18, overwrite: 'auto' });
      }
    };

    const onLeave = () => {
      gsap.to(el, { opacity: 0, duration: 0.2, overwrite: 'auto' });
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      className={`cursor cursor--${mode}`}
      aria-hidden="true"
    >
      {label ? <span className="cursor__label">{label}</span> : null}
    </div>
  );
}

