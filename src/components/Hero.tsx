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
  isPhoneWidth,
  makeGrains,
  type Grains,
} from '../lib/dust';
import { heroLayout, paperCornerScreen, type HeroLayout } from '../lib/heroTextures';
import { paintHeroStill } from './hero/still';
import { HERO_REVEAL_EVENT, markStillPainted } from './hero/state';

const HeroScene = lazy(() => import('./HeroScene'));

interface HeroProps {
  heroTitleRef: RefObject<HTMLHeadingElement | null>;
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

export function Hero({ heroTitleRef }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stillRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<DustSim>(new DustSim());
  const cornerRef = useRef({ x: 0, y: 0 });
  const reduced = useRef(prefersReducedMotion()).current;
  const forcedStill = useMemo(() => new URLSearchParams(window.location.search).has('still'), []);
  const [layout, setLayout] = useState<HeroLayout>(readLayout);
  const [grains, setGrains] = useState<Grains>(() =>
    makeGrains(isPhoneWidth(window.innerWidth) ? DUST.phoneCount : DUST.desktopCount),
  );
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sweepAt, setSweepAt] = useState<number | null>(null);
  const readyDecided = useRef(false);
  const [webglOk] = useState(() => hasWebGL());
  const curlRef = useRef({ target: layout.restCurl, current: layout.restCurl, lifted: false });

  const drawStill = useCallback(
    (sparse = false) => {
      const canvas = stillRef.current;
      if (!canvas) return;
      paintHeroStill(canvas, layout, grains, simRef.current, { sparse });
      cornerRef.current = paperCornerScreen(layout);
      markStillPainted();
    },
    [layout, grains],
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
    const onMove = (event: PointerEvent) => {
      const now = performance.now();
      const nx = event.clientX / window.innerWidth;
      const ny = event.clientY / window.innerHeight;
      const dt = Math.max(8, now - lastAt);
      const speed = lastAt ? Math.hypot(event.clientX - lastX, event.clientY - lastY) / dt : 0;
      const strength = Math.min(2.4, 0.75 + speed * 2.6);
      sim.push(nx, ny, now, strength);
      lastX = event.clientX;
      lastY = event.clientY;
      lastAt = now;

      const curl = curlRef.current;
      const dx = event.clientX - cornerRef.current.x;
      const dy = event.clientY - cornerRef.current.y;
      const near = Math.hypot(dx, dy) < Math.min(window.innerWidth, window.innerHeight) * 0.24;
      if (!curl.lifted) curl.target = near ? layout.hoverCurl : layout.restCurl;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    const onLeave = () => {
      const curl = curlRef.current;
      if (!curl.lifted) curl.target = layout.restCurl;
    };
    window.addEventListener('pointerout', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerout', onLeave);
    };
  }, [layout, reduced, forcedStill]);

  const toggleCurl = useCallback(() => {
    const curl = curlRef.current;
    curl.lifted = !curl.lifted;
    curl.target = curl.lifted ? layout.hoverCurl : layout.restCurl;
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

  return (
    <header ref={rootRef} className="hero" aria-label="rakka. dust room">
      <h1 ref={heroTitleRef} className="sr-only">
        rakka.
      </h1>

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
      <button
        type="button"
        className="hero__curl"
        onClick={toggleCurl}
        aria-label="open the page corner"
      />
    </header>
  );
}
