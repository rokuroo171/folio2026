import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const WorktableScene = lazy(() => import('./WorktableScene'));

const LINKS = [
  { label: 'notes / glean', to: '/work/glean' },
  { label: 'frames / capiro', to: '/work/capiro' },
];

function StaticDesk() {
  return (
    <svg className="worktable__svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <line x1="100" y1="390" x2="900" y2="390" stroke="rgba(233,228,208,.45)" strokeWidth="1" />
      <rect x="170" y="250" width="150" height="100" fill="#b8703f" />
      <polygon points="245,215 250,228 264,228 253,236 257,249 245,241 233,249 237,236 226,228 240,228" fill="#e9e4d0" />
      <text x="170" y="372" fill="#e9e4d0" fontFamily="monospace" fontSize="15">notes / glean</text>
      <rect x="430" y="160" width="160" height="105" fill="none" stroke="#e9e4d0" strokeWidth="2" />
      <rect x="446" y="176" width="128" height="73" fill="#141413" stroke="rgba(233,228,208,.35)" strokeWidth="1" />
      <text x="430" y="292" fill="#e9e4d0" fontFamily="monospace" fontSize="15">frames / capiro</text>
      <g transform="rotate(-28 700 300)">
        <rect x="690" y="240" width="16" height="120" rx="4" fill="#e9e4d0" />
      </g>
      <text x="632" y="372" fill="#e9e4d0" fontFamily="monospace" fontSize="15">from drawing</text>
      <rect x="750" y="120" width="140" height="95" fill="#141413" stroke="#e9e4d0" strokeWidth="2" />
      <rect x="764" y="134" width="112" height="67" fill="#e9e4d0" opacity="0.14" />
      <text x="750" y="240" fill="#e9e4d0" fontFamily="monospace" fontSize="15">the craft</text>
    </svg>
  );
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export function Worktable() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const labelHostRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [inView, setInView] = useState(false);
  const [capable, setCapable] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const fewCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
    const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
    setCapable(!reduced && !coarse && !fewCores && !lowMemory);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '200px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!capable || failed) return;
    const onScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      progressRef.current = 1 - Math.min(1, Math.max(0, center / window.innerHeight));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [capable, failed]);

  const showScene = capable && !failed && inView;

  useEffect(() => {
    if (inView) setFailed(false);
  }, [inView]);

  useEffect(() => {
    return () => {
      labelHostRef.current?.removeAttribute('data-cursor-label');
    };
  }, [showScene]);

  return (
    <div ref={containerRef} className="worktable" role="group" aria-label="a desk with two doors">
      <div ref={labelHostRef} className="worktable__scene" data-cursor>
        {showScene ? (
          <SceneBoundary onError={() => setFailed(true)}>
            <Suspense fallback={<StaticDesk />}>
              <WorktableScene
                progressRef={progressRef}
                onSlow={() => setFailed(true)}
                labelHostRef={labelHostRef}
                onNavigate={navigate}
              />
            </Suspense>
          </SceneBoundary>
        ) : (
          <StaticDesk />
        )}
      </div>
      <nav className="worktable__links" aria-label="case studies">
        {LINKS.map((link) => (
          <Link key={link.to} to={link.to} className="mono worktable__link">
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
