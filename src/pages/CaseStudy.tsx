import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface CaseStudyProps {
  slug: 'glean' | 'capiro';
}

const STARS = [
  { id: 'index', x: 22, y: 34, label: 'index.md', links: ['trails', 'sidecar'] },
  { id: 'trails', x: 54, y: 24, label: 'trails.json', links: ['index', 'milkdown'] },
  { id: 'sidecar', x: 38, y: 68, label: '.glean', links: ['index', 'wails'] },
  { id: 'milkdown', x: 76, y: 46, label: 'milkdown.md', links: ['trails', 'wails'] },
  { id: 'wails', x: 64, y: 74, label: 'wails-v2.md', links: ['sidecar', 'milkdown'] },
];

function GleanConstellation() {
  const [activeId, setActiveId] = useState<string>('trails');
  const activeStar = STARS.find((s) => s.id === activeId) ?? STARS[0];

  return (
    <div className="moment moment--glean">
      <div className="moment__head">
        <span className="mono">interactive moment</span>
        <span className="mono">hover a star to trace co-visits</span>
      </div>
      <svg viewBox="0 0 100 90" className="constellation" role="img" aria-label="glean constellation preview">
        {STARS.map((star) =>
          star.links.map((targetId) => {
            const target = STARS.find((s) => s.id === targetId);
            if (!target || star.id > target.id) return null;
            const lit =
              activeStar.id === star.id ||
              activeStar.id === target.id ||
              (activeStar.links.includes(star.id) && activeStar.links.includes(target.id));
            return (
              <line
                key={`${star.id}-${target.id}`}
                x1={star.x}
                y1={star.y}
                x2={target.x}
                y2={target.y}
                className={`constellation__edge ${lit ? 'constellation__edge--lit' : ''}`}
              />
            );
          })
        )}
        {STARS.map((star) => {
          const isCurrent = star.id === activeStar.id;
          const isNeighbor = activeStar.links.includes(star.id);
          return (
            <g
              key={star.id}
              className="constellation__node"
              onMouseEnter={() => setActiveId(star.id)}
              onClick={() => setActiveId(star.id)}
              data-cursor-label="star"
            >
              <circle
                cx={star.x}
                cy={star.y}
                r={isCurrent ? 2.8 : isNeighbor ? 2 : 1.4}
                className={`constellation__dot ${isCurrent ? 'constellation__dot--active' : ''}`}
              />
              <text x={star.x + 3.5} y={star.y + 1.2} className="constellation__label">
                {star.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function CapiroComposer() {
  const [padded, setPadded] = useState(true);
  const [darkFrame, setDarkFrame] = useState(true);

  return (
    <div className="moment moment--capiro">
      <div className="moment__head">
        <span className="mono">interactive moment</span>
        <div className="moment__controls">
          <button
            type="button"
            className="chip"
            onClick={() => setPadded((v) => !v)}
          >
            {padded ? 'Padding: 32px' : 'Padding: 0px'}
          </button>
          <button
            type="button"
            className="chip"
            onClick={() => setDarkFrame((v) => !v)}
          >
            {darkFrame ? 'Backdrop: Ink' : 'Backdrop: Paper'}
          </button>
        </div>
      </div>
      <div
        className={`composer-stage ${darkFrame ? 'composer-stage--ink' : 'composer-stage--paper'}`}
        style={{ padding: padded ? '2rem' : '0.5rem' }}
      >
        <div className="composer-shot">
          <span className="mono">go-composited export</span>
          <p>preview and exported png/jpeg share the same pipeline.</p>
        </div>
      </div>
    </div>
  );
}

export function CaseStudy({ slug }: CaseStudyProps) {
  const rootRef = useRef<HTMLElement>(null);
  const isGlean = slug === 'glean';

  useEffect(() => {
    window.scrollTo(0, 0);
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.cs-reveal', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        stagger: 0.08,
      });
    }, root);

    return () => ctx.revert();
  }, [slug]);

  return (
    <main ref={rootRef} className={`case-study ${isGlean ? 'case-study--glean' : ''}`}>
      <div className="page">
        <nav className="cs-nav cs-reveal">
          <Link to="/" className="mono" data-cursor-label="back">
            index
          </Link>
          <span className="mono">{isGlean ? '01 / 02' : '02 / 02'}</span>
        </nav>

        <header className="cs-hero cs-reveal">
          <h1 className="cs-hero__title">{slug}</h1>
          <p className="cs-hero__tagline">
            {isGlean
              ? 'a notes app where every note is a star.'
              : 'a capture app with a curated showcase workflow.'}
          </p>
          <div className="cs-meta mono">
            <span>{isGlean ? 'go / react / wails' : 'go / wails / react'}</span>
            <span>{isGlean ? 'gpl-3.0' : 'gpl-3.0 · early w.i.p.'}</span>
          </div>
        </header>

        <section className="cs-section cs-reveal">
          {isGlean ? <GleanConstellation /> : <CapiroComposer />}
        </section>

        <section className="cs-section cs-grid cs-reveal">
          <div>
            <h2 className="mono">context</h2>
            <p>
              {isGlean
                ? 'started from wanting a cozier, night-themed markdown notebook without plugin bloat. plain markdown files live in a folder with a .glean json sidecar so the notebook outlives the app.'
                : 'built to turn raw region, window, and fullscreen captures into clean showcase frames without opening a separate editor.'}
            </p>
          </div>
          <div>
            <h2 className="mono">key decision</h2>
            <p>
              {isGlean
                ? 'the constellation view is never authored. no manual tags or edges: opening and revisiting a note sets star brightness, and co-visit patterns draw the lines in trails.json.'
                : 'compositing happens in go so the live preview and the exported image match. windows capture is wired today; png and jpeg export work, webp is not wired yet.'}
            </p>
          </div>
        </section>

        <footer className="cs-footer cs-reveal">
          <Link
            to={isGlean ? '/work/capiro' : '/work/glean'}
            className="cs-next"
            data-cursor-label="next"
          >
            <span className="mono">next project</span>
            <span className="cs-next__name">{isGlean ? 'capiro' : 'glean'}</span>
          </Link>
        </footer>
      </div>
    </main>
  );
}

