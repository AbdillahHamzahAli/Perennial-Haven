import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CATEGORY_LABELS,
  PRODUCTS,
  getProductsByCategory,
  type ProductCategory,
} from '../data/products';
import {
  CategoryFilter,
  type CategoryFilterValue,
} from '../components/catalogue/CategoryFilter';
import { ProductGrid } from '../components/catalogue/ProductGrid';
import { RevealSection } from '../components/common/RevealSection';
import { container, pageHeader } from '../styles/ui';

function parseCategory(raw: string | null): CategoryFilterValue {
  if (raw === 'bouquet' || raw === 'single' || raw === 'gift') {
    return raw;
  }
  return 'all';
}

export function CollectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = parseCategory(searchParams.get('category'));

  useEffect(() => {
    const suffix =
      activeCategory === 'all' ? 'Collections' : `${CATEGORY_LABELS[activeCategory]} Collection`;
    document.title = `${suffix} | PerennialHaven`;
  }, [activeCategory]);

  const counts = useMemo<Record<CategoryFilterValue, number>>(
    () => ({
      all: PRODUCTS.length,
      bouquet: getProductsByCategory('bouquet').length,
      single: getProductsByCategory('single').length,
      gift: getProductsByCategory('gift').length,
    }),
    [],
  );

  const visibleProducts = useMemo(
    () => getProductsByCategory(activeCategory as ProductCategory | 'all'),
    [activeCategory],
  );

  const handleCategoryChange = (nextCategory: CategoryFilterValue) => {
    if (nextCategory === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: nextCategory });
    }
  };

  return (
    <>
      <section className={pageHeader.root}>
        <div className={container}>
          <h1 className={pageHeader.title}>Collections</h1>
          <p className={pageHeader.lead}>
            Browse PerennialHaven bouquets, single stems, and made to order gift arrangements.
            Prices shown follow the official catalogue for reference.
          </p>
        </div>
      </section>

      <RevealSection>
        <section className="py-section-md" aria-label="Product catalogue">
          <div className={container}>
            <div className="mb-[clamp(2rem,4vw,3rem)] flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <CategoryFilter
                activeCategory={activeCategory}
                counts={counts}
                onChange={handleCategoryChange}
              />
              <p className="text-sm text-brown" aria-live="polite">
                Showing {visibleProducts.length} of {PRODUCTS.length} items
              </p>
            </div>

            <ProductGrid
              products={visibleProducts}
              onResetFilter={() => handleCategoryChange('all')}
            />

            <p className="mt-[clamp(2.5rem,5vw,4rem)] border-t border-rule pt-5 text-sm text-brown">
              Gift arrangements and Custom Size bouquets are made to order; displayed Rupiah
              figures indicate starting prices.
            </p>
          </div>
        </section>
      </RevealSection>
    </>
  );
}
