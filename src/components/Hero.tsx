import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/motion';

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

export function Hero({ heroTitleRef }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lowQuality, setLowQuality] = useState(false);
  const forcedStill = new URLSearchParams(window.location.search).has('still');

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = prefersReducedMotion();
    if (!forcedStill && !reduced && hasWebGL()) setReady(true);
    if (reduced) return;

    const title = heroTitleRef.current;
    const xTo = title ? gsap.quickTo(title, 'x', { duration: 0.4, ease: 'power3.out' }) : null;
    const yTo = title ? gsap.quickTo(title, 'y', { duration: 0.4, ease: 'power3.out' }) : null;

    const onMove = (event: MouseEvent) => {
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      pointerRef.current = { x, y };
      xTo?.(x * 40);
      yTo?.(y * 24);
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

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      ctx.revert();
    };
  }, [heroTitleRef, forcedStill]);

  return (
    <header ref={rootRef} className="hero">
      <img className="hero__still" src="/art/hands-dove.webp" alt="charcoal drawing of a faceless figure holding a dove" />
      {ready && !failed ? (
        <SceneBoundary onError={() => setFailed(true)}>
          <div className="hero__canvas">
            <Suspense fallback={null}>
              <HeroScene
                progressRef={progressRef}
                pointerRef={pointerRef}
                lowQuality={lowQuality}
                onSlow={() => setLowQuality(true)}
              />
            </Suspense>
          </div>
        </SceneBoundary>
      ) : null}
      <div className="hero__top">
        <span>rakka.</span>
        <span>frontend developer, indonesia</span>
      </div>
      <h1 ref={heroTitleRef} className="hero__title">
        rakka.
      </h1>
      <p className="hero__lede">i build the interface and the reason for it as one decision.</p>
      <span className="hero__hint">scroll to fly through</span>
    </header>
  );
}
