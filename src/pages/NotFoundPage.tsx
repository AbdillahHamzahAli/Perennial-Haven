import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './NotFoundPage.css';
import { button, containerNarrow, pageHeader } from '../styles/ui';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found | PerennialHaven';
  }, []);

  return (
    <section className="not-found">
      <div className={containerNarrow}>
        <h1 className={pageHeader.title}>Page not found</h1>
        <p className="not-found__text">
          The page you requested does not exist in the PerennialHaven catalogue.
        </p>
        <div className="not-found__actions">
          <Link to="/" className={button.primary}>
            Return Home
          </Link>
          <Link to="/collections" className={button.outline}>
            Explore Collection
          </Link>
        </div>
      </div>
    </section>
  );
}
