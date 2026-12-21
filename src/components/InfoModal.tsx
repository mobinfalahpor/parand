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
          <h2 className="text-[19px] font-semibold">{titles[type]}</h2>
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
              تمامی اندازه‌ها بر حسب سانتی‌متر و مربوط به دور بدن در حالت طبیعی هستند. اگر بین دو سایز قرار دارید، برای فرم آزادتر سایز بزرگ‌تر را انتخاب کنید.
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
              <strong className="font-semibold text-[#302722]">پرند استایل</strong> یک خانه طراحی پوشاک زنانه مینیمال در تهران است که با تمرکز بر زیبایی بی‌زمان، برش‌های دقیق و پارچه‌های طبیعی شکل گرفته است.
            </p>
            <p>
              ما باور داریم کمد لباس واقعی نیاز به شلوغی ندارد؛ تنها به چند قطعه ماندگار، لطیف و خوش‌دوخت نیاز است که سال‌ها با وقار همراه شما باشند.
            </p>
          </div>
        )}

        {type === 'faq' && (
          <div className="divide-y divide-[#DCCABB] text-[14px]">
            <div className="py-3.5 first:pt-0">
              <h3 className="font-medium text-[#302722]">زمان ارسال سفارش‌ها چقدر است؟</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#51463F]">
                سفارش‌های تهران ظرف ۲۴ تا ۴۸ ساعت کاری با پیک اختصاصی و سفارش‌های سایر شهرها ظرف ۳ تا ۵ روز کاری با پست پیشتاز ارسال می‌شوند.
              </p>
            </div>
            <div className="py-3.5">
              <h3 className="font-medium text-[#302722]">امکان تعویض سایز وجود دارد؟</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#51463F]">
                بله، تا ۷ روز پس از دریافت سفارش، در صورت عدم استفاده و حفظ تگ اصلی، امکان تعویض سایز برای شما فراهم است.
              </p>
            </div>
            <div className="py-3.5 last:pb-0">
              <h3 className="font-medium text-[#302722]">نحوه شست‌وشوی پوشاک ابریشم و لینن چیست؟</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#51463F]">
                توصیه می‌شود محصولات ابریشمی با خشکشویی تخصصی و لباس‌های لینن با آب سرد و شوینده ملایم شست‌وشو شوند.
              </p>
            </div>
          </div>
        )}

        {type === 'terms' && (
          <div className="space-y-3 text-[14px] leading-7 text-[#51463F]">
            <p>
              تمامی تصاویر و طرح‌های ارائه‌شده متعلق به برند پرند استایل است. ثبت سفارش پس از تایید نهایی و ارسال کد رهگیری انجام می‌شود.
            </p>
            <p>
              اطلاعات تماس شما تنها برای هماهنگی ارسال سفارش و اطلاع‌رسانی کلکسیون‌ها (در صورت عضویت در خبرنامه) استفاده خواهد شد و نزد پرند استایل محفوظ می‌ماند.
            </p>
          </div>
        )}

        {type === 'contact' && (
          <div className="space-y-3.5 text-[14px] text-[#51463F]">
            <p>
              برای مشاوره سایز، پیگیری سفارش یا سوالات اختصاصی می‌توانید از راه‌های زیر با تیم پرند استایل در ارتباط باشید:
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
      </div>
    </div>
  );
}
