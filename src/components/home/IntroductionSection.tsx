import './IntroductionSection.css';
import { container } from '../../styles/ui';

export function IntroductionSection() {
  return (
    <section className="intro-section" aria-labelledby="intro-heading">
      <div className={`${container} intro-section__grid`}>
        <div className="intro-section__aside">
          <h2 id="intro-heading" className="intro-section__label">
            The Catalogue
          </h2>
        </div>

        <div className="intro-section__body">
          <p className="intro-section__statement">
            PerennialHaven presents its floral collections in a calm digital catalogue covering
            fresh bouquets, wrapped single stems, and made to order floral gifts.
          </p>
          <p className="intro-section__note">
            Browse sizes and indicative Rupiah pricing across every collection, and inspect
            selected bouquets in interactive 3D as models become available.
          </p>
        </div>
      </div>
    </section>
  );
}
