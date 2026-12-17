import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../data/projects';
import type { ProjectSummary } from '../data/projects';

function projectMetaText(project: ProjectSummary) {
  return [project.stack, project.year].filter(Boolean).join(' / ');
}

// The charcoal plate holds until a capture lands at
// public/work/<slug>.webp, then the plate swaps to it.
function useWorkCapture(slug: string) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const probe = new Image();
    probe.onload = () => {
      if (alive) setSrc(`/work/${slug}.webp`);
    };
    probe.src = `/work/${slug}.webp`;
    return () => {
      alive = false;
    };
  }, [slug]);

  return src;
}

function WorkPlate({ project, eager }: { project: ProjectSummary; eager: boolean }) {
  const capture = useWorkCapture(project.slug);

  return (
    <span className="work-item__plate">
      {capture ? (
        <img
          src={capture}
          alt=""
          width={1600}
          height={1000}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      ) : (
        <span className="work-item__placeholder" aria-hidden="true">
          <span className="work-item__placeholder-inner">
            <span className="work-item__placeholder-name">{project.name}</span>
            <svg
              className="work-item__placeholder-rule"
              viewBox="0 0 320 12"
              preserveAspectRatio="none"
              focusable="false"
            >
              <path
                d="M2 7.5C38 4.5 74 9.5 112 6.5C150 3.5 188 8.5 226 6C264 3.5 292 7 318 5.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <span className="work-item__placeholder-meta">{projectMetaText(project)}</span>
          </span>
        </span>
      )}
    </span>
  );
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
            <WorkPlate project={project} eager={i === 0} />
            <span className="work-item__meta">
              <h3 className="work-item__name">{project.name}</h3>
              <p className="work-item__tag">{project.tagline}</p>
              <p className="work-item__details">
                <span className="work-item__details-stack">{project.stack}</span>
                {project.year ? (
                  <span className="work-item__details-year">
                    <span className="work-item__details-sep" aria-hidden="true"> / </span>
                    {project.year}
                  </span>
                ) : null}
              </p>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}