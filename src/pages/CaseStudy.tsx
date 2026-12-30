import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CASE_STUDIES } from '../lib/caseContent';
import { PROJECT_FACTS } from '../lib/siteFacts';
import type { ProjectSlug } from '../data/projects';
import { CaseStudyFigure } from '../components/CaseStudyFigure';
import { InkSwash } from '../components/editorial/InkMarks';
import '../styles/case.css';

interface CaseStudyProps {
  slug: string;
}

function isProjectSlug(value: string): value is ProjectSlug {
  return Object.prototype.hasOwnProperty.call(CASE_STUDIES, value);
}

export function CaseStudy({ slug }: CaseStudyProps) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!isProjectSlug(slug)) {
    return (
      <main className="page case-study case-study--missing theme-paper">
        <p>
          <Link to="/#work" className="cs-back">
            back to all work
          </Link>
        </p>
      </main>
    );
  }

  const content = CASE_STUDIES[slug];
  const index = PROJECT_FACTS.findIndex((project) => project.slug === slug);
  const next = index >= 0 ? PROJECT_FACTS[(index + 1) % PROJECT_FACTS.length] : null;
  const folio = `${String(index + 1).padStart(2, '0')} / ${String(PROJECT_FACTS.length).padStart(2, '0')}`;

  return (
    <main className={`case-study case-study--${slug} theme-paper`} data-case={slug}>
      <div className="page case-study__inner">
        <nav className="cs-nav" aria-label="case study">
          <Link to="/#work" className="cs-back" viewTransition>
            back to all work
          </Link>
          <span className="cs-folio" aria-hidden="true">
            {folio}
          </span>
        </nav>

        <header className="cs-head">
          <h1 className="cs-title">
            {content.title}
            <span className="cs-title__swash" aria-hidden="true">
              <InkSwash />
            </span>
          </h1>
          <div className="cs-overview">
            <p className="cs-tagline">{content.tagline}</p>
            <div className="cs-reference">
              <dl className="cs-facts" aria-label="project details">
                {content.specs.map((spec) => (
                  <div key={spec.label} className="cs-facts__row">
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
              {content.repo ? (
                <p className="cs-repo">
                  <a href={content.repo.href} target="_blank" rel="noreferrer">
                    {content.repo.label}
                  </a>
                </p>
              ) : null}
            </div>
          </div>
        </header>

        <CaseStudyFigure slug={slug} />

        <article className="cs-body" aria-label={`${content.title} case study`}>
          {content.sections.map((section, i) => (
            <section key={`${slug}-${i}`} className="cs-section">
              {section.heading ? (
                <h2 className="cs-section__head">
                  <span className="cs-section__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{section.heading}</span>
                </h2>
              ) : null}
              {section.body.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </section>
          ))}
          <p className="cs-pull">{content.pull}</p>
        </article>

        <footer className="cs-foot">
          <Link to="/#work" className="cs-back" viewTransition>
            back to all work
          </Link>
          {next ? (
            <Link to={next.route} className="cs-next" viewTransition>
              <span>next project</span>
              <em>{next.name}</em>
            </Link>
          ) : null}
        </footer>
      </div>
    </main>
  );
}
