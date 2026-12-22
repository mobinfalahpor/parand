import { X } from 'lucide-react';
import { SIZE_GUIDE_ROWS } from '../data/catalog';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { sanitizeExternalUrl } from '../lib/safeUrl';
import type { InfoModalType, StoreSettings } from '../types';

interface InfoModalProps {
  type: InfoModalType;
  settings: StoreSettings;
  onClose: () => void;
}

export function InfoModal({ type, settings, onClose }: InfoModalProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(Boolean(type));

  if (!type) return null;

  const titles: Record<Exclude<InfoModalType, null>, string> = {
    'size-guide': 'راهنمای سایز پرند استایل',
    about: 'درباره پرند استایل',
    faq: 'سوالات متداول',
    terms: 'قوانین و مقررات',
    contact: 'تماس با ما',
    'badge-enamad': 'نماد اعتماد الکترونیکی',
    'badge-torobpay': 'ترب‌پی — TorobPay',
    'badge-digipay': 'دیجی‌پی — DigiPay',
  };

  const phoneHref = sanitizeExternalUrl(settings.phoneHref);
  const emailHref = settings.email ? sanitizeExternalUrl(`mailto:${settings.email.trim()}`) : null;
  const whatsappUrl = sanitizeExternalUrl(settings.whatsappUrl);
  const instagramUrl = sanitizeExternalUrl(settings.instagramUrl);
  const telegramUrl = sanitizeExternalUrl(settings.telegramUrl);
  const eitaaUrl = sanitizeExternalUrl(settings.eitaaUrl);
  const baleUrl = sanitizeExternalUrl(settings.baleUrl);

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

      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-sheet-up relative z-10 max-h-[85svh] w-full max-w-[540px] overflow-y-auto rounded-t-3xl bg-[#F1E8DE] p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[#302722] outline-none sm:rounded-2xl sm:p-8"
      >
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
            <p>{settings.aboutText || 'پرند استایل فروشگاه آنلاین پوشاک زنانه در تهران است.'}</p>
            <p>
              ارسال سفارش‌ها برای تهران و سراسر کشور انجام می‌شود.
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
              <h3 className="font-medium text-[#302722]">شرایط تعویض سایز و مرجوعی چیست؟</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#51463F]">
                {settings.exchangePolicy}
              </p>
            </div>
            <div className="py-3.5 last:pb-0">
              <h3 className="font-medium text-[#302722]">وضعیت درگاه پرداخت آنلاین چگونه است؟</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#51463F]">
                اتصال نهایی به درگاه بانکی، ترب‌پی و دیجی‌پی در حال راه‌اندازی است. تا زمان فعال‌سازی، ثبت سفارش با وضعیت «در انتظار پرداخت» انجام می‌شود و مبلغی کسر نخواهد شد.
              </p>
            </div>
          </div>
        )}

        {type === 'terms' && (
          <div className="space-y-3 text-[14px] leading-7 text-[#51463F]">
            <p>
              ثبت نهایی سفارش پس از تأیید موجودی و نتیجه پرداخت توسط سرور انجام و کد پیگیری ارائه می‌شود.
            </p>
            <p>{settings.exchangePolicy}</p>
            <p>
              اطلاعات تماس شما صرفاً برای هماهنگی ارسال سفارش استفاده می‌شود و در دسترس سایر کاربران قرار نمی‌گیرد.
            </p>
          </div>
        )}

        {type === 'contact' && (
          <div className="space-y-3.5 text-[14px] text-[#51463F]">
            <p>
              برای پیگیری سفارش یا مشاوره سایز می‌توانید از راه‌های زیر با پرند استایل در ارتباط باشید:
            </p>
            <div className="space-y-2 rounded-xl border border-[#DCCABB] bg-[#E9DED2]/50 p-4 text-[13px]">
              {settings.phoneDisplay && (
                <p>
                  <span className="text-[#51463F]">تلفن: </span>
                  {phoneHref ? (
                    <a href={phoneHref} dir="ltr" className="font-medium text-[#302722] underline underline-offset-4">
                      {settings.phoneDisplay}
                    </a>
                  ) : (
                    <span dir="ltr" className="font-medium text-[#302722]">
                      {settings.phoneDisplay}
                    </span>
                  )}
                </p>
              )}
              {settings.email && (
                <p>
                  <span className="text-[#51463F]">ایمیل: </span>
                  {emailHref ? (
                    <a href={emailHref} dir="ltr" className="font-medium text-[#302722] underline underline-offset-4">
                      {settings.email}
                    </a>
                  ) : (
                    <span dir="ltr" className="font-medium text-[#302722]">
                      {settings.email}
                    </span>
                  )}
                </p>
              )}
              {settings.whatsapp && (
                <p>
                  <span className="text-[#51463F]">واتساپ: </span>
                  {whatsappUrl ? (
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" dir="ltr" className="font-medium text-[#302722] underline underline-offset-4">
                      {settings.whatsapp}
                    </a>
                  ) : (
                    <span dir="ltr" className="font-medium text-[#302722]">
                      {settings.whatsapp}
                    </span>
                  )}
                </p>
              )}
              {settings.instagram && (
                <p>
                  <span className="text-[#51463F]">اینستاگرام: </span>
                  {instagramUrl ? (
                    <a href={instagramUrl} target="_blank" rel="noopener noreferrer" dir="ltr" className="font-medium text-[#302722] underline underline-offset-4">
                      {settings.instagram}
                    </a>
                  ) : (
                    <span dir="ltr" className="font-medium text-[#302722]">
                      {settings.instagram}
                    </span>
                  )}
                </p>
              )}
              {settings.telegram && (
                <p>
                  <span className="text-[#51463F]">تلگرام: </span>
                  {telegramUrl ? (
                    <a href={telegramUrl} target="_blank" rel="noopener noreferrer" dir="ltr" className="font-medium text-[#302722] underline underline-offset-4">
                      {settings.telegram}
                    </a>
                  ) : (
                    <span dir="ltr" className="font-medium text-[#302722]">
                      {settings.telegram}
                    </span>
                  )}
                </p>
              )}
              {settings.eitaa && (
                <p>
                  <span className="text-[#51463F]">ایتا: </span>
                  {eitaaUrl ? (
                    <a href={eitaaUrl} target="_blank" rel="noopener noreferrer" dir="ltr" className="font-medium text-[#302722] underline underline-offset-4">
                      {settings.eitaa}
                    </a>
                  ) : (
                    <span dir="ltr" className="font-medium text-[#302722]">
                      {settings.eitaa}
                    </span>
                  )}
                </p>
              )}
              {settings.bale && (
                <p>
                  <span className="text-[#51463F]">بله: </span>
                  {baleUrl ? (
                    <a href={baleUrl} target="_blank" rel="noopener noreferrer" dir="ltr" className="font-medium text-[#302722] underline underline-offset-4">
                      {settings.bale}
                    </a>
                  ) : (
                    <span dir="ltr" className="font-medium text-[#302722]">
                      {settings.bale}
                    </span>
                  )}
                </p>
              )}
              <p>
                <span className="text-[#51463F]">ساعت پاسخگویی: </span>
                <span className="text-[#302722]">{settings.supportHours}</span>
              </p>
            </div>
          </div>
        )}

        {type === 'badge-enamad' && (
          <div className="space-y-3 text-[14px] leading-7 text-[#51463F]">
            <p>
              این جایگاه برای <strong className="font-semibold text-[#302722]">نماد اعتماد الکترونیکی (اینماد)</strong> در نظر گرفته شده است و هنوز مجوز رسمی به آن متصل نشده است.
            </p>
            <p className="rounded-xl border border-[#DCCABB] bg-[#E9DED2]/50 p-3.5 text-[12px]">
              پس از دریافت کد رسمی اینماد، تصویر و لینک تأییدیه در این بخش قرار می‌گیرد.
            </p>
          </div>
        )}

        {type === 'badge-torobpay' && (
          <div className="space-y-3 text-[14px] leading-7 text-[#51463F]">
            <p>
              درگاه پرداخت اعتباری ۴ قسطه <strong className="font-semibold text-[#302722]">ترب‌پی (TorobPay)</strong> در انتظار اتصال پذیرنده رسمی است.
            </p>
          </div>
        )}

        {type === 'badge-digipay' && (
          <div className="space-y-3 text-[14px] leading-7 text-[#51463F]">
            <p>
              درگاه پرداخت اعتباری ۴ قسطه <strong className="font-semibold text-[#302722]">دیجی‌پی (DigiPay)</strong> در انتظار اتصال پذیرنده رسمی است.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
