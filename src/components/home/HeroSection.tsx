import { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { HERO_MEDIA } from '../../data/products';
import './HeroSection.css';
import { button, container } from '../../styles/ui';

const HeroFlowerCanvas = lazy(() =>
  import('./HeroFlowerCanvas').then((module) => ({ default: module.HeroFlowerCanvas })),
);

export function HeroSection() {
  return (
    <section className="hero" aria-label="PerennialHaven showcase">
      <Suspense fallback={null}>
        <HeroFlowerCanvas modelSrc={HERO_MEDIA.modelSrc} />
      </Suspense>

      <div className="hero__readability-veil" aria-hidden="true" />

      <div className={`${container} hero__content`}>
        <div className="hero__copy">
          <h1 className="hero__title">PerennialHaven</h1>
          <p className="hero__tagline">A little beauty in every bloom.</p>
          <div className="hero__action">
            <Link to="/collections" className={button.primary}>
              Explore Collection
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
