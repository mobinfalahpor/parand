import { ArrowDown } from 'lucide-react';
import { toPersianDigits } from '../utils/format';

interface HeroCarouselProps {
  title: string;
  productCount: number;
  bannerImage: string;
  onBrowseAll: () => void;
}

export function HeroCarousel({
  title,
  productCount,
  bannerImage,
  onBrowseAll,
}: HeroCarouselProps) {
  return (
    <section
      aria-label={title}
      className="bg-[#F1E8DE] pt-14 lg:pt-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 pt-4 pb-2 sm:px-6 lg:px-10 lg:pt-6 lg:pb-4">
        <div className="overflow-hidden rounded-2xl border border-[#DCCABB] bg-[#E9DED2]">
          {/* Desktop: Full-bleed banner with title on uncluttered right side */}
          <div className="relative flex flex-col lg:block lg:h-[420px] xl:h-[460px]">
            <div className="relative aspect-[16/9] w-full overflow-hidden lg:absolute lg:inset-0 lg:aspect-auto lg:h-full">
              <img
                src={bannerImage}
                alt={title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-left lg:object-center"
              />
              <div
                aria-hidden="true"
                className="hidden lg:block lg:absolute lg:inset-0 lg:bg-gradient-to-l lg:from-[#E9DED2]/85 lg:via-[#E9DED2]/30 lg:to-transparent"
              />
            </div>

            <div className="relative z-10 flex flex-col items-center justify-center px-6 py-7 text-center sm:py-8 lg:h-full lg:w-[44%] lg:items-start lg:px-12 lg:py-0 lg:text-right">
              <span
                aria-hidden="true"
                className="mb-3 block h-px w-10 bg-[#B9A596] lg:mb-4"
              />

              <h1 className="text-balance text-[28px] font-semibold leading-[1.3] text-[#302722] sm:text-[34px] lg:text-[42px]">
                {title}
              </h1>

              <p className="tabular-persian mt-2 text-[13px] font-medium text-[#51463F] sm:text-[14px]">
                {toPersianDigits(productCount)} مدل
              </p>

              <button
                type="button"
                onClick={onBrowseAll}
                className="mt-5 inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-[#302722] px-7 text-[13px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] active:scale-[0.98] lg:mt-6"
              >
                <span>مشاهده محصولات</span>
                <ArrowDown className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
