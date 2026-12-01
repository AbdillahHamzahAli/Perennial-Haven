import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_LIST } from '../data/products';
import { RevealSection } from '../components/common/RevealSection';
import './AboutPage.css';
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
        <section className="about-section" aria-label="About PerennialHaven details">
          <div className={`${container} about-grid`}>
            <div className="about-block">
              <h2 className="about-block__title">Purpose of This Catalogue</h2>
              <p className="about-block__text">
                This website presents the PerennialHaven product catalogue in digital form so
                visitors can browse arrangement categories, compare listed sizes and indicative
                Rupiah pricing, and examine selected bouquets in 3D when models are supplied.
              </p>
              <p className="about-block__text">
                PerennialHaven uses this platform for catalogue viewing only. Online ordering,
                shopping cart, and payment processing are not part of this website.
              </p>
            </div>

            <div className="about-block">
              <h2 className="about-block__title">Collections Included</h2>
              <dl className="about-collections">
                {CATEGORY_LIST.map((category) => (
                  <div key={category.id} className="about-collections__row">
                    <dt>{category.label}</dt>
                    <dd>{category.summary}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="about-block">
              <h2 className="about-block__title">Additional Brand Information</h2>
              <p className="about-block__text">
                Official store profile details, brand background, and contact channels will appear
                here once supplied by PerennialHaven.
              </p>
              <div className="about-actions">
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
