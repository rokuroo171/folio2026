import { Link } from 'react-router-dom';
import { PROJECTS } from '../data/projects';
import { hasProjectPlate, ProjectPlate } from './ProjectPlate';

export function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-heading" tabIndex={-1}>
      <h2 id="work-heading" className="work__marker">
        work
      </h2>
      <ul className="work__list" aria-labelledby="work-heading">
        {PROJECTS.map((project, i) => {
          const id = `work-${project.slug}`;
          const hasPlate = hasProjectPlate(project.slug);

          return (
            <li
              key={project.slug}
              className={`work-item${i % 2 === 1 ? ' work-item--flip' : ''}${hasPlate ? '' : ' work-item--text'}`}
            >
              <Link
                to={`/work/${project.slug}`}
                className="work-item__link"
                aria-labelledby={`${id}-name`}
                aria-describedby={`${id}-summary ${id}-details`}
              >
                {hasPlate ? <ProjectPlate slug={project.slug} index={i} alt="" /> : null}
                <div className="work-item__meta">
                  <h3 id={`${id}-name`} className="work-item__name">{project.name}</h3>
                  <div className="work-item__info">
                    <p id={`${id}-summary`} className="work-item__tag">{project.tagline}</p>
                    <p id={`${id}-details`} className="work-item__details">
                      <span className="work-item__details-stack">{project.stack}</span>
                      {project.year ? (
                        <span className="work-item__details-year">
                          <span className="work-item__details-sep" aria-hidden="true"> / </span>
                          {project.year}
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
