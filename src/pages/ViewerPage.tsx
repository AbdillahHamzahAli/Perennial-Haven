import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATEGORY_LABELS, getProductsWithModels } from '../data/products';
import { ModelViewer } from '../components/viewer/ModelViewer';
import { button, container, pageHeader, textLink } from '../styles/ui';

const helpTitle = 'font-body text-sm font-medium text-forest';

export function ViewerPage() {
  const { slug } = useParams<{ slug?: string }>();

  const modeled = getProductsWithModels();
  const selectedProduct = slug ? modeled.find((item) => item.slug === slug) : modeled[0];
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

      <section className="py-section-md" aria-label="Interactive 3D bouquet viewer">
        <div className={container}>
          {isInvalidSlug ? (
            <div
              className="flex flex-col items-start gap-[0.9rem] rounded-md border border-rule bg-white p-8"
              role="status"
            >
              <h2 className="text-h2">Arrangement not found</h2>
              <p className="text-sm text-brown">
                No catalogue item matches this 3D viewer address. Choose an arrangement from the
                catalogue below.
              </p>
              <Link to="/collections" className={button.primary}>
                Back to Collections
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-[1fr] items-start gap-[clamp(1.75rem,3.5vw,3rem)] min-[62rem]:grid-cols-[minmax(0,1.55fr)_minmax(18rem,1fr)]">
              <div className="min-w-0">
                <ModelViewer
                  modelSrc={selectedProduct?.modelSrc}
                  proceduralSlug={selectedProduct?.slug}
                  productName={selectedProduct?.name}
                />
              </div>

              <aside className="flex min-w-0 flex-col gap-7" aria-label="Arrangement information">
                {selectedProduct ? (
                  <div className="flex flex-col gap-[0.65rem] border-b border-rule pb-6">
                    <p className="text-sm font-medium text-brown">
                      {CATEGORY_LABELS[selectedProduct.category]}
                    </p>
                    <h2 className="text-h2 text-forest">{selectedProduct.name}</h2>
                    <p className="text-[1.125rem] font-medium text-forest tabular-nums">
                      {selectedProduct.priceLabel}
                    </p>
                    <p className="text-sm leading-[1.6] text-ink">{selectedProduct.description}</p>

                    {selectedProduct.size ? (
                      <p className="text-sm text-brown">Size: {selectedProduct.size}</p>
                    ) : null}

                    <div className="mt-[0.35rem] flex flex-wrap gap-x-5 gap-y-2">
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

                <div>
                  <h3 className={helpTitle}>Browse All 3D Arrangements</h3>
                  <div
                    className="mt-[0.65rem] flex flex-wrap gap-2"
                    role="navigation"
                    aria-label="Switch 3D arrangement"
                  >
                    {modeled.map((item) => {
                      const isCurrent = selectedProduct?.id === item.id;
                      return (
                        <Link
                          key={item.id}
                          to={`/3d/${item.slug}`}
                          aria-current={isCurrent ? 'page' : undefined}
                          className={`inline-flex min-h-11 items-center rounded-sm border px-[0.85rem] py-[0.4rem] text-sm no-underline transition-[background-color,border-color,color] ${
                            isCurrent
                              ? 'border-forest bg-forest font-medium text-ivory hover:bg-forest-hover'
                              : 'border-control-border text-ink hover:border-forest hover:bg-sage hover:text-forest'
                          }`}
                        >
                          {item.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-[0.65rem]">
                  <h3 className={helpTitle}>Viewer Interactions</h3>
                  <ul className="flex list-disc flex-col gap-[0.4rem] pl-[1.15rem] text-sm text-ink">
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
