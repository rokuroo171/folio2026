import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

export function Header() {
  const { pathname, hash, key } = useLocation();
  const home = pathname === '/';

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
    <header className="site-header">
      <Link
        to="/"
        className="site-header__brand"
        aria-label="rakka. home"
        onClick={(event) => {
          if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            window.scrollTo(0, 0);
          }
        }}
      >
        rakka.
      </Link>
      <nav className="site-header__nav" aria-label="primary">
        <Link className="site-header__link" to="/#work" aria-current={home && hash === '#work' ? 'location' : undefined}>
          work
        </Link>
        <Link className="site-header__link" to="#reach-me" aria-current={hash === '#reach-me' ? 'location' : undefined}>
          contact
        </Link>
      </nav>
    </header>
  );
}
