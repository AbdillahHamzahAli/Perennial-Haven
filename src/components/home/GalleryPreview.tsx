import { Link } from 'react-router-dom';
import { GALLERY_ITEMS } from '../../data/gallery';
import { MediaPlaceholder } from '../common/MediaPlaceholder';
import { container, textLink } from '../../styles/ui';

const PREVIEW_IDS = [
  'gallery-hampers-flower-basket',
  'gallery-korean-style',
  'gallery-bridal-bouquet',
  'gallery-flower-basket',
];

export function GalleryPreview() {
  const previewItems = GALLERY_ITEMS.filter((item) => PREVIEW_IDS.includes(item.id));

  return (
    <section className="border-b border-rule py-section-lg" aria-labelledby="gallery-preview-heading">
      <div className={container}>
        <div className="mb-[clamp(1.75rem,3.5vw,2.5rem)] flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
          <h2 id="gallery-preview-heading" className="text-h2">
            Gallery
          </h2>
          <Link to="/gallery" className={textLink}>
            View Full Gallery
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-[clamp(1.25rem,2.5vw,1.75rem)] min-[60rem]:grid-cols-4">
          {previewItems.map((item) => (
            <figure key={item.id} className="m-0 min-w-0">
              <MediaPlaceholder
                imageSrc={item.imageSrc}
                imageAlt={item.imageAlt ?? item.label}
                imageFit={item.imageFit ?? 'cover'}
                aspectRatio="4 / 5"
                tone="soft"
              />
              <figcaption className="mt-[0.7rem] text-sm text-brown">{item.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
