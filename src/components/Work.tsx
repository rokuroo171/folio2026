import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { PROJECT_FACTS } from '../lib/siteFacts';
import { prefersReducedMotion } from '../lib/motion';
import type { ProjectSlug } from '../data/projects';

interface WorkPreview {
  src?: string;
  width?: number;
  height?: number;
  quote?: string;
  label: string;
}

const WORK_PREVIEWS: Record<ProjectSlug, WorkPreview> = {
  glean: {
    src: '/work/captures/glean-site.webp',
    width: 1200,
    height: 750,
    label: 'glean, the live site',
  },
  capiro: {
    quote: 'compositing happens in go. the live preview and the exported image share one pipeline.',
    label: 'capiro, early wip',
  },
  raind: {
    src: '/work/captures/raind-thunder.webp',
    width: 640,
    height: 361,
    label: 'raind, thunder mode',
  },
  rakka: {
    src: '/work/captures/site-cover.webp',
    width: 960,
    height: 600,
    label: 'this site, the paper cover',
  },
};

const CARD_WIDTH = 292;
const CARD_HEIGHT = 236;

export function Work() {
  const previewRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const [previewSlug, setPreviewSlug] = useState<ProjectSlug | null>(null);

  useEffect(() => {
    const el = previewRef.current;
    if (!el || !previewSlug) return;
    if (prefersReducedMotion()) return;
    let raf = 0;
    let last = performance.now();
    let tilt = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const current = currentRef.current;
      const target = targetRef.current;
      const ease = 1 - Math.pow(0.000008, dt);
      const previousX = current.x;
      current.x += (target.x - current.x) * ease;
      current.y += (target.y - current.y) * ease;
      const velocity = (current.x - previousX) / dt;
      tilt += (Math.max(-5, Math.min(5, velocity * 0.02)) - tilt) * Math.min(1, dt * 10);
      el.style.transform = `translate3d(${current.x.toFixed(1)}px, ${current.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [previewSlug]);

  const place = (event: ReactPointerEvent<HTMLElement>) => {
    const pad = 18;
    let x = event.clientX + 30;
    let y = event.clientY + 24;
    if (x + CARD_WIDTH > window.innerWidth - pad) x = event.clientX - CARD_WIDTH - 30;
    if (y + CARD_HEIGHT > window.innerHeight - pad) y = Math.max(pad, window.innerHeight - CARD_HEIGHT - pad);
    x = Math.max(pad, x);
    y = Math.max(pad, y);
    targetRef.current = { x, y };
  };

  const showPreview = (slug: ProjectSlug, event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse' || prefersReducedMotion()) return;
    place(event);
    if (!previewSlug) {
      currentRef.current = { ...targetRef.current };
      const el = previewRef.current;
      if (el) {
        el.style.transform = `translate3d(${targetRef.current.x.toFixed(1)}px, ${targetRef.current.y.toFixed(1)}px, 0)`;
      }
    }
    setPreviewSlug(slug);
  };

  const preview = previewSlug ? WORK_PREVIEWS[previewSlug] : null;

  return (
    <section id="work" className="work theme-paper" aria-labelledby="work-heading" tabIndex={-1}>
      <div className="work__inner">
        <header className="work__head">
          <h2 id="work-heading" className="work__title">
            work
          </h2>
          <p className="work__head-note">four projects, 2025 to now</p>
        </header>

        <ol
          className="work__list"
          aria-labelledby="work-heading"
          onPointerLeave={() => setPreviewSlug(null)}
        >
          {PROJECT_FACTS.map((project, i) => {
            const id = `work-${project.slug}`;
            const primary = [project.type, project.role, project.year].filter(Boolean).join(' · ');
            const secondary = [project.stack, project.license, project.release, project.note]
              .filter(Boolean)
              .join(' · ');
            return (
              <li key={project.slug} className="work-item">
                <Link
                  to={project.route}
                  className="work-item__link"
                  aria-labelledby={`${id}-name`}
                  aria-describedby={`${id}-summary ${id}-details`}
                  viewTransition
                  onPointerEnter={(event) => showPreview(project.slug, event)}
                  onPointerMove={(event) => {
                    if (event.pointerType === 'mouse') place(event);
                  }}
                >
                  <span className="work-item__index" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 id={`${id}-name`} className="work-item__name">
                    {project.name}
                  </h3>
                  <span className="work-item__leader" aria-hidden="true" />
                  <div className="work-item__info">
                    <p id={`${id}-summary`} className="work-item__tag">
                      {project.tagline}
                    </p>
                    <p id={`${id}-details`} className="work-item__details">
                      <span className="work-item__details-primary">{primary}</span>
                      {secondary ? <span className="work-item__details-stack">{secondary}</span> : null}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>

      <div ref={previewRef} className="work-preview" data-visible={preview ? 'true' : 'false'} aria-hidden="true">
        {/* All prints stay mounted, so hovering never waits on a decode. */}
        <div className="work-preview__card">
          {Object.entries(WORK_PREVIEWS).map(([slug, item]) =>
            item.src ? (
              <img key={slug} className="work-preview__img" hidden={slug !== previewSlug} src={item.src} width={item.width} height={item.height} alt="" />
            ) : (
              <p key={slug} className="work-preview__quote" hidden={slug !== previewSlug}>{item.quote}</p>
            ),
          )}
          <span className="work-preview__label">{preview?.label}</span>
        </div>
      </div>
    </section>
  );
}
