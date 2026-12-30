import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const CASE_PATHS = ['/work/glean', '/work/capiro', '/work/raind', '/work/this-site', '/work/rakka'];

function routeIsDark(pathname: string) {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  if (path === '/gallery') return true;
  return path !== '/' && !CASE_PATHS.includes(path);
}

export function Header() {
  const { pathname, hash, key } = useLocation();
  const home = pathname === '/';
  const [overDark, setOverDark] = useState(() => routeIsDark(pathname));

  useEffect(() => {
    if (!home) {
      setOverDark(routeIsDark(pathname));
      return;
    }
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = 58;
      const darkSections = document.querySelectorAll<HTMLElement>(
        '.closing, .closing--studio, .footer.theme-dark',
      );
      let dark = false;
      darkSections.forEach((el) => {
        const box = el.getBoundingClientRect();
        if (box.top <= line && box.bottom > line) dark = true;
      });
      setOverDark(dark);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = new MutationObserver(schedule);
    observer.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
    };
  }, [home, pathname, key]);

  useEffect(() => {
    if (hash !== '#reach-me' && (!home || hash !== '#work')) return;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      target?.scrollIntoView();
      if (target?.hasAttribute('tabindex')) target.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [home, hash, key]);

  return (
    <header className={`site-header ${overDark ? 'theme-dark' : 'theme-paper'}`}>
      <Link
        to="/"
        className="site-header__brand"
        data-hero-wordmark
        aria-label="rakka. home"
        viewTransition={!home}
        onClick={(event) => {
          if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            window.scrollTo(0, 0);
          }
        }}
      >
        rakka<span className="site-header__dot">.</span>
      </Link>
      <nav className="site-header__nav" aria-label="primary">
        <Link
          className="site-header__link"
          to="/#work"
          aria-current={home && hash === '#work' ? 'location' : undefined}
          viewTransition={!home}
        >
          work
        </Link>
        <Link
          className="site-header__link"
          to="/gallery"
          aria-current={pathname === '/gallery' ? 'page' : undefined}
          viewTransition={pathname !== '/gallery'}
        >
          studio
        </Link>
        <Link className="site-header__link" to="#reach-me" aria-current={hash === '#reach-me' ? 'location' : undefined}>
          contact
        </Link>
      </nav>
    </header>
  );
}
