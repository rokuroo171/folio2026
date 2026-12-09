import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { prefersReducedMotion } from '../lib/motion';
import { makeGrainTile, tornClipPair } from '../lib/marks';
import { WireframeDrawing } from '../components/WireframeDrawing';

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
        <span>co-visit constellation</span>
        <span>hover a star to trace links</span>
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
        <span>frame composer</span>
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
          <span>go-composited export</span>
          <p>preview and exported png/jpeg share the same pipeline.</p>
        </div>
      </div>
    </div>
  );
}

export function CaseStudy({ slug }: CaseStudyProps) {
  const rootRef = useRef<HTMLElement>(null);
  const isGlean = slug === 'glean';
  const boneTear = useMemo(() => tornClipPair(12, 6).shown, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    const root = rootRef.current;
    if (!root) return;
    root.style.backgroundImage = `url(${makeGrainTile(false)})`;

    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>('.cs-tear').forEach((el) => {
        const pair = tornClipPair();
        gsap.fromTo(
          el,
          { clipPath: pair.hidden },
          { clipPath: pair.shown, duration: 0.65, ease: 'power2.out' },
        );
      });
    }, root);

    return () => ctx.revert();
  }, [slug]);

  return (
    <main ref={rootRef} className={`case-study ${isGlean ? 'case-study--glean' : ''}`}>
      <div className="page">
        <nav className="cs-nav">
          <Link to="/" className="cs-back">
            back to index
          </Link>
          <span className="band band--red">{isGlean ? 'gpl-3.0' : 'early w.i.p.'}</span>
        </nav>

        <header className="cs-hero cs-tear">
          <h1 className="cs-hero__title">{slug}</h1>
          <p className="cs-hero__tagline">
            {isGlean
              ? 'a notes app where every note is a star.'
              : 'a capture app with a curated showcase workflow.'}
          </p>
          <div className="cs-meta">
            <span>{isGlean ? 'go / react / wails' : 'go / wails / react'}</span>
          </div>
        </header>

        <div className="tear tear--bone" style={{ clipPath: boneTear }} aria-hidden="true" />

        <section className="cs-section cs-tear">
          <div className="work-piece__scrap">
            <WireframeDrawing project={slug} />
            <span className="work-piece__stamp">drawing</span>
          </div>
        </section>

        <section className="cs-section cs-tear">
          {isGlean ? <GleanConstellation /> : <CapiroComposer />}
        </section>

        <section className="cs-section cs-grid cs-tear">
          <div>
            <h2>context</h2>
            <p>
              {isGlean
                ? 'started from wanting a cozier, night-themed markdown notebook without plugin bloat. plain markdown files live in a folder with a .glean json sidecar so the notebook outlives the app.'
                : 'built to turn raw region, window, and fullscreen captures into clean showcase frames without opening a separate editor.'}
            </p>
          </div>
          <div>
            <h2>key decision</h2>
            <p>
              {isGlean
                ? 'the constellation view is never authored. no manual tags or edges: opening and revisiting a note sets star brightness, and co-visit patterns draw the lines in trails.json.'
                : 'compositing happens in go so the live preview and the exported image match. windows capture is wired today; png and jpeg export work, webp is not wired yet.'}
            </p>
          </div>
          <div>
            <h2>architecture</h2>
            <p>
              {isGlean
                ? 'wails v2 desktop shell with a go backend watching local markdown files and a react + milkdown editor frontend.'
                : 'go image pipeline for region, window, and fullscreen capture with live frame preview in react.'}
            </p>
          </div>
          <div>
            <h2>status</h2>
            <p>
              {isGlean
                ? 'open source under gpl-3.0. real product captures are the next addition.'
                : 'early work in progress under gpl-3.0. webp export and real captures are next.'}
            </p>
          </div>
        </section>

        <footer className="cs-footer">
          <Link to={isGlean ? '/work/capiro' : '/work/glean'} className="cs-next">
            <span className="cs-next__label">next</span>
            <span className="cs-next__name">{isGlean ? 'capiro' : 'glean'}</span>
          </Link>
        </footer>
      </div>
    </main>
  );
}

