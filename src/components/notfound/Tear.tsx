import { useEffect, useRef } from 'react';
import type { Landmark } from '../../lib/rubbing';

interface TearProps {
  landmark: Landmark;
  origin: { x: number; y: number };
  direction: { x: number; y: number };
  onDone: () => void;
}

function seedFrom(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

function raggedHole(
  cx: number,
  cy: number,
  radius: number,
  angle: number,
  seed: number
): { points: string; d: string } {
  const steps = 44;
  const coords: Array<[number, number]> = [];
  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const noise =
      1 +
      Math.sin(theta * 7 + seed * 9) * 0.055 +
      Math.sin(theta * 13 + seed * 21) * 0.035 +
      Math.sin(theta * 23 + seed * 4) * 0.022;
    const stretch = 1 + 0.5 * Math.cos(theta - angle);
    const r = radius * noise * stretch;
    coords.push([cx + Math.cos(theta) * r, cy + Math.sin(theta) * r]);
  }
  const points = coords.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ');
  const d = coords
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ') + ' Z';
  return { points, d };
}

export function Tear({ landmark, origin, direction, onDone }: TearProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<SVGPathElement>(null);
  const fiberRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    const edge = edgeRef.current;
    const fiber = fiberRef.current;
    if (!card || !edge || !fiber) return;

    const seed = seedFrom(landmark.id);
    const angle = Math.atan2(direction.y, direction.x);
    const maxRadius = Math.hypot(window.innerWidth, window.innerHeight) * 0.92 + 80;
    const start = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      const eased = 1 - Math.pow(1 - t, 2.6);
      const radius = 12 + maxRadius * eased;
      const hole = raggedHole(origin.x, origin.y, radius, angle, seed);
      card.style.clipPath = `polygon(${hole.points})`;
      edge.setAttribute('d', hole.d);
      fiber.setAttribute('d', hole.d);
      if (t < 1) {
        raf = window.requestAnimationFrame(frame);
      } else {
        onDone();
      }
    };

    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [landmark, origin, direction, onDone]);

  return (
    <div className="not-found__tear" aria-hidden="true">
      <div ref={cardRef} className="not-found__tear-card">
        <span className="not-found__tear-word">{landmark.name}</span>
      </div>
      <svg className="not-found__tear-edge">
        <path ref={edgeRef} className="not-found__tear-gash" />
        <path ref={fiberRef} className="not-found__tear-fiber" />
      </svg>
    </div>
  );
}
