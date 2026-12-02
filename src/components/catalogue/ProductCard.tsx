import { Link } from 'react-router-dom';
import { CATEGORY_LABELS, type Product } from '../../data/products';
import { MediaPlaceholder } from '../common/MediaPlaceholder';

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="flex min-w-0 flex-col">
      <Link
        to={`/collections/${product.slug}`}
        className="block no-underline"
        aria-label={`View details for ${product.name}`}
      >
        <MediaPlaceholder
          imageSrc={product.images[0].src}
          imageAlt={product.images[0].alt}
          imageFit={product.images[0].fit}
          aspectRatio="4 / 5"
          tone="soft"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-[0.45rem] pt-4">
        <div className="flex items-baseline justify-between gap-3 text-sm text-brown">
          <span>{CATEGORY_LABELS[product.category]}</span>
          {product.size ? <span>{product.size}</span> : null}
        </div>

        <h3 className="text-h3 leading-[1.2]">
          <Link to={`/collections/${product.slug}`} className="text-forest no-underline decoration-auto hover:underline">
            {product.name}
          </Link>
        </h3>

        <p className="text-sm leading-[1.55] text-ink">{product.description}</p>

        <p className="mt-auto border-t border-rule pt-[0.85rem] text-body font-medium text-forest tabular-nums">
          {product.priceLabel}
        </p>
      </div>
    </article>
  );
}
