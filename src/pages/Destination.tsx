import { Link } from 'react-router-dom';

interface DestinationProps {
  title: string;
}

export function Destination({ title }: DestinationProps) {
  return (
    <main className="page destination">
      <h1 className="destination__title">{title}</h1>
      <p className="destination__note">a wrong turn brought you here.</p>
      <Link to="/" className="destination__home">
        home
      </Link>
    </main>
  );
}
