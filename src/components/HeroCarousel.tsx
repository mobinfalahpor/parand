import { ArrowDown } from 'lucide-react';
import { toPersianDigits } from '../utils/format';

interface HeroCarouselProps {
  title: string;
  productCount: number;
  onBrowseAll: () => void;
}

export function HeroCarousel({
  title,
  productCount,
  onBrowseAll,
}: HeroCarouselProps) {
  return (
    <section
      aria-label={title}
      className="bg-[#F1E8DE] pt-14 lg:pt-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 pt-4 pb-2 sm:px-6 lg:px-10 lg:pt-6 lg:pb-4">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#DCCABB] bg-[#E9DED2] px-6 py-12 text-center sm:py-16 lg:py-20">
          <span
            aria-hidden="true"
            className="mb-4 block h-px w-10 bg-[#B9A596]"
          />

          <h1 className="text-balance text-[30px] font-semibold leading-[1.3] text-[#302722] sm:text-[38px] lg:text-[46px]">
            {title}
          </h1>

          <p className="tabular-persian mt-2.5 text-[13px] font-medium text-[#51463F] sm:text-[14px]">
            {toPersianDigits(productCount)} مدل
          </p>

          <button
            type="button"
            onClick={onBrowseAll}
            className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-[#302722] px-7 text-[13px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] active:scale-[0.98]"
          >
            <span>مشاهده محصولات</span>
            <ArrowDown className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </section>
  );
}
