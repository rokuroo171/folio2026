import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Hero } from '../components/Hero';
import { ProjectIndex } from '../components/ProjectIndex';
import { prefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

interface HomeProps {
  heroTitleRef: RefObject<HTMLHeadingElement | null>;
}

export function Home({ heroTitleRef }: HomeProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.spread').forEach((spread) => {
        gsap.from(spread.children, {
          y: 32,
          opacity: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: spread, start: 'top 78%', once: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <main ref={rootRef} className="page">
      <Hero heroTitleRef={heroTitleRef} />

      <section className="spread spread--work" aria-labelledby="work-heading">
        <h2 id="work-heading" className="spread__title">selected work</h2>
        <ProjectIndex />
      </section>

      <section className="spread spread--about" aria-labelledby="about-heading">
        <h2 id="about-heading" className="spread__title">about</h2>
        <p className="about__copy">
          i came to code from drawing. i build things i need, then wonder why i needed them.
        </p>
      </section>

      <section className="closing" aria-labelledby="contact-heading">
        <h2 id="contact-heading" className="closing__title">say something</h2>
        <a className="closing__contact" href="mailto:mrakkakhairilazwar@gmail.com">
          let's make something
        </a>
        <p className="closing__note">no tracking, no analytics. just mail.</p>
      </section>
    </main>
  );
}
