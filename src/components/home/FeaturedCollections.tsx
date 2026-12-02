import { Link } from 'react-router-dom';
import { CATEGORY_LIST, getProductsByCategory } from '../../data/products';
import { MediaPlaceholder } from '../common/MediaPlaceholder';
import { container, textLink } from '../../styles/ui';

export function FeaturedCollections() {
  return (
    <section className="py-section-lg" aria-labelledby="featured-collections-heading">
      <div className={container}>
        <div className="mb-[clamp(1.75rem,3.5vw,2.75rem)] flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
          <h2 id="featured-collections-heading" className="text-h2">
            Collections
          </h2>
          <Link to="/collections" className={textLink}>
            Explore Collection
          </Link>
        </div>

        <div className="grid grid-cols-[1fr] gap-x-[clamp(1.25rem,2.5vw,2rem)] gap-y-[clamp(2rem,3.5vw,2.5rem)] sm:grid-cols-2 min-[62rem]:grid-cols-3">
          {CATEGORY_LIST.map((category) => {
            const count = getProductsByCategory(category.id).length;

            return (
              <article key={category.id} className="flex min-w-0 flex-col">
                <Link
                  to={`/collections?category=${category.id}`}
                  className="block no-underline"
                  aria-label={`View ${category.label} collection`}
                >
                  <MediaPlaceholder
                    imageSrc={category.coverSrc}
                    imageAlt={category.coverAlt}
                    imageFit={category.coverFit}
                    aspectRatio="4 / 5"
                    tone="soft"
                  />
                </Link>

                <div className="flex flex-1 flex-col gap-[0.45rem] pt-[1.1rem]">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-h3 text-forest">{category.label}</h3>
                    <span className="shrink-0 text-sm text-brown">{count} items</span>
                  </div>
                  <p className="text-sm leading-[1.6] text-ink">{category.summary}</p>
                  <Link
                    to={`/collections?category=${category.id}`}
                    className={`${textLink} mt-auto self-start pt-[0.15rem]`}
                  >
                    View {category.label}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
