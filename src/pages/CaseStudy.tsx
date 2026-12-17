import { Fragment, useEffect } from 'react';
import type { SyntheticEvent } from 'react';
import { Link } from 'react-router-dom';
import { CASE_STUDIES } from '../lib/caseContent';
import type { ProjectSlug } from '../data/projects';

interface CaseStudyProps {
  slug: string;
}

function isProjectSlug(value: string): value is ProjectSlug {
  return Object.prototype.hasOwnProperty.call(CASE_STUDIES, value);
}

function handlePlateError(event: SyntheticEvent<HTMLImageElement>) {
  const img = event.currentTarget;
  if (img.dataset.fallback === '1') return;
  img.dataset.fallback = '1';
  img.src = '/work/app-placeholder.webp';
}

export function CaseStudy({ slug }: CaseStudyProps) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!isProjectSlug(slug)) {
    return (
      <main className="page case-study case-study--missing">
        <p>
          <Link to="/#work" className="cs-back">
            back to all work
          </Link>
        </p>
      </main>
    );
  }

  const content = CASE_STUDIES[slug];

  return (
    <main className="case-study">
      <div className="page case-study__inner">
        <nav className="cs-nav" aria-label="case study">
          <Link to="/#work" className="cs-back">
            back to all work
          </Link>
        </nav>

        <header className="cs-head">
          <h1 className="cs-title">{content.title}</h1>
          <p className="cs-tagline">{content.tagline}</p>
          <p className="cs-facts">
            {content.facts.map((fact, i) => (
              <Fragment key={fact}>
                {i > 0 ? (
                  <span className="cs-facts__sep" aria-hidden="true">
                    {' · '}
                  </span>
                ) : null}
                <span>{fact}</span>
              </Fragment>
            ))}
          </p>
          {content.repo ? (
            <p className="cs-repo">
              <a href={content.repo.href} target="_blank" rel="noreferrer">
                {content.repo.label}
              </a>
            </p>
          ) : null}
        </header>

        <figure className="cs-plate">
          <img
            src={`/work/${slug}.webp`}
            onError={handlePlateError}
            alt=""
            width={1600}
            height={1000}
            decoding="async"
          />
        </figure>

        <div className="cs-body">
          {content.sections.map((section, i) => (
            <section key={`${slug}-${i}`} className="cs-section">
              {section.heading ? <h2 className="cs-section__head">{section.heading}</h2> : null}
              {section.body.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </section>
          ))}
          <p className="cs-pull">{content.pull}</p>
        </div>

        <footer className="cs-foot">
          <Link to="/#work" className="cs-back">
            back to all work
          </Link>
        </footer>
      </div>
    </main>
  );
}
