import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/motion';
import {
  HERO,
  artScaleFor,
  bandScaleFor,
  createBandCanvas,
  createPixelCanvas,
  createSmokeCanvas,
  createTypeCanvas,
  frustumHeightAt,
  planePixelHeight,
  planePixelWidth,
  typeScaleFor,
} from '../lib/heroTextures';

gsap.registerPlugin(ScrollTrigger);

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

// The designed still of the hero scene, drawn from the same generators and
// framing numbers the WebGL scene uses. It paints first, and it is the only
// fallback when WebGL fails: one implementation, never a second lesser site.
export function Hero({ heroTitleRef }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stillRef = useRef<HTMLImageElement>(null);
  const compositeRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lowQuality, setLowQuality] = useState(false);
  const [canvasActive, setCanvasActive] = useState(false);
  const [composed, setComposed] = useState(false);
  const forcedStill = new URLSearchParams(window.location.search).has('still');

  const drawComposite = useCallback(() => {
    const canvas = compositeRef.current;
    const still = stillRef.current;
    if (!canvas || !still || !still.complete || !still.naturalWidth) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const aspect = vw / vh;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0e0e0d';
    ctx.fillRect(0, 0, vw, vh);

    const centerY = (worldY: number, z: number) =>
      vh / 2 - (worldY / frustumHeightAt(z)) * vh;

    const drawField = (source: HTMLCanvasElement, unitsSize: number, z: number, alpha: number) => {
      const h = planePixelHeight(unitsSize, z, vh);
      ctx.globalAlpha = alpha;
      ctx.drawImage(source, (vw - h) / 2, (vh - h) / 2, h, h);
      ctx.globalAlpha = 1;
    };

    const drawOverlay = (
      source: HTMLCanvasElement,
      unitsW: number,
      unitsH: number,
      z: number,
      worldY: number,
    ) => {
      const w = planePixelWidth(unitsW, z, vw, aspect);
      const h = planePixelHeight(unitsH, z, vh);
      ctx.save();
      ctx.translate(vw / 2, centerY(worldY, z));
      ctx.rotate(HERO.tilt);
      ctx.drawImage(source, -w / 2, -h / 2, w, h);
      ctx.restore();
    };

    drawField(createSmokeCanvas(), HERO.smoke[0].size, HERO.smoke[0].z, HERO.smoke[0].opacity);
    drawField(createSmokeCanvas(), HERO.smoke[1].size, HERO.smoke[1].z, HERO.smoke[1].opacity);

    const artScale = artScaleFor(aspect);
    const artHeight = planePixelHeight(HERO.art.height * artScale, HERO.art.z, vh);
    const artWidth = artHeight * (still.naturalWidth / still.naturalHeight);
    ctx.drawImage(still, (vw - artWidth) / 2, (vh - artHeight) / 2, artWidth, artHeight);

    const band = bandScaleFor(aspect);
    drawOverlay(createBandCanvas(), band.w, band.h, HERO.band.z, HERO.band.y);
    const type = typeScaleFor(aspect);
    drawOverlay(createTypeCanvas(), type.w, type.h, HERO.type.z, HERO.type.y);

    drawField(createPixelCanvas(), HERO.pixels[0].size, HERO.pixels[0].z, HERO.pixels[0].opacity);
    drawField(createPixelCanvas(), HERO.pixels[1].size, HERO.pixels[1].z, HERO.pixels[1].opacity);

    setComposed(true);
  }, []);

  useEffect(() => {
    drawComposite();
    const still = stillRef.current;
    if (!still) return;
    still.addEventListener('load', drawComposite, { once: true });
    return () => still.removeEventListener('load', drawComposite);
  }, [drawComposite]);

  useEffect(() => {
    window.addEventListener('resize', drawComposite);
    return () => window.removeEventListener('resize', drawComposite);
  }, [drawComposite]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = prefersReducedMotion();
    if (!forcedStill && !reduced && hasWebGL()) setReady(true);

    const onMove = (event: PointerEvent) => {
      pointerRef.current = {
        x: event.clientX / window.innerWidth - 0.5,
        y: event.clientY / window.innerHeight - 0.5,
      };
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });
    }, root);

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      ctx.revert();
    };
  }, [forcedStill]);

  return (
    <header ref={rootRef} className={`hero${composed ? ' hero--composed' : ''}`}>
      <img
        ref={stillRef}
        className={`hero__still ${canvasActive && !failed ? 'hero__still--hidden' : ''}`}
        src="/art/hands-dove.webp"
        width={864}
        height={1152}
        alt="charcoal drawing of a faceless figure holding a dove"
      />
      <canvas
        ref={compositeRef}
        className={`hero__composite ${canvasActive && !failed ? 'hero__composite--hidden' : ''}`}
        aria-hidden="true"
      />
      {ready && !failed ? (
        <SceneBoundary onError={() => setFailed(true)}>
          <div className="hero__canvas">
            <Suspense fallback={null}>
              <HeroScene
                progressRef={progressRef}
                pointerRef={pointerRef}
                lowQuality={lowQuality}
                onSlow={() => setLowQuality(true)}
                onReady={() => setCanvasActive(true)}
              />
            </Suspense>
          </div>
        </SceneBoundary>
      ) : null}
      <div className="hero__top">
        <span>rakka.</span>
        <Link to="/cv">cv</Link>
        <span>frontend developer, indonesia</span>
      </div>
      <h1 ref={heroTitleRef} className="hero__title">
        rakka.
      </h1>
      <p className="hero__lede">i draw the idea, then build it.</p>
      <span className="hero__hint">scroll to fly through</span>
    </header>
  );
}
