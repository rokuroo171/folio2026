import { Link } from 'react-router-dom';
import { PROJECTS } from '../data/projects';
import { WireframeDrawing } from './WireframeDrawing';
import { tornBoxClip } from '../lib/marks';

export function ProjectIndex() {
  return (
    <div className="work-pieces">
      {PROJECTS.map((project, i) => (
        <article
          key={project.slug}
          className={`work-piece${i % 2 === 1 ? ' work-piece--flip' : ''}`}
        >
          <Link to={`/work/${project.slug}`} className="work-piece__link">
            <div
              className="work-piece__scrap"
              style={{ clipPath: tornBoxClip(6, 5) }}
            >
              <WireframeDrawing project={project.slug} />
              <span className="work-piece__stamp" aria-hidden="true">
                drawing, not a capture
              </span>
            </div>
            <div className="work-piece__meta">
              <h3 className="work-piece__name">{project.name}</h3>
              <p className="work-piece__tag">{project.tagline}</p>
              <span className="work-piece__open">open the spread</span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
