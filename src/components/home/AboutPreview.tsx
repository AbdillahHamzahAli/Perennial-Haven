import { Link } from 'react-router-dom';
import './AboutPreview.css';
import { container, textLink } from '../../styles/ui';

export function AboutPreview() {
  return (
    <section className="about-preview" aria-labelledby="about-preview-heading">
      <div className={`${container} about-preview__inner`}>
        <h2 id="about-preview-heading" className="about-preview__title">
          About PerennialHaven
        </h2>
        <p className="about-preview__text">
          PerennialHaven is a flower studio catalogue showcasing bouquets, single stem
          arrangements, and made to order gifts. This website is provided for browsing the
          catalogue and inspecting available 3D bouquet models.
        </p>
        <Link to="/about" className={textLink}>
          Read About
        </Link>
      </div>
    </section>
  );
}
