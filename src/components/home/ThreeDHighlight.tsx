import { Link } from 'react-router-dom';
import { PRODUCTS } from '../../data/products';
import './ThreeDHighlight.css';
import { button, container } from '../../styles/ui';

export function ThreeDHighlight() {
  const featured = PRODUCTS[0];

  return (
    <section className="threed-band" aria-labelledby="threed-highlight-heading">
      <div className={`${container} threed-band__inner`}>
        <div className="threed-band__copy">
          <h2 id="threed-highlight-heading" className="threed-band__title">
            Interactive 3D Bouquet View
          </h2>
          <p className="threed-band__text">
            Rotate, zoom, and inspect all {PRODUCTS.length} PerennialHaven bouquets, single
            stems, and gift arrangements in 360 degrees directly in your browser.
          </p>
          <p className="threed-band__status">
            All {PRODUCTS.length} catalogue arrangements are ready to explore in 3D.
          </p>
        </div>

        <div className="threed-band__action">
          <Link to={`/3d/${featured.slug}`} className={button.primary}>
            Explore in 3D
          </Link>
        </div>
      </div>
    </section>
  );
}
