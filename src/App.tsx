import type { ComponentType } from 'react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { Loader } from './components/Loader';
import { Footer } from './components/Footer';
import { CaseStudy } from './pages/CaseStudy';
import { Home } from './pages/Home';
import { Destination } from './pages/Destination';
import { initSmoothScroll } from './lib/scroll';
import * as marks from './lib/marks';

const NotFound = lazy(() => import('./pages/NotFound').then((module) => ({ default: module.NotFound })));

// L2 widens CaseStudy beyond glean / capiro; this keeps raind and rakka routable until then.
const CaseStudyPage = CaseStudy as unknown as ComponentType<{ slug: string }>;

const isLoaderRoute = () => window.location.pathname === '/';

export function App() {
  const [loaderDone, setLoaderDone] = useState(false);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (typeof marks.paintBodyGrain === 'function') {
      marks.paintBodyGrain();
    }
    return initSmoothScroll();
  }, []);

  return (
    <BrowserRouter>
      {!loaderDone && isLoaderRoute() ? (
        <Loader heroTitleRef={heroTitleRef} onComplete={() => setLoaderDone(true)} />
      ) : null}
      <Header />
      <Routes>
        <Route path="/" element={<Home heroTitleRef={heroTitleRef} />} />
        <Route path="/work/glean" element={<CaseStudyPage slug="glean" />} />
        <Route path="/work/capiro" element={<CaseStudyPage slug="capiro" />} />
        <Route path="/work/raind" element={<CaseStudyPage slug="raind" />} />
        <Route path="/work/rakka" element={<CaseStudyPage slug="rakka" />} />
        <Route path="/gallery" element={<Destination title="gallery" />} />
        <Route
          path="*"
          element={
            <Suspense fallback={<main className="page not-found__fallback" />}>
              <NotFound />
            </Suspense>
          }
        />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
