import { useEffect, useMemo, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Hero } from '../components/Hero';
import { ProjectIndex } from '../components/ProjectIndex';
import { ClosingHand } from '../components/ClosingHand';
import { prefersReducedMotion } from '../lib/motion';
import { makeGrainTile, tornClipPair } from '../lib/marks';

gsap.registerPlugin(ScrollTrigger);

interface HomeProps {
  heroTitleRef: RefObject<HTMLHeadingElement | null>;
}

export function Home({ heroTitleRef }: HomeProps) {
  const rootRef = useRef<HTMLElement>(null);
  const boneTear = useMemo(() => tornClipPair(12, 6).shown, []);
  const redTear = useMemo(() => tornClipPair(10, 5).shown, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>('.spread--work').forEach((el) => {
      el.style.backgroundImage = `url(${makeGrainTile(true)})`;
    });
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>('[data-tear]').forEach((el) => {
        const pair = tornClipPair();
        gsap.set(el, { clipPath: pair.hidden });
        gsap.to(el, {
          clipPath: pair.shown,
          duration: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 95%',
            end: 'top 40%',
            scrub: 1,
          },
        });
      });
      root.querySelectorAll<HTMLElement>('[data-stamp]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(0 100% 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0)',
            duration: 0.5,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              end: 'top 60%',
              scrub: 0.4,
            },
          },
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <main ref={rootRef} className="page">
      <Hero heroTitleRef={heroTitleRef} />
      <div className="tear tear--bone" style={{ clipPath: boneTear }} aria-hidden="true" />
      <section className="spread spread--work" aria-labelledby="work-heading">
        <div className="work__inner" data-tear>
          <h2 id="work-heading" className="work__title">
            selected <span className="band band--red" data-stamp>work</span>
          </h2>
          <ProjectIndex />
        </div>
      </section>
      <div className="tear tear--red" style={{ clipPath: redTear }} aria-hidden="true" />
      <section className="spread spread--about" aria-labelledby="about-heading">
        <div className="about__inner" data-tear>
          <h2 id="about-heading" className="about__giant">
            i came to code from <span className="band band--red" data-stamp>drawing</span>.
          </h2>
          <p className="about__copy">
            i build things i need, then wonder why i needed them. the code is just another brush.
          </p>
        </div>
      </section>
      <ClosingHand />
    </main>
  );
}
