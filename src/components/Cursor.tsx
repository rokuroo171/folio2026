import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/motion';
import { startSwarm } from '../lib/swarm';

// The pointer material is mouse and pen only; marking selected text works on touch too.
// Reduced motion keeps the system cursor and the plain selection.
export function Cursor() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || prefersReducedMotion()) return;
    return startSwarm(canvas);
  }, []);
  return <canvas ref={ref} className="swarm" aria-hidden="true" />;
}
