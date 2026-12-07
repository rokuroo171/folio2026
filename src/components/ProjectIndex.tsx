import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { PROJECTS, type ProjectSummary } from '../data/projects';

export function ProjectIndex() {
  const containerRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [activeSlug, setActiveSlug] = useState<ProjectSummary['slug'] | null>(null);
  const lastX = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    const preview = previewRef.current;
    if (!container || !preview) return;

    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (coarse || reduced) return;

    gsap.set(preview, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.9 });

    const xTo = gsap.quickTo(preview, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(preview, 'y', { duration: 0.45, ease: 'power3.out' });
    const rotTo = gsap.quickTo(preview, 'rotation', { duration: 0.5, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      const vx = Math.max(-18, Math.min(18, (e.clientX - lastX.current) * 0.45));
      lastX.current = e.clientX;
      xTo(e.clientX);
      yTo(e.clientY - 24);
      rotTo(vx * 0.35);
    };

    container.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      container.removeEventListener('mousemove', onMove);
    };
  }, []);

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    if (activeSlug) {
      gsap.to(preview, {
        opacity: 1,
        scale: 1,
        duration: 0.3,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    } else {
      gsap.to(preview, {
        opacity: 0,
        scale: 0.9,
        duration: 0.22,
        ease: 'power2.in',
        overwrite: 'auto',
      });
    }
  }, [activeSlug]);

  const activeProject = PROJECTS.find((p) => p.slug === activeSlug);

  return (
    <div
      ref={containerRef}
      className={`project-index ${activeSlug ? 'project-index--active' : ''}`}
      onMouseLeave={() => setActiveSlug(null)}
    >
      <ul className="project-list">
        {PROJECTS.map((project) => {
          const isCurrent = activeSlug === project.slug;
          return (
            <li
              key={project.slug}
              className={`project-row ${isCurrent ? 'project-row--active' : ''}`}
              onMouseEnter={() => setActiveSlug(project.slug)}
            >
              <Link
                to={`/work/${project.slug}`}
                className="project-row__link"
                data-cursor-label="view"
              >
                <span className="mono project-row__index">{project.index}</span>
                <span className="project-row__name">{project.name}</span>
                <span className="project-row__tagline">{project.tagline}</span>
                <span className="mono project-row__stack">{project.stack}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div
        ref={previewRef}
        className={`project-preview ${activeSlug ? `project-preview--${activeSlug}` : ''}`}
        aria-hidden="true"
      >
        {activeProject ? (
          <div className="project-preview__inner">
            <div className="project-preview__top">
              <span className="mono">{activeProject.index}</span>
              <span className="mono">{activeProject.year}</span>
            </div>
            <div className="project-preview__title">{activeProject.name}</div>
            <div className="project-preview__sub">{activeProject.tagline}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

