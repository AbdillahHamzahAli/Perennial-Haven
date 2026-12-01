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
      <section className="pt-[calc(var(--spacing-nav)+clamp(3rem,6vw,5rem))] pb-section-lg">
        <div className={containerNarrow}>
          <h1 className={pageHeader.title}>Arrangement not found</h1>
          <p className="mt-4 mb-7 text-brown">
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
      <section className="pt-[calc(var(--spacing-nav)+clamp(1.75rem,3.5vw,2.75rem))] pb-section-lg">
        <div className={container}>
          <nav
            className="mb-[clamp(1.25rem,2.5vw,2rem)] flex items-center gap-[0.65rem]"
            aria-label="Breadcrumb"
          >
            <Link to="/collections" className={textLink}>
              Collections
            </Link>
            <span className="text-brown" aria-hidden="true">
              /
            </span>
            <Link
              to={`/collections?category=${product.category}`}
              className={textLink}
            >
              {CATEGORY_LABELS[product.category]}
            </Link>
          </nav>

          <div className="grid grid-cols-[1fr] [align-items:start] gap-[clamp(2rem,4vw,4rem)] min-[56rem]:grid-cols-2">
            <div className="w-full max-w-[34rem]">
              <MediaPlaceholder
                imageSrc={product.imageSrc}
                imageAlt={product.imageAlt ?? product.name}
                imageFit={product.imageFit ?? 'cover'}
                aspectRatio="4 / 5"
                tone="soft"
                priority
              />
            </div>

            <div className="flex min-w-0 flex-col gap-4">
              <p className="text-sm font-medium text-brown">{CATEGORY_LABELS[product.category]}</p>
              <h1 className="text-h1 text-forest">{product.name}</h1>
              <p className="text-[length:clamp(1.125rem,1.8vw,1.375rem)] font-medium text-forest tabular-nums">
                {product.priceLabel}
              </p>
              <p className="text-body leading-[1.65] text-ink">{product.description}</p>

              <dl className="mt-2 border-t border-rule">
                <div className="flex justify-between gap-4 border-b border-rule py-[0.8rem] text-sm">
                  <dt className="text-brown">Collection</dt>
                  <dd className="text-right font-medium text-ink">
                    {CATEGORY_LABELS[product.category]}
                  </dd>
                </div>
                {product.size ? (
                  <div className="flex justify-between gap-4 border-b border-rule py-[0.8rem] text-sm">
                    <dt className="text-brown">Size</dt>
                    <dd className="text-right font-medium text-ink">{product.size}</dd>
                  </div>
                ) : null}
              </dl>

              <div className="mt-3 flex flex-col items-start gap-4 rounded-md border border-rule bg-sage-soft p-5">
                <p className="text-sm text-ink">
                  Inspect {product.name} from every angle in our interactive 360-degree 3D
                  viewer.
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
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
          <section className="border-t border-rule py-section-md" aria-labelledby="related-heading">
            <div className={container}>
              <h2 id="related-heading" className="mb-[clamp(1.5rem,3vw,2.25rem)] text-h2">
                More in {CATEGORY_LABELS[product.category]}
              </h2>
              <div className="grid grid-cols-[1fr] gap-x-[clamp(1.25rem,2.5vw,2rem)] gap-y-[clamp(1.75rem,3vw,2.25rem)] sm:grid-cols-2 min-[62rem]:grid-cols-3">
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
