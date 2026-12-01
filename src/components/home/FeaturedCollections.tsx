import { Link } from 'react-router-dom';
import { CATEGORY_LIST, getProductsByCategory } from '../../data/products';
import { MediaPlaceholder } from '../common/MediaPlaceholder';
import './FeaturedCollections.css';
import { container, textLink } from '../../styles/ui';

export function FeaturedCollections() {
  return (
    <section className="featured-collections" aria-labelledby="featured-collections-heading">
      <div className={container}>
        <div className="featured-collections__header">
          <h2 id="featured-collections-heading" className="featured-collections__title">
            Collections
          </h2>
          <Link to="/collections" className={textLink}>
            Explore Collection
          </Link>
        </div>

        <div className="featured-collections__grid">
          {CATEGORY_LIST.map((category) => {
            const count = getProductsByCategory(category.id).length;

            return (
              <article key={category.id} className="collection-plate">
                <Link
                  to={`/collections?category=${category.id}`}
                  className="collection-plate__media-link"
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

                <div className="collection-plate__body">
                  <div className="collection-plate__heading-row">
                    <h3 className="collection-plate__title">{category.label}</h3>
                    <span className="collection-plate__count">{count} items</span>
                  </div>
                  <p className="collection-plate__summary">{category.summary}</p>
                  <Link
                    to={`/collections?category=${category.id}`}
                    className={`${textLink} collection-plate__link`}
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
