import { useState } from 'react';
import { ASSETS } from '../data/catalog';

interface EditorialBannerProps {
  onDiscover: () => void;
}

export function EditorialBanner({ onDiscover }: EditorialBannerProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="editorial"
      aria-labelledby="editorial-heading"
      className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10"
    >
      <div className="relative flex min-h-[280px] w-full items-center overflow-hidden rounded-2xl bg-[#CDB9A8] sm:min-h-[340px] lg:min-h-[420px]">
        {imgError ? (
          <div className="absolute inset-0 bg-gradient-to-l from-[#302722] via-[#51463F] to-[#B9A596]" />
        ) : (
          <img
            src={ASSETS.editorialLinen}
            alt="بافت پارچه لینن و ابریشم طبیعی پرند استایل"
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}

        {/* Measured Espresso RTL scrim so Warm Ivory copy stays luminous and legible */}
        <div className="absolute inset-0 bg-gradient-to-l from-[#302722]/85 via-[#302722]/55 to-[#302722]/20" />

        <div className="relative z-10 flex w-full flex-col items-start px-7 py-12 text-right sm:px-12 lg:max-w-xl lg:px-16">
          <h2
            id="editorial-heading"
            className="text-balance text-[26px] font-semibold leading-[1.38] text-[#F1E8DE] sm:text-[34px] lg:text-[40px]"
          >
            سادگی، انتخاب همیشگی
          </h2>
          <p className="mt-3 max-w-md text-[14px] leading-relaxed text-[#E9DED2] sm:text-[15px]">
            مجموعه‌ای از پوشاک ماندگار با الیاف طبیعی و برش‌هایی که از مد نمی‌افتند.
          </p>
          <button
            type="button"
            onClick={onDiscover}
            className="mt-7 inline-flex min-h-[46px] items-center justify-center whitespace-nowrap shrink-0 rounded-full bg-[#F1E8DE] px-8 py-2.5 text-[14px] font-medium text-[#302722] transition-[background-color,transform] duration-200 hover:bg-[#E9DED2] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F1E8DE]"
          >
            کشف استایل
          </button>
        </div>
      </div>
    </section>
  );
}
