import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ARTWORKS, DEFAULT_ARTWORK, type Artwork } from '../data/artworks';
import { setTooth } from '../lib/charcoal';
import { prefersReducedMotion } from '../lib/motion';
import { Easel } from './studio/Easel';
import { Sheet } from './studio/Sheet';
import { Viewer } from './studio/Viewer';

interface ArtStudioProps {
  mode?: 'peek';
  heading?: 'h1' | 'h2';
}

export function ArtStudio({ mode, heading = 'h2' }: ArtStudioProps) {
  // A drawing can arrive with the visitor, from the 404.
  const brought = (useLocation().state as { pin?: Artwork } | null)?.pin ?? null;
  const [{ active, direction }, setPlace] = useState({ active: brought ? ARTWORKS.length : DEFAULT_ARTWORK, direction: 0 });
  const [turned, setTurned] = useState(false);
  const [viewing, setViewing] = useState(false);
  const tableRef = useRef<HTMLElement>(null);
  const peek = mode === 'peek';
  const Heading = heading;
  // The visitor's own sheet joins the table once they lay it there.
  const [yours, setYours] = useState<Artwork | null>(brought);
  const works = yours ? [...ARTWORKS, yours] : ARTWORKS;
  const count = works.length;
  const art = works[active] ?? works[0];

  useEffect(setTooth, []);

  const show = (index: number, from: number) => {
    setTurned(false);
    setPlace({ active: (index + count) % count, direction: from });
  };
  const step = (delta: number) => show(active + delta, delta);
  const toTable = () => tableRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  const pin = (drawing: Artwork) => {
    setYours(drawing);
    setTurned(false);
    setPlace({ active: ARTWORKS.length, direction: 1 });
    toTable();
  };

  return (
    <div className={`studio theme-dark${peek ? ' studio--peek' : ''}`} inert={peek || undefined} aria-hidden={peek || undefined}>
      <section
        ref={tableRef}
        className="table"
        aria-label="drawings"
        onKeyDown={(event) => {
          if (count < 2 || viewing) return;
          if (event.key === 'ArrowRight') step(1);
          if (event.key === 'ArrowLeft') step(-1);
        }}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty('--lx', `${event.clientX - box.left}px`);
          event.currentTarget.style.setProperty('--ly', `${event.clientY - box.top}px`);
        }}
      >
        <Heading className="studio__title">studio</Heading>

        {peek ? (
          <div className="sheet">
            <img className="sheet__still" src={art.src} width={art.width} height={art.height} alt="" />
          </div>
        ) : (
          <Sheet art={art} turned={turned} direction={direction} onTurn={setTurned} onOpen={() => setViewing(true)} />
        )}

        <div className="table__label" aria-live="polite">
          <p className="table__title">{art.title}</p>
          <p className="table__meta">{art.meta}</p>
          {turned && <p className="sr-only">back of the sheet. {art.note}</p>}
        </div>

        <div className="table__actions">
          <button type="button" className="studio__button" aria-pressed={turned} onClick={() => setTurned((v) => !v)}>
            {turned ? 'turn it back' : 'turn it over'}
          </button>
          <button type="button" className="studio__button" onClick={() => setViewing(true)}>
            look closer
          </button>
        </div>
      </section>

      {/* The flat file: every sheet at once, for when the table holds many. */}
      {count > 1 && (
        <nav className="drawer" aria-label="all drawings">
          {works.map((item, index) => (
            <button key={item.id} type="button" aria-current={index === active || undefined} onClick={() => {
              show(index, index > active ? 1 : -1);
              toTable();
            }}>
              <img src={item.src} width={item.width} height={item.height} alt="" loading="lazy" />
              <span>{item.title}</span>
            </button>
          ))}
        </nav>
      )}

      {!peek && (
        <>
          <Easel onPin={pin} />
          <p className="studio__exit">
            <Link to="/#work" viewTransition>back to the work</Link>
          </p>
          <Viewer art={viewing ? art : null} onClose={() => setViewing(false)} onStep={count > 1 ? step : undefined} />
        </>
      )}
    </div>
  );
}

export function Gallery() {
  return (
    <main>
      <ArtStudio heading="h1" />
    </main>
  );
}
