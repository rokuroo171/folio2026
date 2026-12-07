import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <main className="page not-found">
      <span className="mono">404</span>
      <h1 className="not-found__title">nothing here.</h1>
      <p className="not-found__copy">
        wrong turn, or the page moved before dec 31.
      </p>
      <Link to="/" className="mono not-found__back" data-cursor-label="home">
        back to index
      </Link>
    </main>
  );
}

