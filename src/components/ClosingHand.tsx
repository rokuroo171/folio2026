import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

// The Creation of Adam. God's hand reaches down from the top right, taut;
// Adam's hand reaches up from the bottom left, limp. Both are built from
// deliberate landmarks and draw themselves in over scroll (stroke scrub).
// The red square sits in the fingertip gap and is the Contact button.

// Pixel-block hand (God / developer) on a 24x12 grid, reaching left from top-right.
// Index tip sits at col 0, row 5 -> ~(4, 66) in viewBox 0 0 288 144.
const PIXEL_HAND_CELLS: Array<[number, number, number?]> = [
  // Wrist & forearm (cols 18..23, rows 1..7)
  [18, 2], [19, 2], [20, 1], [21, 1], [22, 1], [23, 1],
  [18, 3], [19, 3], [20, 2], [21, 2], [22, 2], [23, 2],
  [18, 4], [19, 4], [20, 3], [21, 3], [22, 3], [23, 3],
  [18, 5], [19, 5], [20, 4], [21, 4], [22, 4], [23, 4],
  [19, 6], [20, 5], [21, 5], [22, 5], [23, 5],
  [20, 6], [21, 6], [22, 6], [23, 6],
  // Palm (cols 12..17, rows 2..8)
  [14, 3], [15, 3], [16, 3], [17, 3],
  [12, 4], [13, 4], [14, 4], [15, 4], [16, 4], [17, 4],
  [11, 5], [12, 5], [13, 5], [14, 5], [15, 5], [16, 5], [17, 5],
  [12, 6], [13, 6], [14, 6], [15, 6], [16, 6], [17, 6],
  [13, 7], [14, 7], [15, 7], [16, 7], [17, 7],
  [15, 8], [16, 8], [17, 8],
  // Outstretched index finger (cols 0..10, row 5)
  [0, 5, 1], [1, 5, 1], [2, 5, 1], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [10, 5],
  // Curled middle, ring, little fingers below palm
  [8, 7], [9, 7], [10, 7], [11, 7],
  [9, 8], [10, 8], [11, 8], [12, 8],
  [11, 9], [12, 9], [13, 9], [14, 9],
  // Thumb tucked below
  [12, 10], [13, 10], [14, 10],
];

function PixelHandSvg() {
  const cell = 12;
  return (
    <svg viewBox="0 0 288 144" className="closing-hand__svg" aria-hidden="true" focusable="false">
      {PIXEL_HAND_CELLS.map(([c, r, accent], i) => (
        <rect
          key={i}
          x={c * cell + 1}
          y={r * cell + 1}
          width={cell - 2}
          height={cell - 2}
          fill={accent ? 'var(--red)' : 'var(--bone)'}
          opacity={accent ? 0.95 : 0.88}
        />
      ))}
    </svg>
  );
}

// Adam: viewBox 0 0 311.6 121, index tip at ~(310, 97).
const ADAM_D = [
  // Wrist top -> forearm -> wrist droop -> index top edge -> rounded tip -> index underside
  'M 0 4 C 52 10 104 22 148 36 C 172 44 194 52 214 58 C 246 68 278 82 304 92 C 311 95 311 101 304 100 C 278 96 248 86 218 76',
  // Draped curled fingers + thumb + wrist underside
  'M 218 76 C 236 88 256 100 274 110 C 280 113 282 109 276 103 C 264 92 250 82 238 74 M 228 84 C 236 96 240 108 238 116 C 236 121 230 119 226 112 C 222 104 216 96 210 90 C 194 94 174 88 154 76 C 106 58 54 48 0 44',
  // Two interior creases: wrist tendon + palm fold
  'M 96 34 C 124 42 150 52 172 64',
  'M 184 68 C 198 74 210 80 220 84',
].join(' ');

function HandSvg(props: { id: string; d: string; w: number; h: number; strokeWidth: number }) {
  return (
    <svg
      viewBox={`0 0 ${props.w} ${props.h}`}
      className="closing-hand__svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id={`charcoal-${props.id}`} x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
        </filter>
      </defs>
      <g filter={`url(#charcoal-${props.id})`}>
        <path
          className="closing-hand__contour"
          d={props.d}
          pathLength={1}
          fill="none"
          style={{ strokeWidth: props.strokeWidth }}
        />
      </g>
    </svg>
  );
}

