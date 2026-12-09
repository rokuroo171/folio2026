import { useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { PROJECTS } from '../data/projects';
import { prefersReducedMotion } from '../lib/motion';

export function ProjectIndex() {
  const listRef = useRef<HTMLUListElement>(null);

  return (
    <ul ref={listRef} className="project-list">
      {PROJECTS.map((project) => (
        <li key={project.slug} className="project-row">
          <Link
            to={`/work/${project.slug}`}
            className="project-row__link"
            onMouseEnter={(event) => {
              if (prefersReducedMotion()) return;
              gsap.to(event.currentTarget, { x: 18, duration: 0.35, ease: 'power3.out' });
            }}
            onMouseLeave={(event) => {
              gsap.to(event.currentTarget, { x: 0, duration: 0.35, ease: 'power3.out' });
            }}
          >
            <span className="project-row__name">{project.name}</span>
            <span className="project-row__tagline">{project.tagline}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
