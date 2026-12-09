import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Loader } from './components/Loader';
import { CaseStudy } from './pages/CaseStudy';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { Cv } from './pages/Cv';
import { initSmoothScroll } from './lib/scroll';
import { paintBodyGrain } from './lib/marks';

export function App() {
  const [loaderDone, setLoaderDone] = useState(false);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    paintBodyGrain();
    return initSmoothScroll();
  }, []);

  return (
    <BrowserRouter>
      {!loaderDone ? (
        <Loader heroTitleRef={heroTitleRef} onComplete={() => setLoaderDone(true)} />
      ) : null}
      <Routes>
        <Route path="/" element={<Home heroTitleRef={heroTitleRef} />} />
        <Route path="/work/glean" element={<CaseStudy slug="glean" />} />
        <Route path="/work/capiro" element={<CaseStudy slug="capiro" />} />
        <Route path="/cv" element={<Cv />} />
        <Route path="/cv/" element={<Cv />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
