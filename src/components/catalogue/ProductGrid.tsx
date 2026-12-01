import type { Product } from '../../data/products';
import { ProductCard } from './ProductCard';
import { button } from '../../styles/ui';

export interface ProductGridProps {
  products: Product[];
  onResetFilter?: () => void;
}

export function ProductGrid({ products, onResetFilter }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-md border border-rule bg-white px-6 py-10" role="status">
        <p className="font-display text-h3 text-forest">No arrangements match this category.</p>
        <p className="text-sm text-brown">
          Select another category or view the full PerennialHaven collection.
        </p>
        {onResetFilter ? (
          <button type="button" className={button.outline} onClick={onResetFilter}>
            Show all collections
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[1fr] gap-x-[clamp(1.25rem,2.5vw,2rem)] gap-y-[clamp(2rem,3.5vw,2.75rem)] min-[36rem]:grid-cols-2 min-[62rem]:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
