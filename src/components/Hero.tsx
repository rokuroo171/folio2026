import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { prefersReducedMotion } from '../lib/motion';
import {
  DUST,
  DustSim,
  drawStill as drawDustStill,
  isPhoneWidth,
  makeGrains,
  type Grains,
} from '../lib/dust';
import { heroLayout, paperCornerScreen, type HeroLayout } from '../lib/heroTextures';
import { paintHeroStill, paintPaper } from './hero/still';
import { HERO_REVEAL_EVENT, markStillPainted } from './hero/state';

const HeroScene = lazy(() => import('./HeroScene'));

interface HeroProps {
  heroTitleRef: RefObject<HTMLHeadingElement | null>;
  awaitHandoff?: boolean;
}

interface BoundaryProps {
  children: ReactNode;
  onError: () => void;
}

class SceneBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error('hero scene failed:', error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function readLayout(): HeroLayout {
  return heroLayout(window.innerWidth, window.innerHeight);
}

export function Hero({ heroTitleRef, awaitHandoff = false }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stillRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<DustSim>(new DustSim());
  const wakeFallback = useRef<(() => void) | null>(null);
  const cornerRef = useRef({ x: 0, y: 0 });
  const keyboardCurl = useRef(false);
  const reduced = useRef(prefersReducedMotion()).current;
  const forcedStill = useMemo(() => new URLSearchParams(window.location.search).has('still'), []);
  const [wordmarkVisible, setWordmarkVisible] = useState(!awaitHandoff || reduced || forcedStill);
  const [fontRevision, setFontRevision] = useState(0);
  const [layout, setLayout] = useState<HeroLayout>(readLayout);
  const [grains, setGrains] = useState<Grains>(() =>
    makeGrains(isPhoneWidth(window.innerWidth) ? DUST.phoneCount : DUST.desktopCount),
  );
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lifted, setLifted] = useState(false);
  const [sweepAt, setSweepAt] = useState<number | null>(null);
  const corner = useMemo(() => paperCornerScreen(layout), [layout]);
  const readyDecided = useRef(false);
  const webglOk = useMemo(
    () => !awaitHandoff && !reduced && !forcedStill && hasWebGL(),
    [awaitHandoff, reduced, forcedStill],
  );
  const curlRef = useRef({ target: layout.restCurl, current: layout.restCurl, lifted: false });

  useLayoutEffect(() => {
    if (wordmarkVisible) return;
    const reveal = () => setWordmarkVisible(true);
    window.addEventListener('hero:handoff', reveal, { once: true });
    return () => window.removeEventListener('hero:handoff', reveal);
  }, [wordmarkVisible]);

  useEffect(() => {
    let active = true;
    void document.fonts.ready.then(() => {
      if (active) setFontRevision((revision) => revision + 1);
    });
    return () => { active = false; };
  }, []);

  const wordmarkTarget = useMemo(() => {
    const { word, viewW, viewH, width, height } = layout;
    const inkWidth = word.w / viewW * width * 0.965;
    const centerX = (word.x / viewW + 0.5) * width;
    const centerY = (0.5 - word.y / viewH) * height;
    const ctx = document.createElement('canvas').getContext('2d');
    let inkHeight = inkWidth * 0.25;
    let baselineOffset = 0;
    if (ctx) {
      ctx.font = '700 400px "Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif';
      const size = 400 * inkWidth / (ctx.measureText('rakka.').width || 1);
      ctx.font = `700 ${size}px "Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif`;
      ctx.textBaseline = 'middle';
      const metrics = ctx.measureText('rakka.');
      inkHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent || inkHeight;
      baselineOffset = (metrics.actualBoundingBoxDescent - metrics.actualBoundingBoxAscent) / 2;
    }
    return { left: centerX, top: centerY + baselineOffset, width: inkWidth, height: inkHeight };
  }, [layout, fontRevision]);

  const drawStill = useCallback(
    (sparse = false) => {
      const canvas = stillRef.current;
      if (!canvas) return;
      paintHeroStill(canvas, layout, grains, simRef.current, {
        sparse,
        showWordmark: wordmarkVisible,
        curl: reduced ? layout.hoverCurl : forcedStill ? (lifted ? layout.hoverCurl : layout.restCurl) : layout.restCurl,
      });
      cornerRef.current = paperCornerScreen(layout);
      markStillPainted();
    },
    [layout, grains, wordmarkVisible, reduced, forcedStill, lifted],
  );

  useLayoutEffect(() => {
    drawStill();
    let alive = true;
    document.fonts.ready.then(() => {
      if (alive) drawStill();
    });
    return () => {
      alive = false;
    };
  }, [drawStill]);

  useEffect(() => {
    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const next = readLayout();
        setLayout(next);
        const curl = curlRef.current;
        curl.target = curl.lifted ? next.hoverCurl : next.restCurl;
        curl.current = curl.target;
        const phone = isPhoneWidth(window.innerWidth);
        setGrains((prev) => {
          const wantPhone = prev.count === DUST.phoneCount;
          if (phone === wantPhone) return prev;
          return makeGrains(phone ? DUST.phoneCount : DUST.desktopCount);
        });
        cornerRef.current = paperCornerScreen(next);
      }, 140);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (reduced || forcedStill) return;
    let armed = false;
    const arm = (delay: number) => {
      if (armed) return;
      armed = true;
      setSweepAt(performance.now() + delay);
    };
    const onReveal = () => arm(DUST.sweepDelay);
    window.addEventListener(HERO_REVEAL_EVENT, onReveal);
    const fallback = window.setTimeout(() => arm(900), 5200);
    return () => {
      window.removeEventListener(HERO_REVEAL_EVENT, onReveal);
      window.clearTimeout(fallback);
    };
  }, [reduced, forcedStill]);

  useEffect(() => {
    if (reduced || forcedStill) return;
    const sim = simRef.current;
    let lastX = 0;
    let lastY = 0;
    let lastAt = 0;
    const resetCurl = () => {
      const curl = curlRef.current;
      if (!curl.lifted && !keyboardCurl.current) curl.target = layout.restCurl;
      wakeFallback.current?.();
    };
    const onMove = (event: PointerEvent) => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect || event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) {
        resetCurl();
        return;
      }
      const now = performance.now();
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      const dt = Math.max(8, now - lastAt);
      const speed = lastAt ? Math.hypot(event.clientX - lastX, event.clientY - lastY) / dt : 0;
      const strength = Math.min(2.4, 0.75 + speed * 2.6);
      sim.push(nx, ny, now, strength);
      wakeFallback.current?.();
      lastX = event.clientX;
      lastY = event.clientY;
      lastAt = now;

      const curl = curlRef.current;
      const dx = nx * layout.width - cornerRef.current.x;
      const dy = ny * layout.height - cornerRef.current.y;
      const near = Math.hypot(dx, dy) < Math.min(layout.width, layout.height) * 0.24;
      if (!curl.lifted && !keyboardCurl.current) curl.target = near ? layout.hoverCurl : layout.restCurl;
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') onMove(event);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    const onUp = (event: PointerEvent) => {
      if (event.pointerType === 'touch') resetCurl();
    };
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    const onLeave = (event: PointerEvent) => {
      if (event.relatedTarget === null) resetCurl();
    };
    window.addEventListener('pointerout', onLeave);
    window.addEventListener('blur', resetCurl);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('pointerout', onLeave);
      window.removeEventListener('blur', resetCurl);
    };
  }, [layout, reduced, forcedStill]);

  const toggleCurl = useCallback(() => {
    const curl = curlRef.current;
    curl.lifted = !curl.lifted;
    curl.target = curl.lifted ? layout.hoverCurl : layout.restCurl;
    setLifted(curl.lifted);
    wakeFallback.current?.();
  }, [layout]);

  const fail = useCallback(() => {
    setFailed(true);
    setLive(false);
  }, []);

  const ready = useCallback(() => {
    if (readyDecided.current || reduced || forcedStill) return;
    readyDecided.current = true;
    setLive(true);
  }, [reduced, forcedStill]);

  const useWebgl = webglOk && !reduced && !forcedStill && !failed;

  useEffect(() => {
    if (awaitHandoff || useWebgl || reduced || forcedStill) return;
    const canvas = stillRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Cache the room so the fallback only redraws the grains during a gesture.
    const backdrop = document.createElement('canvas');
    const paperLayer = document.createElement('canvas');
    const paperContext = paperLayer.getContext('2d');
    const fallbackGrains = makeGrains(isPhoneWidth(window.innerWidth) ? 4000 : 8000);
    let active = true;
    let frame = 0;
    let timer = 0;
    let needsPaint = true;
    const paintLayer = () => {
      if (!paperContext) return;
      const dpr = Math.min(window.devicePixelRatio || 1, DUST.maxDpr);
      if (paperLayer.width !== backdrop.width) paperLayer.width = backdrop.width;
      if (paperLayer.height !== backdrop.height) paperLayer.height = backdrop.height;
      paperContext.setTransform(1, 0, 0, 1, 0, 0);
      paperContext.clearRect(0, 0, paperLayer.width, paperLayer.height);
      paperContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintPaper(paperContext, layout, curlRef.current.current);
    };
    const prepare = () => {
      if (!active) return;
      paintHeroStill(backdrop, layout, fallbackGrains, simRef.current, {
        backdropOnly: true,
        omitPaper: true,
        showWordmark: wordmarkVisible,
      });
      canvas.width = backdrop.width;
      canvas.height = backdrop.height;
      paintLayer();
      needsPaint = true;
    };
    prepare();
    void document.fonts.ready.then(() => {
      prepare();
      wake();
    });
    const render = (now: number) => {
      frame = 0;
      if (!active) return;
      const sim = simRef.current;
      if (sweepAt !== null && now >= sweepAt) {
        const t = (now - sweepAt) / DUST.sweepDuration;
        if (t < 1) {
          const eased = t * t * (3 - 2 * t);
          sim.push(0.1 + eased * 0.82, 0.86 - eased * 0.68, now, 1.9, 0.26);
        }
      }
      const hadTrail = sim.trail.length > 0;
      sim.step(now);
      const curl = curlRef.current;
      const movingCurl = Math.abs(curl.target - curl.current) > 0.001;
      if (movingCurl) {
        curl.current += (curl.target - curl.current) * 0.18;
        paintLayer();
      }
      if (needsPaint || hadTrail || movingCurl) {
        const dpr = Math.min(window.devicePixelRatio || 1, DUST.maxDpr);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(backdrop, 0, 0);
        ctx.drawImage(paperLayer, 0, 0);
        drawDustStill(ctx, fallbackGrains, sim, window.innerWidth, window.innerHeight, dpr, { swept: true });
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        needsPaint = false;
      }
      const sweeping = sweepAt !== null && now < sweepAt + DUST.sweepDuration && now >= sweepAt;
      if (sim.trail.length > 0 || hadTrail || sweeping || movingCurl) wake();
    };
    const wake = () => {
      if (active && !frame) frame = window.requestAnimationFrame(render);
    };
    wakeFallback.current = wake;
    wake();
    if (sweepAt !== null) timer = window.setTimeout(wake, Math.max(0, sweepAt - performance.now()));
    return () => {
      active = false;
      wakeFallback.current = null;
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
    };
  }, [awaitHandoff, useWebgl, reduced, forcedStill, layout, sweepAt, wordmarkVisible]);

  return (
    <header ref={rootRef} className="hero" aria-label="rakka. dust room">
      <span
        data-hero-wordmark
        aria-hidden="true"
        style={{ position: 'absolute', pointerEvents: 'none', transform: 'translate(-50%, -50%)', ...wordmarkTarget }}
      />
      <h1 ref={heroTitleRef} className="sr-only">
        rakka.
      </h1>
      <span id="hero-corner-note" className="sr-only">there is more on the other side</span>

      <canvas
        ref={stillRef}
        className={`hero__still${live ? ' hero__still--away' : ''}`}
        aria-hidden="true"
      />

      {useWebgl ? (
        <SceneBoundary onError={fail}>
          <div className={`hero__scene${live ? ' hero__scene--live' : ''}`} aria-hidden="true">
            <Suspense fallback={null}>
              <HeroScene
                layout={layout}
                grains={grains}
                simRef={simRef}
                curlRef={curlRef}
                sweepAt={sweepAt}
                showWordmark={wordmarkVisible}
                dpr={Math.min(window.devicePixelRatio || 1, DUST.maxDpr)}
                onReady={ready}
                onSlow={fail}
                onFail={fail}
              />
            </Suspense>
          </div>
        </SceneBoundary>
      ) : null}

      <div className="hero__vignette" aria-hidden="true" />
      {!reduced && <button
        type="button"
        className="hero__curl"
        onClick={toggleCurl}
        onFocus={(event) => {
          if (!event.currentTarget.matches(':focus-visible')) return;
          keyboardCurl.current = true;
          if (forcedStill) {
            if (!curlRef.current.lifted) setLifted(true);
            return;
          }
          curlRef.current.target = layout.hoverCurl;
          wakeFallback.current?.();
        }}
        onBlur={() => {
          keyboardCurl.current = false;
          if (forcedStill) {
            if (!curlRef.current.lifted) setLifted(false);
            return;
          }
          if (!curlRef.current.lifted) curlRef.current.target = layout.restCurl;
          wakeFallback.current?.();
        }}
        style={{ left: `${corner.x / layout.width * 100}%`, top: `${corner.y / layout.height * 100}%` }}
        aria-label={lifted ? 'close the page corner' : 'open the page corner'}
        aria-describedby="hero-corner-note"
        aria-pressed={lifted}
      />}
    </header>
  );
}
