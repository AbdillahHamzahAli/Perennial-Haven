export type ProductCategory = 'bouquet' | 'single';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  description: string;
  priceLabel: string;
  size?: string;
  /** Official product photo extracted from Perennial-Haven-Product-Catalogue.pdf */
  imageSrc?: string;
  imageAlt?: string;
  imageFit?: 'cover' | 'contain';
  /** GLB model shown in the product detail 3D view and the /3d viewer. */
  modelSrc: string;
}

export interface CategoryInfo {
  id: ProductCategory;
  label: string;
  summary: string;
  coverSrc: string;
  coverAlt: string;
  coverFit: 'cover' | 'contain';
}

export const HERO_MEDIA: {
  /** Optional GLB path for the full-bleed 3D hero (falls back to sculpted 3D botanical bloom). */
  modelSrc?: string;
  imageSrc?: string;
  imageAlt: string;
} = {
  modelSrc: undefined,
  imageSrc: undefined,
  imageAlt: 'PerennialHaven 3D botanical blossom',
};

export const CATEGORY_LIST: CategoryInfo[] = [
  {
    id: 'bouquet',
    label: 'Bouquet',
    summary: 'Fresh flower bouquets mixing local and premium blooms, with shade by request.',
    coverSrc: '/images/products/custom-size.webp',
    coverAlt: 'PerennialHaven Custom Size fresh flower bouquet in cream wrapping',
    coverFit: 'contain',
  },
  {
    id: 'single',
    label: 'Single',
    summary: 'Compact wrapped stems suited for simple gestures.',
    coverSrc: '/images/products/petite.webp',
    coverAlt: 'PerennialHaven Petite wrapped stem arrangement',
    coverFit: 'contain',
  },
];

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  bouquet: 'Bouquet',
  single: 'Single',
};

/**
 * Official catalogue data & images sourced directly from docs/CONTENT_AND_CATALOG.md
 * and docs/Perennial-Haven-Product-Catalogue.pdf.
 */
export const PRODUCTS: Product[] = [
  {
    id: 'bouquet-custom-size',
    slug: 'custom-size',
    name: 'Custom Size',
    category: 'bouquet',
    description:
      'More than big size fresh flower bouquet. Mix flower (local & premium flower), shade & size by request.',
    size: 'By request',
    priceLabel: 'Mulai dari Rp400.000',
    imageSrc: '/images/products/custom-size.webp',
    imageAlt: 'Custom Size extra large fresh flower bouquet in cream wrapping',
    imageFit: 'contain',
    modelSrc: '/models/custom-size.glb',
  },
  {
    id: 'single-petite',
    slug: 'petite',
    name: 'Petite',
    category: 'single',
    description: 'Mix 1 vocal flower & 2 fillers, wrapped beautifully.',
    priceLabel: 'Rp60.000',
    imageSrc: '/images/products/petite.webp',
    imageAlt: 'Petite arrangement with peach rose and fillers in white wrapping',
    imageFit: 'contain',
    modelSrc: '/models/petite.glb',
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function getProductsByCategory(category: ProductCategory | 'all'): Product[] {
  if (category === 'all') {
    return PRODUCTS;
  }
  return PRODUCTS.filter((product) => product.category === category);
}
