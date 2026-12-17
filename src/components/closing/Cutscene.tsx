import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ArtStudio } from '../ArtStudio';
import {
  ASCII_BOX,
  ASCII_SRC,
  ASCII_TIP,
  HAND_BOX,
  HAND_INK,
  HAND_ORDER,
  HAND_TIP,
  preloadImage,
} from './art';
import { BURST_DUR, createBurst, type Burst } from './burst';

export const CUT_END = 3.32; // seconds, whole cutscene
const FLARE = 1.6;
const BURST0 = 1.68;
const COLS = 26;
const ROWS = 15;
const TAU = Math.PI * 2;
const HAND_ROT = 4.2;
const ASCII_ROT = -4.2;

// Overlay geometry mirrors the resting closing stage in closing.css: meet point
// and hand widths, phone values included. These inline values are fallbacks for
// the closing.css pass and can be lifted into it.
const PHONE = typeof window !== 'undefined' && window.innerWidth <= 720;
const MEET_X = '50%';
const MEET_Y = PHONE ? '46%' : '52%';
const HAND_W = PHONE ? '86vw' : 'clamp(360px, 46vw, 760px)';
const HAND_TIP_X = `${(HAND_TIP.x * 100).toFixed(2)}%`;
const HAND_TIP_Y = `${(HAND_TIP.y * 100).toFixed(2)}%`;
const ASCII_TIP_X = `${(ASCII_TIP.x * 100).toFixed(2)}%`;
const ASCII_TIP_Y = `${(ASCII_TIP.y * 100).toFixed(2)}%`;

const ringStyle: CSSProperties = {
  position: 'absolute',
  left: MEET_X,
  top: MEET_Y,
  width: 120,
  height: 120,
  marginLeft: -60,
  marginTop: -60,
  borderRadius: '50%',
  border: '2px solid rgba(241, 238, 231, 0.85)',
  opacity: 0,
  pointerEvents: 'none',
};

interface CutsceneProps {
  handPaths: string[] | null;
  onDone: () => void;
}

