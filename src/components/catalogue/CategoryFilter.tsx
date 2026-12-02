import type { ProductCategory } from '../../data/products';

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
    <div className="flex flex-wrap gap-[0.65rem]" role="group" aria-label="Filter collections by category">
      {OPTIONS.map((option) => {
        const isActive = activeCategory === option.id;

        return (
          <button
            key={option.id}
            type="button"
            className={`inline-flex min-h-11 items-center gap-[0.45rem] rounded-sm border px-[1.1rem] py-2 text-sm transition-[background-color,border-color,color] active:border-forest-hover active:bg-forest-hover active:text-ivory ${
              isActive
                ? 'border-forest bg-forest font-medium text-ivory hover:border-forest-hover hover:bg-forest-hover hover:text-ivory'
                : 'border-control-border bg-transparent font-normal text-ink hover:border-forest hover:bg-sage hover:text-forest'
            }`}
            aria-pressed={isActive}
            onClick={() => onChange(option.id)}
          >
            <span>{option.label}</span>
            <span className="tabular-nums opacity-85">({counts[option.id]})</span>
          </button>
        );
      })}
    </div>
  );
}
