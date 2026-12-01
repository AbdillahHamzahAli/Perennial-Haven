import { Link } from 'react-router-dom';
import { GALLERY_ITEMS } from '../../data/gallery';
import { MediaPlaceholder } from '../common/MediaPlaceholder';
import './GalleryPreview.css';
import { container, textLink } from '../../styles/ui';

const PREVIEW_IDS = [
  'gallery-bouquet',
  'gallery-korean-style',
  'gallery-bridal-bouquet',
  'gallery-flower-basket',
];

export function GalleryPreview() {
  const previewItems = GALLERY_ITEMS.filter((item) => PREVIEW_IDS.includes(item.id));

  return (
    <section className="gallery-preview" aria-labelledby="gallery-preview-heading">
      <div className={container}>
        <div className="gallery-preview__header">
          <h2 id="gallery-preview-heading" className="gallery-preview__title">
            Gallery
          </h2>
          <Link to="/gallery" className={textLink}>
            View Full Gallery
          </Link>
        </div>

        <div className="gallery-preview__grid">
          {previewItems.map((item) => (
            <figure key={item.id} className="gallery-preview__item">
              <MediaPlaceholder
                imageSrc={item.imageSrc}
                imageAlt={item.imageAlt ?? item.label}
                imageFit={item.imageFit ?? 'cover'}
                aspectRatio="4 / 5"
                tone="soft"
              />
              <figcaption className="gallery-preview__caption">{item.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
