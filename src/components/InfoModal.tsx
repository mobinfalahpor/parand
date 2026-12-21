import { X } from 'lucide-react';
import { SIZE_GUIDE_ROWS } from '../data/catalog';
import type { InfoModalType } from '../types';

interface InfoModalProps {
  type: InfoModalType;
  onClose: () => void;
}

export function InfoModal({ type, onClose }: InfoModalProps) {
  if (!type) return null;

  const titles: Record<Exclude<InfoModalType, null>, string> = {
    'size-guide': 'راهنمای سایز پرند استایل',
    about: 'درباره پرند استایل',
    faq: 'سوالات متداول',
    terms: 'قوانین و مقررات',
    contact: 'تماس با ما',
    'badge-enamad': 'نماد اعتماد الکترونیکی (آزمایشی)',
    'badge-torobpay': 'ترب‌پی — TorobPay (آزمایشی)',
    'badge-digipay': 'دیجی‌پی — DigiPay (آزمایشی)',
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={titles[type]}
    >
      <button
        type="button"
        aria-label="بستن"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 bg-[#302722]/50 backdrop-blur-[2px]"
      />

      <div className="animate-sheet-up relative z-10 max-h-[85svh] w-full max-w-[540px] overflow-y-auto rounded-t-3xl bg-[#F1E8DE] p-6 text-[#302722] sm:rounded-2xl sm:p-8">
        <div className="mb-5 flex items-center justify-between border-b border-[#DCCABB] pb-4">
          <h2 className="text-[18px] font-semibold">{titles[type]}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#302722] transition-colors hover:bg-[#E9DED2]"
          >
            <X className="h-5 w-5" strokeWidth={1.35} />
          </button>
        </div>

        {type === 'size-guide' && (
          <div>
            <p className="mb-4 text-[13px] leading-relaxed text-[#51463F]">
              اندازه‌ها بر حسب سانتی‌متر هستند. اگر بین دو سایز قرار دارید، برای فرم آزادتر سایز بزرگ‌تر را انتخاب کنید.
            </p>
            <div className="overflow-x-auto rounded-xl border border-[#DCCABB] bg-[#E9DED2]/45">
              <table className="tabular-persian w-full text-right text-[13px]">
                <thead className="border-b border-[#DCCABB] bg-[#E9DED2] text-[#302722]">
                  <tr>
                    <th className="px-4 py-3 font-medium">سایز</th>
                    <th className="px-4 py-3 font-medium">دور سینه</th>
                    <th className="px-4 py-3 font-medium">دور کمر</th>
                    <th className="px-4 py-3 font-medium">دور باسن</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCCABB] text-[#51463F]">
                  {SIZE_GUIDE_ROWS.map((row) => (
                    <tr key={row.size}>
                      <td className="px-4 py-3 font-medium text-[#302722]">
                        {row.size}
                      </td>
                      <td className="px-4 py-3">{row.bust}</td>
                      <td className="px-4 py-3">{row.waist}</td>
                      <td className="px-4 py-3">{row.hip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {type === 'about' && (
          <div className="space-y-4 text-[14px] leading-8 text-[#51463F]">
            <p>
              <strong className="font-semibold text-[#302722]">پرند استایل</strong> فروشگاه آنلاین پوشاک زنانه در تهران است. مجموعه شامل پیراهن، بلوز و شومیز، شلوار، کت و مانتو با سایزبندی ۳۶ تا ۴۲ است.
            </p>
            <p>
              ارسال سفارش‌ها برای تهران و سراسر کشور انجام می‌شود و امکان پرداخت نقدی و اقساطی در نسخه نهایی فراهم خواهد شد.
            </p>
          </div>
        )}

        {type === 'faq' && (
          <div className="divide-y divide-[#DCCABB] text-[14px]">
            <div className="py-3.5 first:pt-0">
              <h3 className="font-medium text-[#302722]">زمان ارسال سفارش‌ها چقدر است؟</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#51463F]">
                سفارش‌های تهران با پیک (۱ تا ۲ روز کاری)، کرج و حومه (۲ تا ۳ روز کاری)، سایر شهرها با پست پیشتاز (۳ تا ۵ روز کاری) و یا با تیپاکس به‌صورت پس‌کرایه (۲ تا ۴ روز کاری) ارسال می‌شوند.
              </p>
            </div>
            <div className="py-3.5">
              <h3 className="font-medium text-[#302722]">امکان تعویض سایز وجود دارد؟</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#51463F]">
                بله، تا ۷ روز پس از دریافت سفارش، در صورت عدم استفاده و حفظ تگ اصلی، امکان تعویض سایز وجود دارد.
              </p>
            </div>
            <div className="py-3.5 last:pb-0">
              <h3 className="font-medium text-[#302722]">روش‌های پرداخت کدامند؟</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#51463F]">
                پرداخت اینترنتی بانکی، پرداخت ۴ قسطه با ترب‌پی و پرداخت اعتباری ۴ قسطه با دیجی‌پی. (در حال حاضر به‌صورت آزمایشی فعال است.)
              </p>
            </div>
          </div>
        )}

        {type === 'terms' && (
          <div className="space-y-3 text-[14px] leading-7 text-[#51463F]">
            <p>
              ثبت سفارش پس از تکمیل اطلاعات ارسال و تایید پرداخت انجام و کد پیگیری ارائه می‌شود.
            </p>
            <p>
              اطلاعات تماس شما تنها برای هماهنگی ارسال سفارش و اطلاع‌رسانی مدل‌های جدید (در صورت عضویت در خبرنامه) استفاده خواهد شد.
            </p>
          </div>
        )}

        {type === 'contact' && (
          <div className="space-y-3.5 text-[14px] text-[#51463F]">
            <p>
              برای پیگیری سفارش یا مشاوره سایز می‌توانید از راه‌های زیر با پرند استایل در ارتباط باشید:
            </p>
            <div className="space-y-2 rounded-xl border border-[#DCCABB] bg-[#E9DED2]/50 p-4 text-[13px]">
              <p>
                <span className="text-[#A99A8B]">ایمیل: </span>
                <span dir="ltr" className="font-medium text-[#302722]">
                  hello@parand-style.ir
                </span>
              </p>
              <p>
                <span className="text-[#A99A8B]">اینستاگرام: </span>
                <span dir="ltr" className="font-medium text-[#302722]">
                  @parand.style
                </span>
              </p>
              <p>
                <span className="text-[#A99A8B]">ساعت پاسخگویی: </span>
                <span className="text-[#302722]">شنبه تا پنج‌شنبه، ۱۰ الی ۱۹</span>
              </p>
            </div>
          </div>
        )}

        {type === 'badge-enamad' && (
          <div className="space-y-3 text-[14px] leading-7 text-[#51463F]">
            <p>
              این جایگاه برای <strong className="font-semibold text-[#302722]">نماد اعتماد الکترونیکی (اینماد)</strong> در نظر گرفته شده و در حال حاضر به‌صورت فرضی و آزمایشی نمایش داده می‌شود.
            </p>
            <p className="rounded-xl border border-[#DCCABB] bg-[#E9DED2]/50 p-3.5 text-[12px]">
              پس از دریافت کد رسمی اینماد، تصویر و لینک تاییدیه در همین بخش جایگزین می‌شود.
            </p>
          </div>
        )}

        {type === 'badge-torobpay' && (
          <div className="space-y-3 text-[14px] leading-7 text-[#51463F]">
            <p>
              جایگاه نمایش <strong className="font-semibold text-[#302722]">ترب‌پی (TorobPay)</strong> برای خرید اعتباری و ۴ قسطه. این نماد در نسخه پیش‌نمایش آزمایشی است.
            </p>
            <p className="rounded-xl border border-[#DCCABB] bg-[#E9DED2]/50 p-3.5 text-[12px]">
              درگاه پرداخت آزمایشی ترب‌پی داخل فرآیند تکمیل خرید در سبد خرید قابل تست است.
            </p>
          </div>
        )}

        {type === 'badge-digipay' && (
          <div className="space-y-3 text-[14px] leading-7 text-[#51463F]">
            <p>
              جایگاه نمایش <strong className="font-semibold text-[#302722]">دیجی‌پی (DigiPay)</strong> برای خرید اعتباری و ۴ قسطه. این نماد در نسخه پیش‌نمایش آزمایشی است.
            </p>
            <p className="rounded-xl border border-[#DCCABB] bg-[#E9DED2]/50 p-3.5 text-[12px]">
              درگاه پرداخت آزمایشی دیجی‌پی داخل فرآیند تکمیل خرید در سبد خرید قابل تست است.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
