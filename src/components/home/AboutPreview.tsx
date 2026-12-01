import { Link } from 'react-router-dom';
import { container, textLink } from '../../styles/ui';

export function AboutPreview() {
  return (
    <section className="py-section-md" aria-labelledby="about-preview-heading">
      <div className={`${container} flex flex-col items-start gap-[0.9rem]`}>
        <h2 id="about-preview-heading" className="text-h2">
          About PerennialHaven
        </h2>
        <p className="max-w-[56ch] text-ink">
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
