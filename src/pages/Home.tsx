import { Hero } from '../components/Hero';
import { Work } from '../components/Work';
import { ClosingHand } from '../components/ClosingHand';

export function Home() {
  return (
    <>
      <main className="home">
        <Hero />
        <Work />
      </main>
      <ClosingHand />
    </>
  );
}
