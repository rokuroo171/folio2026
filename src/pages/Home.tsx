import type { RefObject } from 'react';
import { Hero } from '../components/Hero';
import { Work } from '../components/Work';
import { About } from '../components/About';
import { ClosingHand } from '../components/ClosingHand';

interface HomeProps {
  heroTitleRef: RefObject<HTMLHeadingElement | null>;
  awaitHandoff: boolean;
}

export function Home({ heroTitleRef, awaitHandoff }: HomeProps) {
  return (
    <>
      <main className="home">
        <Hero heroTitleRef={heroTitleRef} awaitHandoff={awaitHandoff} />
        <Work />
        <About />
      </main>
      <ClosingHand />
    </>
  );
}
