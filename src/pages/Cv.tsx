import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { prefersReducedMotion } from '../lib/motion';
import { makeGrainTile, tornClipPair } from '../lib/marks';

export function Cv() {
  const rootRef = useRef<HTMLElement>(null);
  const boneTear = useMemo(() => tornClipPair(12, 6).shown, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    const root = rootRef.current;
    if (!root) return;
    root.style.backgroundImage = `url(${makeGrainTile(false)})`;

    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>('.cs-tear').forEach((el) => {
        const pair = tornClipPair();
        gsap.fromTo(
          el,
          { clipPath: pair.hidden },
          { clipPath: pair.shown, duration: 0.65, ease: 'power2.out' },
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={rootRef} className="case-study">
      <div className="page">
        <nav className="cs-nav">
          <Link to="/" className="cs-back">
            back to index
          </Link>
        </nav>

        <header className="cs-hero cs-tear">
          <h1 className="cs-hero__title">rakka.</h1>
          <p className="cs-hero__tagline">
            self-taught developer who draws. i build tools for myself and keep the ones that hold up.
          </p>
        </header>

        <div className="tear tear--bone" style={{ clipPath: boneTear }} aria-hidden="true" />

        <section className="cs-section cs-grid cs-tear">
          <div>
            <h2>skills</h2>
            <p>JavaScript, TypeScript, Go, Python, Git, Linux.</p>
          </div>
          <div>
            <h2>work</h2>
            <p>
              <Link to="/work/glean">glean</Link>: a notes app where every note is a star.{' '}
              <Link to="/work/capiro">capiro</Link>: a capture app with a curated showcase workflow. early w.i.p.
            </p>
          </div>
          <div>
            <h2>contact</h2>
            <p>
              <a href="mailto:mrakkakhairilzwar@gmail.com">mrakkakhairilzwar@gmail.com</a>
            </p>
            <p>english, and based in indonesia. i am available for work</p>
          </div>
        </section>
      </div>
    </main>
  );
}

