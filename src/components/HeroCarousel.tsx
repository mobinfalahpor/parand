import { useCallback, useEffect, useRef, useState } from 'react';
import type { Product } from '../types';
import { formatToman, toPersianDigits } from '../utils/format';

interface HeroCarouselProps {
  featuredProducts: Product[];
  onSelectProduct: (product: Product) => void;
  onBrowseAll: () => void;
}

export function HeroCarousel({
  featuredProducts,
  onSelectProduct,
  onBrowseAll,
}: HeroCarouselProps) {
  const slides = featuredProducts.slice(0, 3);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;

  const goToNext = useCallback(() => {
    if (slides.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goToPrev = useCallback(() => {
    if (slides.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(goToNext, 6000);
    return () => window.clearInterval(timer);
  }, [isPaused, goToNext, slides.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) {
      setIsPaused(false);
      return;
    }
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > 48) {
      if (deltaX > 0) goToNext();
      else goToPrev();
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  const activeProduct = slides[safeIndex];
  if (!activeProduct) return null;

  return (
    <section
      aria-label="معرفی لباس‌های منتخب"
      className="bg-[#F1E8DE] pt-14 lg:pt-16"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="mx-auto max-w-[1280px] px-4 pt-3 pb-2 sm:px-6 lg:px-10 lg:pt-6 lg:pb-4">
        {/* Clothing-first hero frame */}
        <div className="overflow-hidden rounded-2xl border border-[#DCCABB] bg-[#E9DED2]">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            {/* Garment Image Focus */}
            <button
              type="button"
              onClick={() => onSelectProduct(activeProduct)}
              aria-label={`مشاهده ${activeProduct.name}`}
              className="group relative flex h-[340px] w-full items-center justify-center overflow-hidden bg-[#E9DED2] sm:h-[400px] lg:order-2 lg:col-span-6 lg:h-[480px]"
            >
              <img
                key={activeProduct.id}
                src={activeProduct.image}
                alt={`${activeProduct.name} — ${activeProduct.colorName}`}
                referrerPolicy="no-referrer"
                className="animate-fade-in h-full w-full object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-[1.03] sm:p-4"
              />
            </button>

            {/* Clean garment details + CTA */}
            <div className="flex flex-col items-center justify-center px-6 py-6 text-center lg:order-1 lg:col-span-6 lg:items-start lg:px-14 lg:py-12 lg:text-right">
              <div
                key={`copy-${activeProduct.id}`}
                className="animate-fade-slide-up flex flex-col items-center lg:items-start"
              >
                <p className="text-[12px] font-medium text-[#51463F]">
                  {activeProduct.categoryLabel}
                  <span aria-hidden="true" className="mx-1.5 text-[#A99A8B]">
                    ·
                  </span>
                  {activeProduct.colorName}
                </p>

                <h1 className="mt-2 text-balance text-[28px] font-semibold leading-[1.3] text-[#302722] sm:text-[34px] lg:text-[42px]">
                  {activeProduct.name}
                </h1>

                <p className="tabular-persian mt-2 text-[17px] font-semibold text-[#302722] sm:text-[19px]">
                  {formatToman(activeProduct.price)}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3 lg:mt-7 lg:justify-start">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(activeProduct)}
                    className="inline-flex min-h-[46px] items-center justify-center whitespace-nowrap shrink-0 rounded-full bg-[#302722] px-7 text-[13px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] active:scale-[0.98]"
                  >
                    مشاهده و انتخاب سایز
                  </button>
                  <button
                    type="button"
                    onClick={onBrowseAll}
                    className="inline-flex min-h-[46px] items-center justify-center whitespace-nowrap shrink-0 px-3 text-[13px] font-medium text-[#302722] underline underline-offset-4 transition-colors hover:text-[#51463F]"
                  >
                    همه لباس‌ها
                  </button>
                </div>
              </div>

              {/* Three slide indicators + quick thumbnail preview */}
              {slides.length > 1 && (
                <div className="mt-6 flex items-center gap-2 lg:mt-9" role="tablist" aria-label="مدل‌های منتخب">
                  {slides.map((item, idx) => {
                    const active = idx === safeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`نمایش مدل ${toPersianDigits(idx + 1)}: ${item.name}`}
                        onClick={() => setActiveIndex(idx)}
                        className={`h-12 w-10 overflow-hidden rounded-lg border transition-[border-color,opacity,transform] duration-200 ${
                          active
                            ? 'border-[#302722] opacity-100'
                            : 'border-[#CDB9A8] opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={item.image}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
