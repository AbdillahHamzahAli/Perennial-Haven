import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './NotFoundPage.css';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found | PerennialHaven';
  }, []);

  return (
    <section className="not-found">
      <div className="container container--narrow">
        <h1 className="page-header__title">Page not found</h1>
        <p className="not-found__text">
          The page you requested does not exist in the PerennialHaven catalogue.
        </p>
        <div className="not-found__actions">
          <Link to="/" className="btn btn--primary">
            Return Home
          </Link>
          <Link to="/collections" className="btn btn--outline">
            Explore Collection
          </Link>
        </div>
      </div>
    </section>
  );
}
