import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProjectIndex } from '../components/ProjectIndex';
import { Worktable } from '../components/Worktable';

gsap.registerPlugin(ScrollTrigger);

interface HomeProps {
  heroTitleRef: RefObject<HTMLHeadingElement | null>;
}

export function Home({ heroTitleRef }: HomeProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.reveal', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: {
          trigger: root,
          start: 'top 80%',
          once: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={rootRef} className="page">
      <header className="hero">
        <div className="hero__top">
          <span className="mono">indonesia</span>
          <span className="mono">available for work</span>
        </div>
        <h1 ref={heroTitleRef} className="hero__title">
          rakka.
        </h1>
        <p className="hero__lede reveal">
          self-taught frontend developer. i build the interface and the concept behind it, so the
          layout, the motion, and the reason for both are one decision.
        </p>
      </header>

      <section className="section reveal" aria-labelledby="work-heading">
        <div className="section__head">
          <h2 id="work-heading" className="mono">
            selected work
          </h2>
          <span className="mono">02</span>
        </div>

        <ProjectIndex />
      </section>

      <section className="section section--worktable reveal" aria-labelledby="worktable-heading">
        <div className="section__head">
          <h2 id="worktable-heading" className="mono">
            the worktable
          </h2>
          <span className="mono">a desk with two doors</span>
        </div>
        <Worktable />
      </section>

      <section className="section reveal" aria-labelledby="about-heading">
        <div className="section__head">
          <h2 id="about-heading" className="mono">
            about
          </h2>
        </div>
        <p className="about__copy">
          i came to code from drawing. i build things i need, then wonder why i needed them.
          focused on type, motion, and interfaces that feel considered without getting in the way.
        </p>
      </section>

      <footer className="footer reveal">
        <div className="footer__links">
          <a href="mailto:mrakkakhairilazwar@gmail.com">mrakkakhairilazwar@gmail.com</a>
          <a href="https://github.com/rokuroo171" target="_blank" rel="noreferrer">
            github
          </a>
          <a href="https://instagram.com/rakka.tar.xz" target="_blank" rel="noreferrer">
            instagram
          </a>
          <a href="https://www.linkedin.com/in/m-rakka-0175683b4" target="_blank" rel="noreferrer">
            linkedin
          </a>
        </div>
        <p className="mono footer__note">built by rakka. no tracking, no analytics.</p>
      </footer>
    </main>
  );
}

