import { Link } from 'react-router-dom';

export function Header() {
  return (
    <header className="site-header">
      <Link to="/" className="site-header__brand" aria-label="rakka. home">
        rakka.
      </Link>
      <nav className="site-header__nav" aria-label="primary">
        <a className="site-header__link" href="/#work">
          work
        </a>
        <Link className="site-header__link" to="/cv/">
          cv
        </Link>
        <a className="site-header__link" href="/#contact">
          contact
        </a>
      </nav>
    </header>
  );
}
