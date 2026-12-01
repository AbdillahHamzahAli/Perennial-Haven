import { Link } from 'react-router-dom';
import { CATEGORY_LABELS, type Product } from '../../data/products';
import { MediaPlaceholder } from '../common/MediaPlaceholder';
import './ProductCard.css';
import { textLink } from '../../styles/ui';

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <Link
        to={`/collections/${product.slug}`}
        className="product-card__media-link"
        aria-label={`View details for ${product.name}`}
      >
        <MediaPlaceholder
          imageSrc={product.imageSrc}
          imageAlt={product.imageAlt ?? product.name}
          imageFit={product.imageFit ?? 'cover'}
          aspectRatio="4 / 5"
          tone="soft"
        />
      </Link>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="product-card__category">{CATEGORY_LABELS[product.category]}</span>
          {product.size ? <span className="product-card__size">{product.size}</span> : null}
        </div>

        <h3 className="product-card__title">
          <Link to={`/collections/${product.slug}`} className="product-card__title-link">
            {product.name}
          </Link>
        </h3>

        <p className="product-card__description">{product.description}</p>

        <div className="product-card__footer">
          <p className="product-card__price">{product.priceLabel}</p>

          <div className="product-card__actions">
            <Link to={`/collections/${product.slug}`} className={textLink}>
              View Details
            </Link>
            <Link to={`/3d/${product.slug}`} className={textLink}>
              Explore in 3D
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