interface GlyphParticle {
  hx: number;
  hy: number;
  cx: number;
  cy: number;
  ex: number;
  ey: number;
  delay: number;
  dur: number;
  ch: string;
  a: number;
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const frac = (n: number) => (n - Math.floor(n)).toFixed(4);

const HAND_TIP_PCT = `${(HAND_BOX.w * 0 + (HAND_TIP.x * 100)).toFixed(2)}% ${(HAND_TIP.y * 100).toFixed(2)}%`;
const ASCII_TIP_PCT = `${(ASCII_TIP.x * 100).toFixed(2)}% ${(ASCII_TIP.y * 100).toFixed(2)}%`;

// One-shot cutscene: the charcoal hand inks in, the ASCII hand streams in, both
// fingertips land on the ember at 1.6 s, the ember flares and the charcoal front
// blows away as ash to reveal the studio.
export function Cutscene({ handPaths, onDone }: CutsceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const tiles = useMemo(() => {
    const list: { col: number; row: number; order: number; ox: number; oy: number }[] = [];
    for (let col = 0; col < COLS; col++) {
      for (let row = 0; row < ROWS; row++) {
        const order = COLS - 1 - col + row * 0.82;
        const r1 = frac(Math.sin(col * 12.9898 + row * 78.233) * 43758.5453) as unknown as string;
        const r2 = frac(Math.sin(col * 39.346 + row * 11.135) * 24634.6345) as unknown as string;
        list.push({
          col,
          row,
          order,
          ox: 70 + Number(r1) * 140 - row * 6,
          oy: -24 - Number(r2) * 84,
        });
      }
    }
    list.sort((a, b) => a.order - b.order);
    return list;
  }, []);

  useEffect(() => {
    if (handPaths === null) return;
    const root = rootRef.current;
    if (!root) return;
    const q = <T extends Element>(sel: string) => root.querySelector(sel) as T;
    const charcoal = q<HTMLDivElement>('.cut__charcoal');
    const ascii = q<HTMLDivElement>('.cut__ascii');
    const asciiMove = q<HTMLDivElement>('.cut__ascii-move');
    const tilesWrap = q<HTMLDivElement>('.cut__tiles');
    const tileEls = Array.from(root.querySelectorAll<HTMLDivElement>('.cut__tile'));
    const asciiFinal = q<HTMLImageElement>('.cut__ascii-img');
    const inkPaths = Array.from(root.querySelectorAll<SVGPathElement>('.cut__ink-svg path'));
    const ember = q<HTMLDivElement>('.cut-ember');
    const emberCore = q<HTMLDivElement>('.cut-ember__core');
    const emberHalo = q<HTMLDivElement>('.cut-ember__halo');
    const emberRing = q<HTMLDivElement>('.cut-ember__ring');
    const ringA = q<HTMLDivElement>('.cut-ring--a');
    const ringB = q<HTMLDivElement>('.cut-ring--b');
    const stage = q<HTMLDivElement>('.cut__stage');
    const front = q<HTMLCanvasElement>('.cut__front');
    const glyphCanvas = q<HTMLCanvasElement>('.cut__glyphs');

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = Math.min(76, Math.max(40, vw * 0.05));
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const emberRect = ember.getBoundingClientRect();
    const ex = emberRect.left;
    const ey = emberRect.top;
    const asciiRect = ascii.getBoundingClientRect();

    // ---- live glyph layer -------------------------------------------------
    glyphCanvas.width = Math.round(vw * dpr);
    glyphCanvas.height = Math.round(vh * dpr);
    const gctx = glyphCanvas.getContext('2d');
    if (gctx) gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let glyphs: GlyphParticle[] = [];
    let alive = true;

    const buildGlyphs = async () => {
      try {
        const img = await preloadImage(ASCII_SRC);
        if (!alive) return;
        const off = document.createElement('canvas');
        off.width = img.naturalWidth;
        off.height = img.naturalHeight;
        const octx = off.getContext('2d', { willReadFrequently: true });
        if (!octx) return;
        octx.drawImage(img, 0, 0);
        const { data } = octx.getImageData(0, 0, off.width, off.height);
        const IW = off.width;
        const IH = off.height;
        const step = 20;
        const Wg = asciiRect.width;
        const Hg = asciiRect.height;
        const ox = ASCII_TIP.x * Wg;
        const oy = ASCII_TIP.y * Hg;
        const th = (ASCII_ROT * Math.PI) / 180;
        const cos = Math.cos(th);
        const sin = Math.sin(th);
        const out: GlyphParticle[] = [];
        const pool = ['M', 'H', 'O', '0', '1', '*', '+', '\\', '/', '.'];
        for (let cy = 8; cy < IH - 8; cy += step) {
          for (let cx = 8; cx < IW - 8; cx += step) {
            let lum = 0;
            for (let k = 0; k < 9; k++) {
              const sx = Math.min(IW - 1, Math.max(0, cx + ((k % 3) - 1) * 6));
              const sy = Math.min(IH - 1, Math.max(0, cy + (Math.floor(k / 3) - 1) * 6));
              const idx = (sy * IW + sx) * 4;
              lum += (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
            }
            lum /= 9;
            if (lum < 40) continue;
            let ch = lum > 116 ? 'M' : lum > 92 ? 'H' : lum > 68 ? '0' : lum > 54 ? 'o' : '.';
            if (Math.random() < 0.28) ch = pool[Math.floor(Math.random() * pool.length)];
            const lx = (cx / IW) * Wg;
            const ly = (cy / IH) * Hg;
            const dx = lx - ox;
            const dy = ly - oy;
            const rx = ox + dx * cos - dy * sin;
            const ry = oy + dx * sin + dy * cos;
            const hx = asciiRect.left + rx - gap / 2;
            const hy = asciiRect.top + ry + 6;
            const d = Math.hypot(ex - hx, ey - hy);
            const delay = 0.1 + 0.86 * Math.pow(clamp((d - 24) / 640, 0, 1), 0.9) + Math.random() * 0.05;
            const dur = Math.max(0.3, 1.56 - delay + Math.random() * 0.03);
            const side = hy < ey ? -1 : 1;
            const arc = (0.1 + Math.random() * 0.26) * d * side - 10;
            const mx = (hx + ex) / 2;
            const my = (hy + ey) / 2;
            const nx = -(ey - hy) / (d || 1);
            const ny = (ex - hx) / (d || 1);
            out.push({
              hx,
              hy,
              cx: mx + nx * arc,
              cy: my + ny * arc,
              ex: ex + (Math.random() - 0.5) * 8,
              ey: ey + (Math.random() - 0.5) * 8,
              delay,
              dur,
              ch,
              a: 0.55 + Math.random() * 0.4,
            });
          }
        }
        // cap the particle budget, keeping an even spread
        const cap = coarse ? 720 : 920;
        if (out.length > cap) {
          const stride = out.length / cap;
          glyphs = Array.from({ length: cap }, (_, i) => out[Math.floor(i * stride)]);
        } else {
          glyphs = out;
        }
      } catch {
        glyphs = [];
      }
    };
    void buildGlyphs();

    const drawGlyphs = (t: number) => {
      if (!gctx) return;
      gctx.clearRect(0, 0, vw, vh);
      const fade = 1 - smooth(1.46, 1.68, t);
      glyphCanvas.style.opacity = fade.toFixed(3);
      if (fade <= 0 || t > 1.7 || glyphs.length === 0) return;
      gctx.textAlign = 'center';
      gctx.textBaseline = 'middle';
      for (const p of glyphs) {
        const u = (t - p.delay) / p.dur;
        if (u <= 0 || u >= 1) continue;
        const ep = Math.pow(u, 1.7);
        const a = 1 - ep;
        const x = a * a * p.hx + 2 * a * ep * p.cx + ep * ep * p.ex;
        const y = a * a * p.hy + 2 * a * ep * p.cy + ep * ep * p.ey;
        const alpha = p.a * Math.min(1, u / 0.14) * (1 - smooth(0.84, 1, u));
        const warm = smooth(0.6, 0.98, u);
        const r = Math.round(241 + 14 * warm);
        const g = Math.round(238 - 112 * warm);
        const b = Math.round(231 - 135 * warm);
        gctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        gctx.font = `${p.ch === 'M' ? 700 : 500} 11.5px ui-monospace, "Cascadia Mono", Consolas, "Courier New", monospace`;
        gctx.fillText(p.ch, x, y);
      }
    };

    // ---- gsap timeline ----------------------------------------------------
    gsap.set(inkPaths, {
      strokeDasharray: '1 1.02',
      strokeDashoffset: 1,
      fillOpacity: 0,
      strokeOpacity: 1,
    });
    gsap.set(charcoal, { x: 0, y: 62, rotation: 0, transformOrigin: HAND_TIP_PCT });
    gsap.set(asciiMove, { x: 0, y: 68, rotation: 0, transformOrigin: ASCII_TIP_PCT });
    gsap.set(asciiFinal, { opacity: 0 });
    gsap.set(tilesWrap, { opacity: 1 });
    gsap.set([emberRing], { opacity: 0, scale: 0.4 });
    gsap.set(front, { opacity: 0 });
    gsap.set(stage, { transformOrigin: `${ex}px ${ey}px` });
    stage.style.transform = 'translate3d(0, 0, 0) scale(1)';

    const tl = gsap.timeline({
      defaults: { overwrite: false },
      onComplete: () => onDoneRef.current(),
    });

    // the resting stage fades out under this overlay; crossfade so the hands
    // hand over without a cut
    const fade = gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: 'power2.out' });

    // 0 to 1.6 s: charcoal hand inks in, wrist first, index finger last
    HAND_ORDER.forEach((idx) => {
      const path = inkPaths[idx];
      if (!path) return;
      const [st, du] = HAND_INK[idx];
      tl.to(path, { strokeDashoffset: 0, duration: du, ease: 'power1.inOut' }, st);
      tl.to(path, { fillOpacity: 1, duration: 0.14, ease: 'power1.out' }, st + du - 0.03);
      tl.to(path, { strokeOpacity: 0, duration: 0.16, ease: 'power1.out' }, st + du + 0.02);
    });

    // both hands rise and tilt toward the centre; fingertips land on the ember at 1.6 s
    tl.to(charcoal, { x: gap / 2, y: -6, duration: 1.46, ease: 'power2.inOut' }, 0.14);
    tl.to(charcoal, { rotation: HAND_ROT, duration: 1.2, ease: 'power2.in' }, 0.4);
    tl.to(asciiMove, { x: -gap / 2, y: 6, duration: 1.46, ease: 'power2.inOut' }, 0.14);
    tl.to(asciiMove, { rotation: ASCII_ROT, duration: 1.2, ease: 'power2.in' }, 0.4);

    // ASCII tiles stream in from the right and top, fingertip last
    if (tileEls.length) {
      tl.fromTo(
        tileEls,
        { x: (i: number) => tiles[i].ox, y: (i: number) => tiles[i].oy, opacity: 0 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.48,
          ease: 'power2.out',
          stagger: { each: 0.9 / Math.max(1, tileEls.length - 1) },
        },
        0.04,
      );
    }
    tl.to(asciiFinal, { opacity: 1, duration: 0.22, ease: 'power1.out' }, 1.28);
    tl.to(tilesWrap, { opacity: 0, duration: 0.2, ease: 'none' }, 1.38);

    // 1.4 to 1.6 s: the ember draws breath as the fingers close in
    tl.to(emberCore, { scale: 1.22, duration: 0.2, ease: 'power2.out' }, 1.4);
    tl.to(emberHalo, { opacity: 0.95, scale: 1.28, duration: 0.2, ease: 'power2.out' }, 1.4);

    // 1.6 s: touch. white-hot flare and red ring
    tl.call(() => ember.classList.add('is-flare'), [], FLARE);
    tl.to(emberCore, { scale: 3.0, duration: 0.15, ease: 'power3.out' }, FLARE);
    tl.to(emberCore, { scale: 4.4, opacity: 0, duration: 0.46, ease: 'power1.out' }, FLARE + 0.17);
    tl.to(emberHalo, { scale: 5.2, opacity: 0, duration: 0.62, ease: 'power2.out' }, FLARE + 0.02);
    tl.fromTo(
      emberRing,
      { scale: 0.35, opacity: 0 },
      { scale: 3.6, opacity: 1, duration: 0.15, ease: 'power2.out' },
      FLARE,
    );
    tl.to(emberRing, { scale: 5.4, opacity: 0, duration: 0.44, ease: 'power1.out' }, FLARE + 0.15);

    // shockwave rings
    tl.fromTo(
      ringA,
      { scale: 0.25, opacity: 0.95 },
      { scale: 30, opacity: 0, duration: 0.8, ease: 'power2.out' },
      FLARE,
    );
    tl.fromTo(
      ringB,
      { scale: 0.2, opacity: 0.85 },
      { scale: 20, opacity: 0, duration: 0.74, ease: 'power2.out' },
      FLARE + 0.07,
    );

    // hands let go as the front breaks open
    tl.to([charcoal, ascii], { opacity: 0, duration: 0.34, ease: 'power1.out' }, 1.63);
    tl.to(ember, { opacity: 0, duration: 0.32, ease: 'power1.in' }, 2.0);

    // overlay exits
    tl.to(root, { opacity: 0, duration: 0.16, ease: 'none' }, CUT_END - 0.16);

    // ---- master rAF: glyphs, stage push, shake, burst ---------------------
    const t0 = performance.now();
    let raf = 0;
    let burst: Burst | null = null;
    let frontShown = false;

    const loop = (now: number) => {
      const t = (now - t0) / 1000;
      drawGlyphs(t);

      const push = 1 - Math.pow(1 - clamp((t - 1.5) / 0.44, 0, 1), 3);
      const s = 1 + 0.045 * push;
      let dx = 0;
      let dy = 0;
      const ts = t - 1.58;
      if (ts > 0 && ts < 0.56) {
        const amp = 7.5 * Math.exp(-ts * 10) * (1 - ts / 0.56);
        dx = amp * Math.sin(ts * 56);
        dy = amp * 0.75 * Math.cos(ts * 47);
      }
      stage.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;

      if (t >= BURST0) {
        if (!burst) burst = createBurst(front, ex, ey, coarse);
        if (!frontShown) {
          frontShown = true;
          front.style.opacity = '1';
        }
        burst.frame(t - BURST0);
      }
      if (t < CUT_END + 0.3) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      tl.kill();
      fade.kill();
      burst?.destroy();
      ember.classList.remove('is-flare');
      stage.style.transform = '';
      root.style.opacity = '';
      front.style.opacity = '0';
      glyphCanvas.style.opacity = '1';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handPaths]);

  return (
    <div
      className="cut"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="the moment of touch"
      style={{ position: 'fixed', inset: 0, zIndex: 90, background: 'var(--ground)' }}
    >
      <ArtStudio mode="peek" />
      <canvas
        className="cut__front"
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      />
      <div className="cut__stage hands" aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div className="cut__charcoal" style={{ position: 'absolute', left: MEET_X, top: MEET_Y, width: HAND_W }}>
          <div className="cut__hand-a" style={{ transform: `translate(-${HAND_TIP_X}, -${HAND_TIP_Y})` }}>
            <svg
              className="cut__ink-svg"
              viewBox={`0 0 ${HAND_BOX.w} ${HAND_BOX.h}`}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ display: 'block', width: '100%', height: 'auto' }}
            >
              {(handPaths || []).map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill="#f1eee7"
                  fillOpacity={0}
                  stroke="#f1eee7"
                  strokeWidth={1.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  pathLength={1}
                  style={{ strokeDasharray: '1 1.02', strokeDashoffset: 1 }}
                />
              ))}
            </svg>
          </div>
        </div>

        <div
          className="cut__ascii"
          style={{
            position: 'absolute',
            left: MEET_X,
            top: MEET_Y,
            width: HAND_W,
            transform: `translate(-${ASCII_TIP_X}, -${ASCII_TIP_Y})`,
          }}
        >
          <div className="cut__ascii-move">
            <div className="cut__tiles" style={{ position: 'absolute', inset: 0 }}>
              {tiles.map((t) => (
                <div
                  key={`${t.col}-${t.row}`}
                  className="cut__tile"
                  style={{
                    position: 'absolute',
                    left: `${(t.col / COLS) * 100}%`,
                    top: `${(t.row / ROWS) * 100}%`,
                    width: `${100 / COLS + 0.12}%`,
                    height: `${100 / ROWS + 0.16}%`,
                    backgroundImage: `url(${ASCII_SRC})`,
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                    backgroundPosition: `${(t.col / (COLS - 1)) * 100}% ${(t.row / (ROWS - 1)) * 100}%`,
                  }}
                />
              ))}
            </div>
            <img
              className="cut__ascii-img"
              src={ASCII_SRC}
              width={ASCII_BOX.w}
              height={ASCII_BOX.h}
              alt=""
              draggable={false}
              style={{ display: 'block', width: '100%', height: 'auto' }}
            />
          </div>
        </div>

        <canvas
          className="cut__glyphs"
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        />

        <div className="cut-ember" style={{ position: 'absolute', left: MEET_X, top: MEET_Y }}>
          <span className="cut-ember__pulse" style={{ position: 'absolute', inset: 0 }}>
            <span
              className="cut-ember__halo"
              style={{
                position: 'absolute',
                left: -16,
                top: -16,
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(200, 62, 56, 0.55) 0%, rgba(164, 40, 46, 0) 70%)',
              }}
            />
            <span
              className="cut-ember__core"
              style={{
                position: 'absolute',
                left: -6,
                top: -6,
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: 'var(--red, #a4282e)',
                boxShadow: '0 0 12px 3px rgba(164, 40, 46, 0.65)',
              }}
            />
          </span>
          <span
            className="cut-ember__ring"
            style={{
              position: 'absolute',
              left: -40,
              top: -40,
              width: 80,
              height: 80,
              borderRadius: '50%',
              border: '2px solid rgba(164, 40, 46, 0.9)',
              opacity: 0,
            }}
          />
        </div>
        <span
          className="cut-ring cut-ring--a"
          style={ringStyle}
        />
        <span
          className="cut-ring cut-ring--b"
          style={ringStyle}
        />
      </div>
    </div>
  );
}

export { BURST_DUR, FLARE, TAU };
