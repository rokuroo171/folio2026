import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../../lib/motion';
import {
  ASCII_BOX,
  ASCII_SRC,
  ASCII_TIP,
  HAND_BOX,
  HAND_SRC,
  HAND_TIP,
} from './art';
import { BURST_DUR, createBurst, type Burst } from './burst';

export interface HandPose {
  x: number;
  y: number;
  rotation: number;
}

export interface CutsceneRest {
  charcoal: HandPose;
  ascii: HandPose;
}

export const CUT_END = 3.38; // seconds, whole cutscene
const FLARE = 1.6;
const BURST0 = 1.68;
const CHARCOAL_ORIGIN = '16% 62%';
const ASCII_ORIGIN = '84% 38%';

// Overlay geometry mirrors the resting closing stage in closing.css: meet point
// and hand widths, phone values included.
const MEET_X = '50%';
const MEET_Y = 'var(--cut-meet-y)';
const HAND_W = 'var(--cut-hand-w)';
const HAND_TIP_X = `${(HAND_TIP.x * 100).toFixed(2)}%`;
const HAND_TIP_Y = `${(HAND_TIP.y * 100).toFixed(2)}%`;
const ASCII_TIP_X = `${(ASCII_TIP.x * 100).toFixed(2)}%`;
const ASCII_TIP_Y = `${(ASCII_TIP.y * 100).toFixed(2)}%`;

const emberCoreStyle: CSSProperties = {
  position: 'absolute',
  left: -6,
  top: -6,
  width: 12,
  height: 12,
  borderRadius: '50%',
  background: 'var(--red, #a4282e)',
  boxShadow: '0 0 12px 3px rgba(164, 40, 46, 0.65)',
  willChange: 'transform',
};

const emberHaloStyle: CSSProperties = {
  position: 'absolute',
  left: -16,
  top: -16,
  width: 32,
  height: 32,
  borderRadius: '50%',
  background: 'radial-gradient(circle, rgba(200, 62, 56, 0.55) 0%, rgba(164, 40, 46, 0) 70%)',
  willChange: 'transform, opacity',
};

const emberFlashStyle: CSSProperties = {
  position: 'absolute',
  left: -80,
  top: -80,
  width: 160,
  height: 160,
  borderRadius: '50%',
  background:
    'radial-gradient(circle, rgba(241, 238, 231, 0.96) 0%, rgba(241, 238, 231, 0.55) 20%, rgba(200, 62, 56, 0.16) 42%, rgba(164, 40, 46, 0) 68%)',
  opacity: 0,
  visibility: 'hidden',
  willChange: 'transform, opacity',
};

interface CutsceneProps {
  rest: CutsceneRest;
  onDone: () => void;
}

