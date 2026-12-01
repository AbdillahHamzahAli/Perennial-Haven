import { Link } from 'react-router-dom';
import { PRODUCTS } from '../../data/products';
import { button, container } from '../../styles/ui';

export function ThreeDHighlight() {
  const featured = PRODUCTS[0];

  return (
    <section className="border-y border-rule bg-sage py-section-md" aria-labelledby="threed-highlight-heading">
      <div className={`${container} flex flex-col gap-7 min-[56rem]:flex-row min-[56rem]:items-end min-[56rem]:justify-between`}>
        <div className="flex max-w-[40rem] flex-col gap-[0.9rem]">
          <h2 id="threed-highlight-heading" className="text-h2 text-forest">
            Interactive 3D Bouquet View
          </h2>
          <p className="text-body text-ink">
            Rotate, zoom, and inspect all {PRODUCTS.length} PerennialHaven bouquets, single
            stems, and gift arrangements in 360 degrees directly in your browser.
          </p>
          <p className="text-sm text-brown">
            All {PRODUCTS.length} catalogue arrangements are ready to explore in 3D.
          </p>
        </div>

        <div className="flex items-center">
          <Link to={`/3d/${featured.slug}`} className={button.primary}>
            Explore in 3D
          </Link>
        </div>
      </div>
    </section>
  );
}
