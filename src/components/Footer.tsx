import { useState } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import type { InfoModalType } from '../types';
import parandLogo from '../assets/parand-logo.png';
import {
  DigiPayBadgeIcon,
  EnamadBadgeIcon,
  InstagramIcon,
  PinterestIcon,
  TelegramIcon,
  TorobPayBadgeIcon,
} from './Icons';

interface FooterProps {
  onOpenInfo: (type: Exclude<InfoModalType, null>) => void;
  onOpenSupport: () => void;
  onOpenAccount: () => void;
  onOpenAdmin: () => void;
  onShowToast: (message: string) => void;
}

export function Footer({
  onOpenInfo,
  onOpenSupport,
  onOpenAccount,
  onOpenAdmin,
  onShowToast,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('لطفاً یک نشانی ایمیل معتبر وارد کنید.');
      return;
    }
    setError(null);
    setSubscribed(true);
    setEmail('');
    onShowToast('ایمیل شما در خبرنامه ثبت شد.');
  };

  const links: { label: string; type: Exclude<InfoModalType, null> }[] = [
    { label: 'درباره ما', type: 'about' },
    { label: 'سوالات متداول', type: 'faq' },
    { label: 'قوانین و مقررات', type: 'terms' },
    { label: 'تماس با ما', type: 'contact' },
  ];

  const handleSocialClick = (network: string) => {
    onShowToast(`صفحه پرند استایل در ${network}: @parand.style`);
  };

  return (
    <footer className="border-t border-[#DCCABB] bg-[#F1E8DE]">
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="flex flex-col items-center text-center">
          <img
            src={parandLogo}
            alt="پرند استایل"
            className="h-auto w-[148px] select-none object-contain sm:w-[172px]"
          />

          {/* Subtle support trigger (not pinned on screen) */}
          <button
            type="button"
            onClick={onOpenSupport}
            className="mt-5 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CDB9A8] bg-[#E9DED2]/55 px-4 text-[12px] font-medium text-[#302722] transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
          >
            <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.4} />
            <span>پشتیبانی و مشاوره سایز</span>
          </button>

          {/* Newsletter */}
          <div className="mt-7 w-full max-w-md">
            <label
              htmlFor="newsletter-email"
              className="mb-3 block text-[13px] font-medium text-[#302722]"
            >
              اطلاع از مدل‌های جدید
            </label>
            {subscribed ? (
              <div className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#CDB9A8] bg-[#E9DED2] px-5 py-3 text-[13px] text-[#302722]">
                <Check className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                <span>ایمیل شما ثبت شد.</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch"
              >
                <input
                  id="newsletter-email"
                  type="email"
                  inputMode="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="name@example.com"
                  aria-invalid={Boolean(error)}
                  className="min-h-[48px] flex-1 rounded-full border border-[#CDB9A8] bg-[#E9DED2]/50 px-5 text-center text-[14px] text-[#302722] placeholder:text-[#A99A8B] focus:border-[#302722] focus:bg-[#F1E8DE] focus:outline-none sm:text-left"
                />
                <button
                  type="submit"
                  className="min-h-[48px] whitespace-nowrap shrink-0 rounded-full bg-[#302722] px-7 text-[14px] font-medium text-[#F1E8DE] transition-colors duration-200 hover:bg-[#51463F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F1E8DE]"
                >
                  عضویت
                </button>
              </form>
            )}
            {error && (
              <p role="alert" className="mt-2 text-[12px] text-[#51463F]">
                {error}
              </p>
            )}
          </div>

          {/* Demo Trust Badges */}
          <div className="mt-9 w-full max-w-lg">
            <p className="mb-3 text-[12px] text-[#51463F]">
              نمادهای اعتماد و پرداخت (نسخه آزمایشی)
            </p>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              <button
                type="button"
                onClick={() => onOpenInfo('badge-enamad')}
                className="flex min-h-[104px] flex-col items-center justify-center rounded-xl border border-[#CDB9A8] bg-[#E9DED2]/65 px-2 py-3 text-center transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
              >
                <EnamadBadgeIcon className="h-8 w-8 text-[#302722]" />
                <span className="mt-2 text-[12px] font-semibold text-[#302722]">اینماد</span>
                <span className="mt-0.5 text-[10px] text-[#51463F]" dir="ltr">
                  eNAMAD · Demo
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenInfo('badge-torobpay')}
                className="flex min-h-[104px] flex-col items-center justify-center rounded-xl border border-[#CDB9A8] bg-[#E9DED2]/65 px-2 py-3 text-center transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
              >
                <TorobPayBadgeIcon className="h-8 w-8 text-[#302722]" />
                <span className="mt-2 text-[12px] font-semibold text-[#302722]">ترب‌پی</span>
                <span className="mt-0.5 text-[10px] text-[#51463F]" dir="ltr">
                  TorobPay · Demo
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenInfo('badge-digipay')}
                className="flex min-h-[104px] flex-col items-center justify-center rounded-xl border border-[#CDB9A8] bg-[#E9DED2]/65 px-2 py-3 text-center transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
              >
                <DigiPayBadgeIcon className="h-8 w-8 text-[#302722]" />
                <span className="mt-2 text-[12px] font-semibold text-[#302722]">دیجی‌پی</span>
                <span className="mt-0.5 text-[10px] text-[#51463F]" dir="ltr">
                  DigiPay · Demo
                </span>
              </button>
            </div>
          </div>

          {/* Social Icons */}
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleSocialClick('اینستاگرام')}
              aria-label="اینستاگرام پرند استایل"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DCCABB] text-[#302722] transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
            >
              <InstagramIcon />
            </button>
            <button
              type="button"
              onClick={() => handleSocialClick('تلگرام')}
              aria-label="تلگرام پرند استایل"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DCCABB] text-[#302722] transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
            >
              <TelegramIcon />
            </button>
            <button
              type="button"
              onClick={() => handleSocialClick('پینترست')}
              aria-label="پینترست پرند استایل"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DCCABB] text-[#302722] transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
            >
              <PinterestIcon />
            </button>
          </div>

          {/* Navigation Links */}
          <nav
            aria-label="لینک‌های فوتر"
            className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-[#DCCABB] pt-7 text-[13px] text-[#51463F] sm:gap-x-7 sm:text-[14px]"
          >
            {links.map((link) => (
              <button
                key={link.type}
                type="button"
                onClick={() => onOpenInfo(link.type)}
                className="whitespace-nowrap shrink-0 transition-colors hover:text-[#302722]"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenAccount}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#302722]"
            >
              پیگیری سفارش
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#302722]"
            >
              پنل مدیریت
            </button>
          </nav>

          <p className="mt-6 text-[12px] text-[#A99A8B]">© ۱۴۰۵ پرند استایل</p>
        </div>
      </div>
    </footer>
  );
}
