import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Cursor } from './components/Cursor';
import { Loader } from './components/Loader';
import { CaseStudy } from './pages/CaseStudy';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { initSmoothScroll } from './lib/scroll';

export function App() {
  const [loaderDone, setLoaderDone] = useState(false);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    return initSmoothScroll();
  }, []);

  return (
    <BrowserRouter>
      <Cursor />
      {!loaderDone ? (
        <Loader heroTitleRef={heroTitleRef} onComplete={() => setLoaderDone(true)} />
      ) : null}
      <Routes>
        <Route path="/" element={<Home heroTitleRef={heroTitleRef} />} />
        <Route path="/work/glean" element={<CaseStudy slug="glean" />} />
        <Route path="/work/capiro" element={<CaseStudy slug="capiro" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
