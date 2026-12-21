import { CATEGORIES } from '../data/catalog';
import type { CategoryId } from '../types';
import { CategoryIcon } from './Icons';

interface CategorySectionProps {
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
}

export function CategorySection({
  selectedCategory,
  onSelectCategory,
}: CategorySectionProps) {
  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20"
    >
      <div className="mb-7 flex items-end justify-between gap-4 lg:mb-10">
        <div>
          <h2
            id="categories-heading"
            className="text-[22px] font-semibold leading-tight text-[#302722] sm:text-[26px]"
          >
            دسته‌بندی‌ها
          </h2>
        </div>
        {selectedCategory !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="whitespace-nowrap shrink-0 text-[13px] font-medium text-[#51463F] underline underline-offset-4 transition-colors hover:text-[#302722] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
          >
            نمایش همه
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                onSelectCategory(isActive ? 'all' : cat.id)
              }
              aria-pressed={isActive}
              className={`group flex min-h-[132px] flex-col items-center justify-center rounded-xl px-4 py-6 text-center transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722] sm:min-h-[148px] lg:min-h-[168px] ${
                isActive
                  ? 'border border-[#302722] bg-[#E9DED2]'
                  : 'border border-[#DCCABB] bg-[#E9DED2]/70 hover:border-[#B9A596] hover:bg-[#E9DED2]'
              }`}
            >
              <CategoryIcon
                category={cat.id}
                className="mb-3.5 h-10 w-10 text-[#302722] transition-transform duration-300 group-hover:-translate-y-0.5 lg:h-11 lg:w-11"
              />
              <span className="text-[15px] font-medium text-[#302722] sm:text-[16px]">
                {cat.title}
              </span>
              <span className="mt-1 text-[12px] text-[#51463F]">
                {cat.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
