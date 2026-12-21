import { BadgeCheck, Ruler, ShieldCheck, Truck } from 'lucide-react';

interface BrandBenefitsProps {
  onOpenSizeGuide: () => void;
}

export function BrandBenefits({ onOpenSizeGuide }: BrandBenefitsProps) {
  const benefits = [
    {
      id: 'shipping',
      title: 'ارسال سریع',
      desc: 'ارسال اکسپرس تهران و سراسر کشور',
      icon: Truck,
      action: null,
    },
    {
      id: 'payment',
      title: 'پرداخت امن',
      desc: 'درگاه مطمئن و رمزنگاری‌شده',
      icon: ShieldCheck,
      action: null,
    },
    {
      id: 'quality',
      title: 'ضمانت کیفیت',
      desc: 'الیاف طبیعی و دوخت استاندارد',
      icon: BadgeCheck,
      action: null,
    },
    {
      id: 'size',
      title: 'راهنمای سایز',
      desc: 'مشاهده جدول دقیق اندازه‌گیری',
      icon: Ruler,
      action: onOpenSizeGuide,
    },
  ];

  return (
    <section
      aria-label="مزایای خرید از پرند استایل"
      className="border-t border-[#DCCABB] bg-[#E9DED2]/55"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-8">
          {benefits.map((item) => {
            const Icon = item.icon;
            const content = (
              <>
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#CDB9A8] bg-[#F1E8DE] text-[#302722]">
                  <Icon className="h-[20px] w-[20px]" strokeWidth={1.25} />
                </span>
                <span className="text-[14px] font-medium text-[#302722] sm:text-[15px]">
                  {item.title}
                </span>
                <span className="mt-1 max-w-[180px] text-[12px] leading-relaxed text-[#51463F]">
                  {item.desc}
                </span>
              </>
            );

            if (item.action) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className="group flex flex-col items-center rounded-xl py-2 text-center transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
                >
                  {content}
                </button>
              );
            }

            return (
              <div
                key={item.id}
                className="flex flex-col items-center py-2 text-center"
              >
                {content}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
