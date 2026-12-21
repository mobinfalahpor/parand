import { useCallback, useEffect, useRef, useState } from 'react';
import { HERO_SLIDES } from '../data/catalog';
import { toPersianDigits } from '../utils/format';

interface HeroCarouselProps {
  onNavigateSection: (section: 'new-arrivals' | 'best-sellers' | 'editorial') => void;
}

export function HeroCarousel({ onNavigateSection }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const goToNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const goToPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(goToNext, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, goToNext]);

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
    // In RTL, swiping right advances intuitively or left goes next
    if (Math.abs(deltaX) > 48) {
      if (deltaX > 0) {
        goToNext();
      } else {
        goToPrev();
      }
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  const activeSlide = HERO_SLIDES[activeIndex];

  return (
    <section
      aria-label="بنر اصلی کلکسیون پرند استایل"
      className="relative w-full overflow-hidden bg-[#E9DED2] pt-14 lg:pt-16"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative h-[calc(88svh-56px)] min-h-[500px] max-h-[700px] w-full lg:h-[640px]">
        {/* Slide Backgrounds */}
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === activeIndex;
          const hasError = imageErrors[slide.id];
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100 z-0' : 'opacity-0 -z-10 pointer-events-none'
              }`}
            >
              {hasError ? (
                <div className="h-full w-full bg-gradient-to-br from-[#F1E8DE] via-[#DCCABB] to-[#CDB9A8]" />
              ) : (
                <img
                  src={slide.image}
                  alt={slide.subtitle}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setImageErrors((prev) => ({ ...prev, [slide.id]: true }))
                  }
                  className={`h-full w-full object-cover transition-transform duration-[1200ms] ease-out ${slide.imageClass}`}
                />
              )}
              {/* Measured warm ivory scrim so Espresso typography remains effortless to read */}
              <div
                className={`absolute inset-0 ${
                  index === 1
                    ? 'bg-gradient-to-t from-[#F1E8DE]/95 via-[#F1E8DE]/68 to-[#F1E8DE]/25'
                    : 'bg-gradient-to-t from-[#F1E8DE]/95 via-[#F1E8DE]/55 to-[#F1E8DE]/15'
                }`}
              />
            </div>
          );
        })}

        {/* Slide Copy & Primary CTA */}
        <div className="relative z-10 mx-auto flex h-full max-w-[1280px] flex-col items-center justify-end px-6 pb-14 text-center lg:items-start lg:justify-center lg:px-10 lg:pb-0 lg:text-right">
          <div
            key={activeSlide.id}
            className="animate-fade-slide-up flex max-w-xl flex-col items-center lg:items-start"
          >
            <p className="mb-3 text-[14px] font-medium tracking-wide text-[#51463F] sm:text-[15px]">
              {activeSlide.subtitle}
            </p>
            <h1 className="text-balance text-[34px] font-semibold leading-[1.32] text-[#302722] sm:text-[42px] lg:text-[52px] lg:leading-[1.24]">
              {activeSlide.headline}
            </h1>
            <button
              type="button"
              onClick={() => onNavigateSection(activeSlide.targetSection)}
              className="mt-8 inline-flex min-h-[48px] items-center justify-center whitespace-nowrap shrink-0 rounded-full bg-[#302722] px-9 py-3 text-[14px] font-medium text-[#F1E8DE] transition-[background-color,transform] duration-200 hover:bg-[#51463F] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F1E8DE]"
            >
              {activeSlide.ctaLabel}
            </button>
          </div>
        </div>

        {/* Three minimal carousel indicators */}
        <div
          className="absolute inset-x-0 bottom-5 z-20 flex items-center justify-center gap-2.5 lg:bottom-8"
          role="tablist"
          aria-label="اسلایدهای کلکسیون"
        >
          {HERO_SLIDES.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`اسلاید ${toPersianDigits(index + 1)}: ${slide.headline}`}
                onClick={() => setActiveIndex(index)}
                className="group flex min-h-[32px] min-w-[32px] items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
              >
                <span
                  className={`block h-[2px] rounded-full transition-[width,background-color] duration-300 ${
                    isActive
                      ? 'w-7 bg-[#302722]'
                      : 'w-3 bg-[#A99A8B] group-hover:bg-[#51463F]'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
