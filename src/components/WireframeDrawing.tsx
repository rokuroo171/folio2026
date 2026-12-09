import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INK, roughLine } from '../lib/marks';
import { prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

const W = 560;
const H = 380;

interface Segment {
  draw: (ctx: CanvasRenderingContext2D, t: number) => void;
  len: number;
}

function line(x1: number, y1: number, x2: number, y2: number): Segment {
  const len = Math.hypot(x2 - x1, y2 - y1);
  return {
    len,
    draw: (ctx) => roughLine(ctx, x1, y1, x2, y2, 2),
  };
}

function box(x: number, y: number, w: number, h: number): Segment[] {
  return [
    line(x, y, x + w, y),
    line(x + w, y, x + w, y + h),
    line(x + w, y + h, x, y + h),
    line(x, y + h, x, y),
  ];
}

function star(cx: number, cy: number, r: number): Segment[] {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.42;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  return pts.map(([x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % 10];
    return line(x1, y1, x2, y2);
  });
}

function squiggle(x: number, y: number, w: number): Segment {
  return {
    len: w,
    draw: (ctx) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w * 0.3, y + 2, x + w * 0.55, y);
      ctx.quadraticCurveTo(x + w * 0.8, y - 2, x + w, y);
      ctx.stroke();
    },
  };
}

function buildGlean(): Segment[] {
  const s: Segment[] = [];
  s.push(...box(40, 40, 480, 300));
  s.push(line(40, 74, 520, 74));
  s.push(line(126, 74, 126, 340));
  s.push(line(140, 55, 250, 55));
  s.push(...box(140, 98, 168, 92));
  s.push(...star(288, 114, 9));
  s.push(squiggle(152, 132, 130), squiggle(152, 148, 118), squiggle(152, 164, 126));
  s.push(...box(326, 98, 168, 92));
  s.push(...star(474, 114, 9));
  s.push(squiggle(338, 132, 130), squiggle(338, 148, 112), squiggle(338, 164, 124));
  s.push(...box(140, 214, 168, 92));
  s.push(...star(288, 230, 9));
  s.push(squiggle(152, 248, 126), squiggle(152, 264, 120), squiggle(152, 280, 132));
  s.push(line(452, 232, 466, 258), line(466, 258, 444, 252), line(444, 252, 452, 232));
  return s;
}

function buildCapiro(): Segment[] {
  const s: Segment[] = [];
  s.push(...box(40, 40, 480, 300));
  s.push(line(40, 74, 520, 74));
  s.push(line(140, 55, 240, 55));
  for (let col = 0; col < 3; col++) {
    for (let row = 0; row < 2; row++) {
      const x = 62 + col * 104;
      const y = 94 + row * 92;
      s.push(...box(x, y, 88, 76));
      if (col < 2) {
        s.push(line(x, y + 10, x + 10, y + 10), line(x + 10, y, x + 10, y + 10));
        s.push(line(x + 78, y + 66, x + 88, y + 66), line(x + 88, y + 56, x + 88, y + 66));
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    const y = 104 + i * 60;
    s.push(...box(392, y, 12, 12));
    s.push(line(412, y + 6, 496, y + 6));
  }
  s.push(...box(392, 286, 108, 32));
  s.push(squiggle(404, 302, 84));
  return s;
}

interface WireframeDrawingProps {
  project: 'glean' | 'capiro';
}

// A drawn wireframe that builds itself as the spread scrolls into view.
// It is labelled as a drawing in the DOM around it; it is never a capture.
export function WireframeDrawing({ project }: WireframeDrawingProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const segments = useMemo(() => (project === 'glean' ? buildGlean() : buildCapiro()), [project]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const total = segments.reduce((sum, s) => sum + s.len, 0);

    const render = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      let budget = t * total;
      for (const seg of segments) {
        if (budget <= 0) break;
        if (budget >= seg.len) {
          seg.draw(ctx, 1);
        } else {
          seg.draw(ctx, budget / seg.len);
        }
        budget -= seg.len;
      }
    };

    if (prefersReducedMotion()) {
      render(1);
      return;
    }

    const state = { t: 0 };
    const tween = gsap.to(state, {
      t: 1,
      ease: 'none',
      onUpdate: () => render(state.t),
      scrollTrigger: {
        trigger: canvas,
        start: 'top 92%',
        end: 'top 45%',
        scrub: 0.5,
      },
    });

    // Hover redraws the sketch fast: the drawing is alive, which is the
    // same affordance rule itomdev uses with its paint reveal.
    const onEnter = () => {
      gsap.to(state, { t: 1, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
    };
    canvas.addEventListener('mouseenter', onEnter);

    return () => {
      canvas.removeEventListener('mouseenter', onEnter);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [segments]);

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      className="wireframe"
      role="img"
      aria-label={`drawn wireframe of ${project}, a stand-in until the real capture exists`}
    />
  );
}
