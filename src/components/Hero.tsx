import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ARTWORKS } from '../data/artworks';
import { prefersReducedMotion } from '../lib/motion';
import { setTooth, type Stroke } from '../lib/charcoal';
import { Scribble } from './charcoal/Scribble';
import { Sweeps } from './charcoal/Sweeps';
import { HERO_ENTER_EVENT } from './hero/state';
import { InkSwash } from './editorial/InkMarks';

// The paper is blacked in behind the drawing, the way a ground is laid before
// the lights are pulled out of it.
const GROUND: Stroke[] = [
  { path: [[0.1, 0.2], [0.45, 0.02], [0.6, 0.22], [0.93, 0.1]], width: 0.3, color: '#14120f', alpha: 0.5, delay: 200 },
  { path: [[0.95, 0.3], [0.6, 0.45], [0.35, 0.35], [0.05, 0.55]], width: 0.36, color: '#14120f', alpha: 0.42, delay: 420 },
  { path: [[0.07, 0.72], [0.4, 0.56], [0.62, 0.82], [0.96, 0.66]], width: 0.34, color: '#14120f', alpha: 0.5, delay: 660 },
  { path: [[0.85, 0.9], [0.62, 0.78], [0.4, 0.97], [0.16, 0.88]], width: 0.22, color: '#14120f', alpha: 0.45, delay: 900 },
  { path: [[0.7, 0.04], [0.82, 0.1], [0.9, 0.0], [0.99, 0.2]], width: 0.022, color: '#14120f', alpha: 0.85, delay: 1300, duration: 500 },
  { path: [[0.02, 0.9], [0.1, 0.99], [0.22, 0.9], [0.36, 0.99]], width: 0.03, color: '#a4282e', alpha: 0.85, delay: 1500, duration: 600 },
];

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const forcedStill = useMemo(() => new URLSearchParams(window.location.search).has('still'), []);
  const plate = ARTWORKS[0];

  useEffect(setTooth, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    let timer = 0;
    const onEnter = () => {
      delete document.documentElement.dataset.boot;
      root.dataset.enter = 'true';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        delete root.dataset.enter;
      }, 1500);
    };
    window.addEventListener(HERO_ENTER_EVENT, onEnter);
    return () => {
      window.removeEventListener(HERO_ENTER_EVENT, onEnter);
      window.clearTimeout(timer);
      delete root.dataset.enter;
    };
  }, [reduced]);

  return (
    <section
      ref={rootRef}
      id="top"
      className={`hero theme-paper${reduced || forcedStill ? ' hero--still' : ''}`}
      aria-labelledby="hero-title"
    >
      <Scribble className="hero__scribble" color="#14120f" />
      <div className="hero__inner">
        <div className="hero__stage">
          <div className="hero__copy">
            <h1 id="hero-title" className="hero__title">
              <span className="hero__line">self-taught</span>
              <span className="hero__line">developer</span>
              <span className="hero__line hero__line--last">
                who <em className="hero__draws">draws<InkSwash /></em>
              </span>
            </h1>
            <p className="hero__lede">
              i build small software. the rest comes out in charcoal.
            </p>
          </div>

          <div className="hero__print">
            <Sweeps strokes={GROUND} className="hero__ground" />
            <Link to="/gallery" className="hero__plate-link" viewTransition>
              <figure className="hero__plate">
                <img src={plate.src} width={plate.width} height={plate.height} alt={plate.alt} />
              </figure>
              <span className="hero__plate-cap">
                <em>{plate.title}</em>
                <span>{plate.meta}</span>
              </span>
            </Link>
          </div>
        </div>

        <div className="hero__foot">
          <p className="hero__facts">based in indonesia. go, typescript, python, javascript.</p>
          <Link to="/gallery" className="hero__studio" viewTransition>
            <span className="hero__studio-note">there is more on the other side</span>
            <span className="hero__studio-link">open the studio</span>
          </Link>
          <nav className="hero__links" aria-label="quick links">
            <Link to="/#work">work</Link>
            <a href="/cv/">cv</a>
            <Link to="/#reach-me">contact</Link>
          </nav>
        </div>
      </div>
    </section>
  );
}
