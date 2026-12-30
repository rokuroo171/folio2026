import { useEffect, useRef } from 'react';
import { bezier, dab, seeded, type Stroke } from '../../lib/charcoal';
import { prefersReducedMotion } from '../../lib/motion';

// Gesture strokes that draw themselves once, the first time they are seen.
export function Sweeps({ strokes, className }: { strokes: Stroke[]; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext('2d');
    if (!canvas || !c) return;
    let frame = 0;
    let start = 0;
    let seen = false;
    let done: number[] = [];
    let random = seeded(3);

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(canvas.offsetWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.offsetHeight * dpr));
      done = strokes.map(() => 0);
      random = seeded(3);
    };
    // Paints only the part of each stroke that is new since the last frame.
    const paint = (elapsed: number) => {
      const { width: w, height: h } = canvas;
      let busy = false;
      strokes.forEach((s, i) => {
        const to = Math.min(1, Math.max(0, (elapsed - (s.delay ?? 0)) / (s.duration ?? 900)));
        if (to < 1) busy = true;
        const eased = 1 - (1 - to) ** 3;
        const weight = s.width * Math.min(w, h);
        const count = 120;
        for (let k = done[i]; k < Math.floor(eased * count); k++) {
          const u = k / count;
          const a = bezier(s.path, u);
          const b = bezier(s.path, (k + 1) / count);
          const pressure = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(0.92, u + 0.08));
          dab(c, s.color, [a[0] * w, a[1] * h], [b[0] * w, b[1] * h], weight * pressure, s.alpha, random);
          done[i] = k + 1;
        }
      });
      return busy;
    };
    const tick = (now: number) => {
      start ||= now;
      frame = paint(now - start) ? requestAnimationFrame(tick) : 0;
    };
    const still = () => { paint(1e6); };
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || seen) return;
      seen = true;
      if (prefersReducedMotion()) still();
      else frame = requestAnimationFrame(tick);
    }, { threshold: 0.05 });
    let width = 0;
    const ro = new ResizeObserver(() => {
      if (Math.abs(canvas.offsetWidth - width) < 2) return;
      width = canvas.offsetWidth;
      cancelAnimationFrame(frame);
      size();
      if (seen) still();
    });
    size();
    width = canvas.offsetWidth;
    ro.observe(canvas);
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
    };
  }, [strokes]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
