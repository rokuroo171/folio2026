import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/motion';
import { startSwarm } from '../lib/swarm';

// Mouse and pen only; touch screens and reduced motion keep the system cursor.
export function Cursor() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    return startSwarm(canvas);
  }, []);
  return <canvas ref={ref} className="swarm" aria-hidden="true" />;
}
