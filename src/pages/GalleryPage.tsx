import { useEffect } from 'react';
import { GALLERY_ITEMS } from '../data/gallery';
import { MediaPlaceholder } from '../components/common/MediaPlaceholder';
import { RevealSection } from '../components/common/RevealSection';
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
        <section className="py-section-md" aria-label="PerennialHaven arrangement gallery">
          <div className={container}>
            <div className="grid grid-cols-[1fr] gap-x-[clamp(1.25rem,2.5vw,1.75rem)] gap-y-[clamp(1.75rem,3vw,2.5rem)] min-[32rem]:grid-cols-2 min-[60rem]:grid-cols-3">
              {GALLERY_ITEMS.map((item) => (
                <figure key={item.id} className="min-w-0">
                  <MediaPlaceholder
                    imageSrc={item.imageSrc}
                    imageAlt={item.imageAlt ?? item.label}
                    imageFit={item.imageFit ?? 'cover'}
                    aspectRatio="4 / 5"
                    tone="soft"
                  />
                  <figcaption className="mt-3 text-sm text-brown">{item.label}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      </RevealSection>
    </>
  );
}
