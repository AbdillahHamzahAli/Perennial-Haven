import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_LIST } from '../data/products';
import { RevealSection } from '../components/common/RevealSection';
import { button, container, pageHeader } from '../styles/ui';

export function AboutPage() {
  useEffect(() => {
    document.title = 'About | PerennialHaven';
  }, []);

  return (
    <>
      <section className={pageHeader.root}>
        <div className={container}>
          <h1 className={pageHeader.title}>About PerennialHaven</h1>
          <p className={pageHeader.lead}>
            Digital flower catalogue for browsing PerennialHaven collections and viewing
            available 3D bouquet models.
          </p>
        </div>
      </section>

      <RevealSection>
        <section className="py-section-md" aria-label="About PerennialHaven details">
          <div className="mx-0 flex w-full max-w-narrow flex-col gap-[clamp(2.5rem,5vw,4rem)] px-gutter">
            <div className="flex flex-col gap-[0.9rem]">
              <h2 className="text-h2 text-forest">Purpose of This Catalogue</h2>
              <p className="leading-[1.7] text-ink">
                This website presents the PerennialHaven product catalogue in digital form so
                visitors can browse arrangement categories, compare listed sizes and indicative
                Rupiah pricing, and examine selected bouquets in 3D when models are supplied.
              </p>
              <p className="leading-[1.7] text-ink">
                PerennialHaven uses this platform for catalogue viewing only. Online ordering,
                shopping cart, and payment processing are not part of this website.
              </p>
            </div>

            <div className="flex flex-col gap-[0.9rem]">
              <h2 className="text-h2 text-forest">Collections Included</h2>
              <dl className="mt-1 border-t border-rule">
                {CATEGORY_LIST.map((category) => (
                  <div
                    key={category.id}
                    className="grid grid-cols-[1fr] gap-x-6 gap-y-[0.35rem] border-b border-rule py-4 sm:grid-cols-[10rem_1fr] sm:items-baseline"
                  >
                    <dt className="font-display text-h3 text-forest">{category.label}</dt>
                    <dd className="text-sm leading-[1.6] text-ink">{category.summary}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-col gap-[0.9rem]">
              <h2 className="text-h2 text-forest">Additional Brand Information</h2>
              <p className="leading-[1.7] text-ink">
                Official store profile details, brand background, and contact channels will appear
                here once supplied by PerennialHaven.
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                <Link to="/collections" className={button.primary}>
                  Explore Collection
                </Link>
                <Link to="/3d" className={button.outline}>
                  Explore in 3D
                </Link>
              </div>
            </div>
          </div>
        </section>
      </RevealSection>
    </>
  );
}
