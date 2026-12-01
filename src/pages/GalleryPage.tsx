import { useEffect } from 'react';
import { GALLERY_ITEMS } from '../data/gallery';
import { MediaPlaceholder } from '../components/common/MediaPlaceholder';
import { RevealSection } from '../components/common/RevealSection';
import './GalleryPage.css';
import { container, pageHeader } from '../styles/ui';

export function GalleryPage() {
  useEffect(() => {
    document.title = 'Gallery | PerennialHaven';
  }, []);

  return (
    <>
      <section className={pageHeader.root}>
        <div className={container}>
          <h1 className={pageHeader.title}>Gallery</h1>
          <p className={pageHeader.lead}>
            Selected floral styles and arrangements from the PerennialHaven catalogue.
          </p>
        </div>
      </section>

      <RevealSection>
        <section className="gallery-section" aria-label="PerennialHaven arrangement gallery">
          <div className={container}>
            <div className="gallery-grid">
              {GALLERY_ITEMS.map((item) => (
                <figure key={item.id} className="gallery-card">
                  <MediaPlaceholder
                    imageSrc={item.imageSrc}
                    imageAlt={item.imageAlt ?? item.label}
                    imageFit={item.imageFit ?? 'cover'}
                    aspectRatio="4 / 5"
                    tone="soft"
                  />
                  <figcaption className="gallery-card__caption">{item.label}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      </RevealSection>
    </>
  );
}
