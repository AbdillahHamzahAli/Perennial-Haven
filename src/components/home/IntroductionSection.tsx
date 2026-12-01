import { container } from '../../styles/ui';

export function IntroductionSection() {
  return (
    <section className="border-b border-rule py-section-lg" aria-labelledby="intro-heading">
      <div className={`${container} grid grid-cols-[1fr] gap-x-12 gap-y-5 min-[52rem]:grid-cols-[minmax(10rem,15rem)_1fr] min-[52rem]:[align-items:start]`}>
        <div>
          <h2 id="intro-heading" className="font-body text-sm leading-[1.6] font-medium text-brown min-[52rem]:pt-[0.45rem]">
            The Catalogue
          </h2>
        </div>

        <div className="flex flex-col gap-5">
          <p className="max-w-[34ch] font-display text-[length:clamp(1.5rem,2.7vw,2.2rem)] leading-[1.3] font-normal text-forest">
            PerennialHaven presents its floral collections in a calm digital catalogue covering
            fresh bouquets, wrapped single stems, and made to order floral gifts.
          </p>
          <p className="max-w-[58ch] text-body text-ink">
            Browse sizes and indicative Rupiah pricing across every collection, and inspect
            selected bouquets in interactive 3D as models become available.
          </p>
        </div>
      </div>
    </section>
  );
}
