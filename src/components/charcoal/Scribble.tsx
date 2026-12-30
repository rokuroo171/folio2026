import { useEffect, useRef } from 'react';
import { dab, type Pt } from '../../lib/charcoal';
import { prefersReducedMotion } from '../../lib/motion';

// The visitor's pointer leaves charcoal on the paper, which wears off again.
export function Scribble({ className, color }: { className?: string; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const c = canvas?.getContext('2d');
    if (!canvas || !host || !c || prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    let last: Pt | null = null;
    let frame = 0;
    let idle = 0;
    const size = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    const fade = () => {
      c.globalCompositeOperation = 'destination-out';
      c.globalAlpha = 1;
      c.fillStyle = 'rgba(0,0,0,0.02)';
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalCompositeOperation = 'source-over';
      if (++idle > 420) {
        c.clearRect(0, 0, canvas.width, canvas.height);
        frame = 0;
      } else frame = requestAnimationFrame(fade);
    };
    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const at: Pt = [event.clientX - box.left, event.clientY - box.top];
      if (last) {
        const speed = Math.hypot(at[0] - last[0], at[1] - last[1]);
        dab(c, color, last, at, Math.max(9, 30 - speed * 0.4), 0.55);
      }
      last = at;
      idle = 0;
      frame ||= requestAnimationFrame(fade);
    };
    const leave = () => { last = null; };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
    };
  }, [color]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
