import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { button, containerNarrow, pageHeader } from '../styles/ui';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found | PerennialHaven';
  }, []);

  return (
    <section className="pt-[calc(var(--spacing-nav)+clamp(3rem,6vw,5rem))] pb-section-lg">
      <div className={containerNarrow}>
        <h1 className={pageHeader.title}>Page not found</h1>
        <p className="mt-4 mb-7 text-brown">
          The page you requested does not exist in the PerennialHaven catalogue.
        </p>
        <div className="flex flex-wrap gap-3">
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
