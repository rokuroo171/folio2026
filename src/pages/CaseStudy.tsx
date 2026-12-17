import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CASE_STUDIES } from '../lib/caseContent';
import type { ProjectSlug } from '../data/projects';

interface CaseStudyProps {
  slug: string;
}

function isProjectSlug(value: string): value is ProjectSlug {
  return Object.prototype.hasOwnProperty.call(CASE_STUDIES, value);
}

function CasePlate({ slug, title, meta }: { slug: string; title: string; meta: string }) {
  const [missing, setMissing] = useState(false);

  return (
    <figure className={`cs-plate${missing ? ' cs-plate--placeholder' : ''}`}>
      {!missing ? (
        <img
          src={`/work/${slug}.webp`}
          onError={() => setMissing(true)}
          alt=""
          width={1600}
          height={1000}
          decoding="async"
        />
      ) : (
        <div className="cs-plate__placeholder" aria-hidden="true">
          <div className="cs-plate__placeholder-inner">
            <p className="cs-plate__placeholder-name">{title}</p>
            <svg
              className="cs-plate__placeholder-rule"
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
            <p className="cs-plate__placeholder-meta">{meta}</p>
          </div>
        </div>
      )}
    </figure>
  );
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
            {content.facts.map((fact, i) => {
              const isLast = i === content.facts.length - 1;
              const chunk = (
                <span className={isLast && content.facts.length > 1 ? 'cs-facts__item cs-facts__item--last' : 'cs-facts__item'}>
                  {fact}
                </span>
              );
              if (i === 0) return <Fragment key={fact}>{chunk}</Fragment>;
              if (isLast) {
                return (
                  <span key={fact} className="cs-facts__tail">
                    <span className="cs-facts__sep" aria-hidden="true">
                      {' · '}
                    </span>
                    {chunk}
                  </span>
                );
              }
              return (
                <Fragment key={fact}>
                  <span className="cs-facts__sep" aria-hidden="true">
                    {' · '}
                  </span>
                  {chunk}
                </Fragment>
              );
            })}
          </p>
          {content.repo ? (
            <p className="cs-repo">
              <a href={content.repo.href} target="_blank" rel="noreferrer">
                {content.repo.label}
              </a>
            </p>
          ) : null}
        </header>

        <CasePlate key={slug} slug={slug} title={content.title} meta={content.facts.join(' / ')} />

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
