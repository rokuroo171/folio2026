import { ASCII_SRC, DOVE_SRC, HAND_SRC } from './closing/art';

interface ArtStudioProps {
  mode?: 'peek';
}

export function ArtStudio({ mode }: ArtStudioProps) {
  const rootClass = mode === 'peek' ? 'studio studio--peek' : 'studio';
  const studio = (
    <div className={rootClass}>
      <figure className="studio__dove">
        <img className="studio__dove-img" src={DOVE_SRC} alt="" draggable={false} />
        <figcaption className="studio__caption">
          <span>held, still</span>
          <span>charcoal, 24.11.26</span>
        </figcaption>
      </figure>
      <div className="studio__study">
        <figure className="studio__study-item">
          <img className="studio__study-img" src={HAND_SRC} alt="" draggable={false} />
          <figcaption className="studio__study-label">charcoal</figcaption>
        </figure>
        <figure className="studio__study-item">
          <img className="studio__study-img" src={ASCII_SRC} alt="" draggable={false} />
          <figcaption className="studio__study-label">ascii</figcaption>
        </figure>
      </div>
      <p className="studio__note">i draw the idea, then build it.</p>
      <div className="studio__contact">
        <a className="studio__contact-mail" href="mailto:mrakkakhairilzwar@gmail.com">
          mrakkakhairilzwar@gmail.com
        </a>
        <a
          className="studio__contact-link"
          href="https://www.linkedin.com/in/m-rakka/"
          target="_blank"
          rel="noopener noreferrer"
        >
          linkedin
        </a>
        <p className="studio__contact-note">i am available for work</p>
      </div>
    </div>
  );

  // The peek sits behind the burst, dimmed until the hole opens onto it.
  if (mode === 'peek') {
    return (
      <div
        className="studio__peek"
        style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: 0.5, pointerEvents: 'none' }}
      >
        {studio}
      </div>
    );
  }

  return studio;
}