// One-shot cutscene: the charcoal hand appears from the wrist toward the
// fingertips, the ASCII hand streams in from its wrist, both fingertips land on
// the ember at 1.6 s, the ember goes white-hot and the charcoal front blows
// away as ash to reveal the studio underneath.
export function Cutscene({ rest, onDone }: CutsceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  // Contract section 4: under reduced motion the touch goes straight to the
  // studio, so this overlay never mounts and no timeline or rAF may start.
  const reduced = useRef(prefersReducedMotion()).current;

  useLayoutEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    if (!root) return;
    const q = <T extends Element>(sel: string) => root.querySelector(sel) as T;
    const charcoal = q<HTMLDivElement>('.cut__charcoal');
    const ascii = q<HTMLDivElement>('.cut__ascii');
    const charcoalImg = q<HTMLImageElement>('.cut__ink--charcoal');
    const asciiImg = q<HTMLImageElement>('.cut__ink--ascii');
    const ember = q<HTMLDivElement>('.cut-ember');
    const emberCore = q<HTMLDivElement>('.cut-ember__core');
    const emberHalo = q<HTMLDivElement>('.cut-ember__halo');
    const emberFlash = q<HTMLDivElement>('.cut-ember__flash');
    const stage = q<HTMLDivElement>('.cut__stage');
    const front = q<HTMLCanvasElement>('.cut__front');

    const vw = window.innerWidth;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    const emberRect = ember.getBoundingClientRect();
    const ex = emberRect.left;
    const ey = emberRect.top;
    const charcoalW = charcoal.offsetWidth || 1;
    const asciiW = ascii.offsetWidth || 1;
    const restCharcoal = rest.charcoal;
    const restAscii = rest.ascii;

    gsap.set(charcoal, { ...restCharcoal, transformOrigin: CHARCOAL_ORIGIN });
    gsap.set(ascii, { ...restAscii, transformOrigin: ASCII_ORIGIN });
    gsap.set([charcoal, ascii], { scale: 0.985 });
    gsap.set(emberHalo, { scale: 0, visibility: 'hidden', opacity: 1 });
    gsap.set(emberCore, { scale: 1 });
    gsap.set(emberFlash, { scale: 0.15, opacity: 0, visibility: 'hidden' });
    gsap.set(stage, { transformOrigin: `${ex}px ${ey}px` });
    charcoalImg.style.setProperty('--reveal', '-28%');
    asciiImg.style.setProperty('--reveal', '-30%');

    const tl = gsap.timeline({
      defaults: { overwrite: false },
      onComplete: () => onDoneRef.current(),
    });

    // Whole hands rise and tilt gently, then settle with both fingertips on the
    // ember. No reversal or shake: one eased arc from the resting pose.
    tl.to([charcoal, ascii], { scale: 1, duration: 1.42, ease: 'sine.out' }, 0);
    tl.to(
      charcoal,
      { x: restCharcoal.x * 0.52, y: -8, rotation: -2.4, duration: 0.86, ease: 'sine.inOut' },
      0,
    );
    tl.to(charcoal, { x: 0, y: 0, rotation: 0, duration: 0.66, ease: 'power2.inOut' }, 0.86);
    tl.to(
      ascii,
      { x: restAscii.x * 0.52, y: -5, rotation: 2.4, duration: 0.86, ease: 'sine.inOut' },
      0,
    );
    tl.to(ascii, { x: 0, y: 0, rotation: 0, duration: 0.66, ease: 'power2.inOut' }, 0.86);

    // Soft feathered sweeps bring in the whole artworks: charcoal from the
    // wrist toward the fingers, ASCII from its wrist toward the fingertip.
    const inkCharcoal = { p: -28 };
    tl.to(inkCharcoal, {
      p: 100,
      duration: 1.4,
      ease: 'power2.out',
      onUpdate: () => charcoalImg.style.setProperty('--reveal', `${inkCharcoal.p.toFixed(1)}%`),
    }, 0.04);
    const inkAscii = { p: -30 };
    tl.to(inkAscii, {
      p: 100,
      duration: 1.44,
      ease: 'power2.out',
      onUpdate: () => asciiImg.style.setProperty('--reveal', `${inkAscii.p.toFixed(1)}%`),
    }, 0.06);

    // 1.36 to 1.6 s: the ember draws breath as the fingers close in.
    tl.to(emberCore, { scale: 1.32, duration: 0.24, ease: 'power2.out' }, 1.36);
    tl.set(emberHalo, { visibility: 'visible' }, 1.36);
    tl.to(emberHalo, { scale: 1.55, duration: 0.24, ease: 'power2.out' }, 1.36);

    // 1.6 s: touch. White-hot flare, then the ember dissolves into the burst.
    tl.set(emberFlash, { visibility: 'visible', opacity: 1, scale: 0.15 }, FLARE);
    tl.to(emberFlash, { scale: 6.5, duration: 0.46, ease: 'power2.out' }, FLARE);
    tl.to(emberFlash, { opacity: 0, duration: 0.32, ease: 'power1.out' }, FLARE + 0.08);
    tl.to(emberCore, {
      scale: 2.2,
      backgroundColor: '#fff4e2',
      boxShadow: '0 0 30px 12px rgba(241, 238, 231, 0.92)',
      duration: 0.1,
      ease: 'power3.out',
    }, FLARE);
    tl.to(emberCore, { scale: 3, opacity: 0, duration: 0.16, ease: 'power2.out' }, FLARE + 0.1);
    tl.to(emberHalo, { scale: 2.6, opacity: 0, duration: 0.24, ease: 'power2.out' }, FLARE);
    tl.set(ember, { visibility: 'hidden' }, FLARE + 0.3);
    tl.set(emberFlash, { visibility: 'hidden' }, FLARE + 0.52);

    // Gentle camera push toward the touch point, no shake.
    tl.to(stage, { scale: 1.02, duration: 0.55, ease: 'power3.out' }, FLARE - 0.05);

    // The blast carries both hands out past the edges before the hole opens wide.
    tl.to(
      charcoal,
      { x: -(vw / 2 + charcoalW + 160), y: 20, rotation: -5, duration: 0.4, ease: 'power3.in' },
      FLARE + 0.04,
    );
    tl.to(
      ascii,
      { x: vw / 2 + asciiW + 160, y: -18, rotation: 5, duration: 0.4, ease: 'power3.in' },
      FLARE + 0.04,
    );
    tl.set([charcoal, ascii], { visibility: 'hidden' }, FLARE + 0.46);
    tl.call(() => {}, [], CUT_END);

    // ---- ash burst canvas -------------------------------------------------
    const burst: Burst = createBurst(front, ex, ey, coarse, { ringDelay: BURST0 - FLARE });
    burst.frame(-BURST0);
    const t0 = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const t = (now - t0) / 1000;
      if (t >= FLARE) burst.frame(t - BURST0);
      if (t < CUT_END + 0.12) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      tl.kill();
      burst.destroy();
    };
  }, [rest, reduced]);

  if (reduced) return null;

  return (
    <div className="cut" ref={rootRef} role="dialog" aria-modal="true" aria-label="the moment of touch">
      <canvas
        className="cut__front"
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      />
      <div className="cut__stage" aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div className="cut__charcoal" style={{ position: 'absolute', left: MEET_X, top: MEET_Y, width: HAND_W }}>
          <div className="cut__hand-a" style={{ transform: `translate(-${HAND_TIP_X}, -${HAND_TIP_Y})` }}>
            <img
              className="cut__ink cut__ink--charcoal"
              src={HAND_SRC}
              width={HAND_BOX.w}
              height={HAND_BOX.h}
              alt=""
              draggable={false}
            />
          </div>
        </div>

        <div className="cut__ascii" style={{ position: 'absolute', left: MEET_X, top: MEET_Y, width: HAND_W }}>
          <div className="cut__ascii-move" style={{ transform: `translate(-${ASCII_TIP_X}, -${ASCII_TIP_Y})` }}>
            <img
              className="cut__ink cut__ink--ascii"
              src={ASCII_SRC}
              width={ASCII_BOX.w}
              height={ASCII_BOX.h}
              alt=""
              draggable={false}
            />
          </div>
        </div>

        <div className="cut-ember" style={{ position: 'absolute', left: MEET_X, top: MEET_Y }}>
          <span className="cut-ember__pulse" style={{ position: 'absolute', inset: 0 }}>
            <span className="cut-ember__halo" style={emberHaloStyle} />
            <span className="cut-ember__flash" style={emberFlashStyle} />
            <span className="cut-ember__core" style={emberCoreStyle} />
          </span>
        </div>
      </div>
    </div>
  );
}

export { BURST_DUR, FLARE };
