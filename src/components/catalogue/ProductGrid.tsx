import type { Product } from '../../data/products';
import { ProductCard } from './ProductCard';
import './ProductGrid.css';
import { button } from '../../styles/ui';

export interface ProductGridProps {
  products: Product[];
  onResetFilter?: () => void;
}

export function ProductGrid({ products, onResetFilter }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="product-grid__empty" role="status">
        <p className="product-grid__empty-title">No arrangements match this category.</p>
        <p className="product-grid__empty-text">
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
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
