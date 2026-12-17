import type { SyntheticEvent } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../data/projects';

function handlePlateError(event: SyntheticEvent<HTMLImageElement>) {
  const img = event.currentTarget;
  if (img.dataset.fallback === '1') return;
  img.dataset.fallback = '1';
  img.src = '/work/app-placeholder.webp';
}

export function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-heading">
      <h2 id="work-heading" className="work__marker">
        work
      </h2>
      <div className="work__list">
        {PROJECTS.map((project, i) => (
          <Link
            key={project.slug}
            to={`/work/${project.slug}`}
            className={`work-item${i % 2 === 1 ? ' work-item--flip' : ''}`}
          >
            <span className="work-item__plate">
              <img
                src={`/work/${project.slug}.webp`}
                onError={handlePlateError}
                alt=""
                width={1600}
                height={1000}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </span>
            <span className="work-item__meta">
              <h3 className="work-item__name">{project.name}</h3>
              <span className="work-item__tag">{project.tagline}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
