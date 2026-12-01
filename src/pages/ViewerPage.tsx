import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CATEGORY_LABELS,
  PRODUCTS,
  getProductBySlug,
} from '../data/products';
import { ModelViewer } from '../components/viewer/ModelViewer';
import './ViewerPage.css';
import { button, container, pageHeader, textLink } from '../styles/ui';

export function ViewerPage() {
  const { slug } = useParams<{ slug?: string }>();

  const selectedProduct = slug ? getProductBySlug(slug) : PRODUCTS[0];
  const isInvalidSlug = Boolean(slug) && !selectedProduct;

  useEffect(() => {
    document.title = selectedProduct
      ? `3D View: ${selectedProduct.name} | PerennialHaven`
      : '3D Experience | PerennialHaven';
  }, [selectedProduct]);

  return (
    <>
      <section className={pageHeader.root}>
        <div className={container}>
          <h1 className={pageHeader.title}>
            {selectedProduct ? `3D View: ${selectedProduct.name}` : '3D Experience'}
          </h1>
          <p className={pageHeader.lead}>
            Drag to rotate 360 degrees, scroll or pinch to zoom, and pan to inspect every
            PerennialHaven arrangement in 3D.
          </p>
        </div>
      </section>

      <section className="viewer-page" aria-label="Interactive 3D bouquet viewer">
        <div className={container}>
          {isInvalidSlug ? (
            <div className="viewer-page__missing" role="status">
              <h2 className="viewer-page__missing-title">Arrangement not found</h2>
              <p className="viewer-page__missing-text">
                No catalogue item matches this 3D viewer address. Choose an arrangement from the
                catalogue below.
              </p>
              <Link to="/collections" className={button.primary}>
                Back to Collections
              </Link>
            </div>
          ) : (
            <div className="viewer-page__layout">
              <div className="viewer-page__stage-col">
                <ModelViewer
                  modelSrc={selectedProduct?.modelSrc}
                  proceduralSlug={selectedProduct?.slug}
                  productName={selectedProduct?.name}
                />
              </div>

              <aside className="viewer-page__info-col" aria-label="Arrangement information">
                {selectedProduct ? (
                  <div className="viewer-summary">
                    <p className="viewer-summary__category">
                      {CATEGORY_LABELS[selectedProduct.category]}
                    </p>
                    <h2 className="viewer-summary__title">{selectedProduct.name}</h2>
                    <p className="viewer-summary__price">{selectedProduct.priceLabel}</p>
                    <p className="viewer-summary__description">{selectedProduct.description}</p>

                    {selectedProduct.size ? (
                      <p className="viewer-summary__size">Size: {selectedProduct.size}</p>
                    ) : null}

                    <div className="viewer-summary__links">
                      <Link
                        to={`/collections/${selectedProduct.slug}`}
                        className={textLink}
                      >
                        View Details
                      </Link>
                      <Link to="/collections" className={textLink}>
                        Explore Collection
                      </Link>
                    </div>
                  </div>
                ) : null}

                <div className="viewer-switcher">
                  <h3 className="viewer-help__title">Browse All 3D Arrangements</h3>
                  <div className="viewer-switcher__grid" role="navigation" aria-label="Switch 3D arrangement">
                    {PRODUCTS.map((item) => {
                      const isCurrent = selectedProduct?.id === item.id;
                      return (
                        <Link
                          key={item.id}
                          to={`/3d/${item.slug}`}
                          aria-current={isCurrent ? 'page' : undefined}
                          className={`viewer-switcher__chip ${
                            isCurrent ? 'viewer-switcher__chip--active' : ''
                          }`}
                        >
                          {item.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="viewer-help">
                  <h3 className="viewer-help__title">Viewer Interactions</h3>
                  <ul className="viewer-help__list">
                    <li>Drag with mouse or one finger to rotate</li>
                    <li>Scroll wheel or pinch to zoom</li>
                    <li>Right-drag or two-finger drag to pan</li>
                    <li>Use Reset View to restore the default framing</li>
                  </ul>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
