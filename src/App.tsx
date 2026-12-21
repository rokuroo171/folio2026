import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { Header } from './components/Header';
import { Loader } from './components/Loader';
import { Footer } from './components/Footer';
import { CaseStudy } from './pages/CaseStudy';
import { Home } from './pages/Home';
import { Gallery } from './components/ArtStudio';
import { initSmoothScroll } from './lib/scroll';
import { paintBodyGrain } from './lib/marks';

const NotFound = lazy(() => import('./pages/NotFound').then((module) => ({ default: module.NotFound })));

export function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>;
}

const SITE_URL = 'https://rakka.works';
const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'rakka. - charcoal drawing that moves',
    description: 'rakka. is a charcoal drawing that moves. software and drawings on two sides of one sheet.',
  },
  '/work/glean': { title: 'glean | rakka.', description: 'a notes app where every note is a star.' },
  '/work/capiro': { title: 'capiro | rakka.', description: 'a capture app with a curated showcase workflow.' },
  '/work/raind': { title: 'raind | rakka.', description: 'a terminal weather screensaver written in go.' },
  '/work/this-site': { title: 'rakka. | site', description: 'a charcoal drawing that moves.' },
  '/gallery': { title: 'studio | rakka.', description: 'drawings and hand studies by rakka.' },
};

function updatePageMeta(pathname: string) {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  const meta = ROUTE_META[path];
  document.title = meta?.title ?? 'off the map. | rakka.';
  const description = meta?.description ?? 'a wrong turn is still a turn.';
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  const canonical = document.querySelector('link[rel="canonical"]');
  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (meta) {
    const url = path === '/' ? SITE_URL : SITE_URL + path;
    canonical?.setAttribute('href', url);
    ogUrl?.setAttribute('content', url);
  } else {
    canonical?.removeAttribute('href');
    ogUrl?.removeAttribute('content');
  }
}

function RoutePresentation() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef(pathname);

  useEffect(() => {
    updatePageMeta(pathname);
  }, [pathname]);

  useEffect(() => {
    const changed = previous.current !== pathname;
    previous.current = pathname;
    if (!changed && !hash) return;

    let observer: MutationObserver | undefined;
    let frame = 0;
    const present = () => {
      const target = hash ? document.getElementById(hash.slice(1)) : document.querySelector<HTMLElement>('main');
      if (!target || target.classList.contains('not-found__fallback')) return false;
      if (hash) target.scrollIntoView();
      else if (changed && navigationType !== 'POP') window.scrollTo(0, 0);
      if (changed && target instanceof HTMLElement) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
      return true;
    };
    frame = window.requestAnimationFrame(() => {
      if (present()) return;
      observer = new MutationObserver(() => {
        if (present()) observer?.disconnect();
      });
      observer.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true });
    });
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [pathname, hash, navigationType]);

  return null;
}

function AppRoutes() {
  const { pathname } = useLocation();
  const isLoaderRoute = pathname === '/';
  const [loaderDone, setLoaderDone] = useState(false);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!isLoaderRoute) setLoaderDone(true);
  }, [isLoaderRoute]);

  useEffect(() => {
    paintBodyGrain();
    return initSmoothScroll();
  }, []);

  return (
    <>
      <RoutePresentation />
      {!loaderDone && isLoaderRoute ? (
        <Loader onComplete={() => setLoaderDone(true)} />
      ) : null}
      <Header />
      <Routes>
        <Route path="/" element={<Home heroTitleRef={heroTitleRef} awaitHandoff={!loaderDone && isLoaderRoute} />} />
        <Route path="/work/glean" element={<CaseStudy slug="glean" />} />
        <Route path="/work/capiro" element={<CaseStudy slug="capiro" />} />
        <Route path="/work/raind" element={<CaseStudy slug="raind" />} />
        <Route path="/work/this-site" element={<CaseStudy slug="rakka" />} />
        <Route path="/work/rakka" element={<Navigate replace to="/work/this-site" />} />
        <Route path="/gallery" element={<Gallery />} />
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
    </>
  );
}
