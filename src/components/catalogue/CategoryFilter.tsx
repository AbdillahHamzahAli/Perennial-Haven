import type { ProductCategory } from '../../data/products';
import './CategoryFilter.css';

export type CategoryFilterValue = 'all' | ProductCategory;

export interface CategoryFilterProps {
  activeCategory: CategoryFilterValue;
  counts: Record<CategoryFilterValue, number>;
  onChange: (category: CategoryFilterValue) => void;
}

const OPTIONS: { id: CategoryFilterValue; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'bouquet', label: 'Bouquet' },
  { id: 'single', label: 'Single' },
  { id: 'gift', label: 'Gift' },
];

export function CategoryFilter({ activeCategory, counts, onChange }: CategoryFilterProps) {
  return (
    <div className="category-filter" role="group" aria-label="Filter collections by category">
      {OPTIONS.map((option) => {
        const isActive = activeCategory === option.id;

        return (
          <button
            key={option.id}
            type="button"
            className={`category-filter__btn ${isActive ? 'category-filter__btn--active' : ''}`}
            aria-pressed={isActive}
            onClick={() => onChange(option.id)}
          >
            <span>{option.label}</span>
            <span className="category-filter__count">({counts[option.id]})</span>
          </button>
        );
      })}
    </div>
  );
}
