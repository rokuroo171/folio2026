import { useEffect, useRef, useState } from 'react';
import { ASCII_SRC, DOVE_SRC, HAND_SRC } from './closing/art';

const STUDIES = [
  { name: 'charcoal', src: HAND_SRC, width: 663, height: 330 },
  { name: 'ascii', src: ASCII_SRC, width: 687, height: 404 },
] as const;

interface ArtStudioProps {
  mode?: 'peek';
  heading?: 'h1' | 'h2';
}

export function ArtStudio({ mode, heading = 'h2' }: ArtStudioProps) {
  const [selected, setSelected] = useState<(typeof STUDIES)[number] | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const peek = mode === 'peek';
  const Heading = heading;

  useEffect(() => {
    if (peek) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) dialog.showModal();
    if (!selected && dialog.open) dialog.close();
  }, [peek, selected]);

  const studio = (
    <div
      className={peek ? 'studio studio--peek' : 'studio'}
      inert={peek || undefined}
      aria-hidden={peek || undefined}
    >
      <header className="studio__masthead">
        <Heading className="studio__title">studio</Heading>
      </header>
      <div className="studio__curation">
        <figure className="studio__dove">
          <img
            className="studio__dove-img"
            src={DOVE_SRC}
            width={864}
            height={1152}
            alt="charcoal drawing of hands holding a dove"
            draggable={false}
          />
          <figcaption className="studio__caption">
            <span className="studio__caption-title">held, still</span>
            <span className="studio__caption-date">charcoal, 24.11.26</span>
          </figcaption>
        </figure>
        <div className="studio__curation-side">
          <p className="studio__note">i draw the idea, then build it.</p>
          <div className="studio__studies">
            {STUDIES.map((study) => (
              <figure className="studio__study-item" key={study.name}>
                <button
                  className="studio__study-button"
                  type="button"
                  aria-label={`view ${study.name} study`}
                  onClick={() => {
                    if (!peek) setSelected(study);
                  }}
                >
                  <img
                    className="studio__study-img"
                    src={study.src}
                    width={study.width}
                    height={study.height}
                    alt=""
                    draggable={false}
                  />
                </button>
                <figcaption className="studio__study-label">{study.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
      <div className="studio__contact">
        <a className="studio__contact-mail" href="mailto:mrakkakhairilzwar@gmail.com">mrakkakhairilzwar@gmail.com</a>
        <a className="studio__contact-link" href="https://www.linkedin.com/in/m-rakka/" target="_blank" rel="noopener noreferrer">linkedin</a>
        <p className="studio__contact-note">i am available for work</p>
      </div>
    </div>
  );

  return (
    <>
      {studio}
      {!peek && (
        <dialog
          ref={dialogRef}
          className="studio__dialog"
          aria-label={selected ? `${selected.name} study` : 'study'}
          onClose={() => setSelected(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          {selected && (
            <div className="studio__dialog-content">
              <img src={selected.src} width={selected.width} height={selected.height} alt={`${selected.name} hand study`} />
              <button type="button" className="studio__dialog-close" onClick={() => setSelected(null)}>close</button>
            </div>
          )}
        </dialog>
      )}
    </>
  );
}

export function Gallery() {
  return (
    <main>
      <ArtStudio heading="h1" />
    </main>
  );
}
