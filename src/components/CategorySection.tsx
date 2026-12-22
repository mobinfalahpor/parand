import type { CategoryId, CategoryItem } from '../types';
import { CategoryIcon } from './Icons';

interface CategorySectionProps {
  categories: CategoryItem[];
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
}

export function CategorySection({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategorySectionProps) {
  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-8 sm:px-6 sm:py-12 lg:px-10 lg:py-16"
    >
      <div className="mb-5 flex items-end justify-between gap-4 sm:mb-7 lg:mb-9">
        <div>
          <h2
            id="categories-heading"
            className="text-[20px] font-semibold leading-tight text-[#302722] sm:text-[24px] lg:text-[26px]"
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

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-6">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                onSelectCategory(isActive ? 'all' : cat.id)
              }
              aria-pressed={isActive}
              className={`group flex min-h-[104px] flex-col items-center justify-center rounded-xl px-3 py-4 text-center transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722] sm:min-h-[136px] sm:px-4 sm:py-5 lg:min-h-[156px] lg:py-6 ${
                isActive
                  ? 'border border-[#302722] bg-[#E9DED2]'
                  : 'border border-[#DCCABB] bg-[#E9DED2]/70 hover:border-[#B9A596] hover:bg-[#E9DED2]'
              }`}
            >
              <CategoryIcon
                category={cat.id}
                className="mb-2 h-8 w-8 text-[#302722] transition-transform duration-300 group-hover:-translate-y-0.5 sm:mb-3 sm:h-10 sm:w-10 lg:h-11 lg:w-11"
              />
              <span className="text-[14px] font-medium text-[#302722] sm:text-[15px] lg:text-[16px]">
                {cat.title}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
