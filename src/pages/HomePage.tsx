import { useEffect } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { IntroductionSection } from '../components/home/IntroductionSection';
import { FeaturedCollections } from '../components/home/FeaturedCollections';
import { ThreeDHighlight } from '../components/home/ThreeDHighlight';
import { GalleryPreview } from '../components/home/GalleryPreview';
import { AboutPreview } from '../components/home/AboutPreview';
import { RevealSection } from '../components/common/RevealSection';

export function HomePage() {
  useEffect(() => {
    document.title = 'PerennialHaven';
  }, []);

  return (
    <>
      <HeroSection />
      <RevealSection>
        <IntroductionSection />
      </RevealSection>
      <RevealSection>
        <FeaturedCollections />
      </RevealSection>
      <RevealSection>
        <ThreeDHighlight />
      </RevealSection>
      <RevealSection>
        <GalleryPreview />
      </RevealSection>
      <RevealSection>
        <AboutPreview />
      </RevealSection>
    </>
  );
}