type HandPose = {
  // where the index fingertip lands, in fractions of viewport
  tx: number;
  ty: number;
  // spawn center, in fractions of viewport
  sx: number;
  sy: number;
  px: number;
  py: number;
  rotRest: number;
  rotSpawn: number;
  tipFx: number;
  tipFy: number;
  bobPhase: number;
};

const GOD_POSE: HandPose = {
  tx: 0.52, ty: 0.43, sx: 1.4, sy: -0.6, px: 24, py: 14,
  rotRest: 10, rotSpawn: 2, tipFx: 0.02, tipFy: 0.458, bobPhase: 0,
};
const ADAM_POSE: HandPose = {
  tx: 0.48, ty: 0.53, sx: -0.4, sy: 1.6, px: -16, py: -22,
  rotRest: -16, rotSpawn: 0, tipFx: 0.995, tipFy: 0.802, bobPhase: 1.1,
};

export function ClosingHand() {
  const wrapRef = useRef<HTMLElement>(null);
  const godRef = useRef<HTMLDivElement>(null);
  const adamRef = useRef<HTMLDivElement>(null);
  const squareRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const closeObj = useRef({ v: 0 });

  const frame = useCallback(() => {
    const god = godRef.current;
    const adam = adamRef.current;
    const square = squareRef.current;
    if (!god || !adam || !square) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const p = progress.current;
    const e = 1 - Math.pow(1 - p, 2.4);
    const close = closeObj.current.v;
    const pt = pointer.current;
    const t = performance.now() / 1000;

    // draw-on: strokes scrub over the first 55% of the scroll
    const strokeP = Math.min(1, Math.max(0, p / 0.55));

    const godW = Math.min(vw * 0.55, 700);
    const adamW = Math.min(vw * 0.5, 640);

    let tips: Array<[number, number]> = [];
    const place = (
      el: HTMLDivElement,
      pose: HandPose,
      w: number,
      aspect: number,
    ) => {
      const h = w / aspect;
      // center the box so the fingertip lands on the pose target
      const restX = pose.tx * vw + (0.5 - pose.tipFx) * w;
      const restY = pose.ty * vh + (0.5 - pose.tipFy) * h;
      const spawnX = pose.sx * vw;
      const spawnY = pose.sy * vh;
      const closeShift = close * (pose === GOD_POSE ? -vw * 0.04 : vw * 0.04);
      const x = spawnX + e * (restX - spawnX) + pt.x * pose.px + closeShift;
      const y = spawnY + e * (restY - spawnY) + pt.y * pose.py
        + Math.sin(t * 1.4 + pose.bobPhase) * 5 * e;
      const rot = pose.rotSpawn + e * (pose.rotRest - pose.rotSpawn);
      const targetW = `${w}px`;
      if (el.style.width !== targetW) el.style.width = targetW;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${rot}deg)`;
      tips.push([
        x + (pose.tipFx - 0.5) * w * Math.cos((rot * Math.PI) / 180)
        - (pose.tipFy - 0.5) * h * Math.sin((rot * Math.PI) / 180),
        y + (pose.tipFx - 0.5) * w * Math.sin((rot * Math.PI) / 180)
        + (pose.tipFy - 0.5) * h * Math.cos((rot * Math.PI) / 180),
      ]);
    };
    place(god, GOD_POSE, godW, 2);
    place(adam, ADAM_POSE, adamW, 311.6 / 121);

    for (const el of [god, adam]) {
      const paths = el.querySelectorAll<SVGGeometryElement>('path[pathLength]');
      paths.forEach((path, i) => {
        const local = Math.min(1, Math.max(0, (strokeP - i * 0.05) / (1 - i * 0.05)));
        path.style.strokeDasharray = '1 1';
        path.style.strokeDashoffset = String(1 - local);
      });
    }

    const show = p > 0.5 && close === 0;
    const gapX = (tips[0][0] + tips[1][0]) / 2;
    const gapY = (tips[0][1] + tips[1][1]) / 2;
    square.style.opacity = show ? '1' : '0';
    square.style.pointerEvents = show ? 'auto' : 'none';
    square.style.transform = `translate(-50%, -50%) translate(${gapX}px, ${gapY}px) scale(${0.7 + p * 0.4}) rotate(${Math.sin(t * 0.9) * 3}deg)`;
  }, []);

  const openContact = useCallback(() => {
    const panel = panelRef.current;
    const square = squareRef.current;
    if (!panel) return;
    if (prefersReducedMotion()) {
      panel.hidden = false;
      panel.querySelector('a')?.focus();
      if (square) square.style.pointerEvents = 'none';
      return;
    }
    gsap.to(closeObj.current, { v: 1, duration: 0.7, ease: 'power3.inOut' });
    panel.hidden = false;
    gsap.fromTo(
      panel,
      { clipPath: 'inset(0 0 100% 0)', opacity: 0 },
      {
        clipPath: 'inset(0 0 0% 0)',
        opacity: 1,
        duration: 0.35,
        ease: 'power3.out',
        onComplete: () => panel.querySelector('a')?.focus(),
      },
    );
    if (square) {
      gsap.to(square, { opacity: 0, duration: 0.3 });
      square.style.pointerEvents = 'none';
    }
  }, []);

  const closeContact = useCallback(() => {
    const panel = panelRef.current;
    const square = squareRef.current;
    if (!panel || panel.hidden) return;
    if (prefersReducedMotion()) {
      panel.hidden = true;
      if (square) {
        square.style.pointerEvents = 'auto';
        square.focus();
      }
      return;
    }
    gsap.to(closeObj.current, { v: 0, duration: 0.55, ease: 'power3.inOut' });
    gsap.to(panel, {
      opacity: 0,
      duration: 0.25,
      onComplete: () => {
        panel.hidden = true;
        if (square) {
          square.style.pointerEvents = 'auto';
          square.focus();
        }
      },
    });
  }, []);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') closeContact();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeContact]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    frame();

    if (prefersReducedMotion()) {
      progress.current = 1;
      frame();
      window.addEventListener('resize', frame);
      return () => window.removeEventListener('resize', frame);
    }

    let raf = 0;
    let running = false;
    const loop = () => {
      frame();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const trigger = ScrollTrigger.create({
      trigger: wrap,
      start: 'top bottom',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progress.current = self.progress;
      },
      onToggle: (self) => {
        if (self.isActive) start();
        else stop();
      },
    });

    const onPointer = (ev: PointerEvent) => {
      pointer.current.x = (ev.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (ev.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer);
    window.addEventListener('resize', frame);

    return () => {
      stop();
      trigger.kill();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', frame);
    };
  }, [frame]);

  return (
    <section ref={wrapRef} className="closing-hand" aria-labelledby="closing-heading">
      <div className="closing-hand__stage">
        <div ref={godRef} className="closing-hand__hand">
          <PixelHandSvg />
        </div>
        <div ref={adamRef} className="closing-hand__hand">
          <HandSvg id="adam" d={ADAM_D} w={311.6} h={121} strokeWidth={3.4} />
        </div>
        <h2 id="closing-heading" className="sr-only">
          say something
        </h2>
        <button
          ref={squareRef}
          type="button"
          className="closing-hand__square"
          aria-label="open contact"
          onClick={openContact}
        >
          <span className="closing-hand__square-label">contact</span>
        </button>
        <div className="closing-hand__panel-wrap">
          <div ref={panelRef} className="closing-hand__panel" hidden>
            <p className="closing-hand__panel-stamp">contact</p>
            <a className="closing-hand__mail" href="mailto:mrakkakhairilazwar@gmail.com">
              mrakkakhairilazwar@gmail.com
            </a>
            <p className="closing-hand__note">no tracking, no analytics. just mail.</p>
            <button type="button" className="closing-hand__close" onClick={closeContact}>
              close
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
