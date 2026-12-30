import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { Header } from './components/Header';
import { Loader } from './components/Loader';
import { Footer } from './components/Footer';
import { Cursor } from './components/Cursor';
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
    title: 'rakka. - self-taught developer who draws',
    description: 'self-taught developer who draws. software projects and charcoal drawings.',
  },
  '/work/glean': { title: 'glean | rakka.', description: 'a notes app where every note is a star.' },
  '/work/capiro': { title: 'capiro | rakka.', description: 'a capture app with a curated showcase workflow.' },
  '/work/raind': { title: 'raind | rakka.', description: 'a terminal weather screensaver written in go.' },
  '/work/this-site': { title: 'rakka. | site', description: 'editorial portfolio front, charcoal drawing studio back.' },
  '/gallery': { title: 'studio | rakka.', description: 'charcoal drawing studio by rakka.' },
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

  useLayoutEffect(() => {
    const changed = previous.current !== pathname;
    previous.current = pathname;
    if (!changed && !hash) return;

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
    // Run before first paint so a fresh hash link lands on its section as early
    // as possible instead of waiting a frame after the route commits.
    if (present()) return;
    const observer = new MutationObserver(() => {
      if (present()) observer.disconnect();
    });
    observer.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname, hash, navigationType]);

  return null;
}

const CASE_PATHS = new Set(['/work/glean', '/work/capiro', '/work/raind', '/work/this-site', '/work/rakka']);
const SHEET_ROUTES = new Set(['/', '/gallery', ...CASE_PATHS]);

// Declarative router Links ignore viewTransition, so same-origin sheet route
// clicks start the view transition here before React Router handles them.
function useSheetTurn() {
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (typeof document.startViewTransition !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let turning = false;
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.('a[href]');
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const path = url.pathname.replace(/\/$/, '') || '/';
      if (!SHEET_ROUTES.has(path)) return;
      if (path === pathname && url.search === search && url.hash === hash) return;
      if (path === pathname && url.search === search) return;
      event.preventDefault();
      event.stopPropagation();
      const to = `${url.pathname}${url.search}${url.hash}`;
      if (turning) {
        navigate(to);
        return;
      }
      turning = true;
      const turn = document.startViewTransition(() => {
        flushSync(() => navigate(to));
      });
      turn.finished.finally(() => {
        turning = false;
      });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [navigate, pathname, search, hash]);
}

function AppRoutes() {
  const { pathname } = useLocation();
  useSheetTurn();
  const isLoaderRoute = pathname === '/';
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  const footerDark = !CASE_PATHS.has(cleanPath);
  // Fresh hash links land on their target straight away; reloads have their
  // hash stripped before mount, so they still replay the loader from the hero.
  const [loaderDone, setLoaderDone] = useState(() => Boolean(window.location.hash));

  useEffect(() => {
    if (!isLoaderRoute) {
      document.documentElement.removeAttribute('data-boot');
      setLoaderDone(true);
    }
  }, [isLoaderRoute]);

  useEffect(() => {
    paintBodyGrain();
    // Refreshes and deep links without a hash start at the top of the page.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (!window.location.hash) window.scrollTo(0, 0);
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
        <Route path="/" element={<Home />} />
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
      <Footer dark={footerDark} />
      <Cursor />
    </>
  );
}
