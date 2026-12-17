import type { RefObject } from 'react';
import { Hero } from '../components/Hero';
import { Work } from '../components/Work';
import { About } from '../components/About';
import { ClosingHand } from '../components/ClosingHand';

interface HomeProps {
  heroTitleRef: RefObject<HTMLHeadingElement | null>;
}

export function Home({ heroTitleRef }: HomeProps) {
  return (
    <>
      <main className="home">
        <Hero heroTitleRef={heroTitleRef} />
        <Work />
        <About />
      </main>
      <ClosingHand />
    </>
  );
}
