import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CATEGORY_LABELS,
  getProductBySlug,
  getProductsByCategory,
} from '../data/products';
import { MediaPlaceholder } from '../components/common/MediaPlaceholder';
import { RevealSection } from '../components/common/RevealSection';
import { ProductCard } from '../components/catalogue/ProductCard';
import './ProductDetailPage.css';
import { button, container, containerNarrow, pageHeader, textLink } from '../styles/ui';

export function ProductDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const product = getProductBySlug(slug);

  useEffect(() => {
    document.title = product
      ? `${product.name} | PerennialHaven`
      : 'Arrangement Not Found | PerennialHaven';
  }, [product]);

  if (!product) {
    return (
      <section className="detail-not-found">
        <div className={containerNarrow}>
          <h1 className={pageHeader.title}>Arrangement not found</h1>
          <p className="detail-not-found__text">
            The requested arrangement does not exist in the PerennialHaven catalogue.
          </p>
          <Link to="/collections" className={button.primary}>
            Back to Collections
          </Link>
        </div>
      </section>
    );
  }

  const relatedProducts = getProductsByCategory(product.category).filter(
    (item) => item.id !== product.id,
  );

  return (
    <>
      <section className="detail-section">
        <div className={container}>
          <nav className="detail-breadcrumb" aria-label="Breadcrumb">
            <Link to="/collections" className={textLink}>
              Collections
            </Link>
            <span className="detail-breadcrumb__sep" aria-hidden="true">
              /
            </span>
            <Link
              to={`/collections?category=${product.category}`}
              className={textLink}
            >
              {CATEGORY_LABELS[product.category]}
            </Link>
          </nav>

          <div className="detail-grid">
            <div className="detail-media">
              <MediaPlaceholder
                imageSrc={product.imageSrc}
                imageAlt={product.imageAlt ?? product.name}
                imageFit={product.imageFit ?? 'cover'}
                aspectRatio="4 / 5"
                tone="soft"
                priority
              />
            </div>

            <div className="detail-info">
              <p className="detail-info__category">{CATEGORY_LABELS[product.category]}</p>
              <h1 className="detail-info__title">{product.name}</h1>
              <p className="detail-info__price">{product.priceLabel}</p>
              <p className="detail-info__description">{product.description}</p>

              <dl className="detail-specs">
                <div className="detail-specs__row">
                  <dt>Collection</dt>
                  <dd>{CATEGORY_LABELS[product.category]}</dd>
                </div>
                {product.size ? (
                  <div className="detail-specs__row">
                    <dt>Size</dt>
                    <dd>{product.size}</dd>
                  </div>
                ) : null}
              </dl>

              <div className="detail-viewer-box">
                <p className="detail-viewer-box__text">
                  Inspect {product.name} from every angle in our interactive 360-degree 3D
                  viewer.
                </p>
                <div className="detail-actions">
                  <Link to={`/3d/${product.slug}`} className={button.primary}>
                    Explore in 3D
                  </Link>
                  <Link to="/collections" className={button.outline}>
                    Back to Collections
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 ? (
        <RevealSection>
          <section className="detail-related" aria-labelledby="related-heading">
            <div className={container}>
              <h2 id="related-heading" className="detail-related__title">
                More in {CATEGORY_LABELS[product.category]}
              </h2>
              <div className="detail-related__grid">
                {relatedProducts.slice(0, 3).map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </div>
          </section>
        </RevealSection>
      ) : null}
    </>
  );
}
