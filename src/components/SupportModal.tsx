import {
  Copy,
  ExternalLink,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  Send,
  X,
} from 'lucide-react';
import { useDialogFocus } from '../hooks/useDialogFocus';
import type { StoreSettings } from '../types';
import { sanitizeExternalUrl } from '../lib/safeUrl';
import { InstagramIcon, TelegramIcon } from './Icons';

interface SupportModalProps {
  isOpen: boolean;
  settings: StoreSettings;
  onClose: () => void;
  onCopy: (label: string, value: string) => void;
}

export function SupportModal({ isOpen, settings, onClose, onCopy }: SupportModalProps) {
  const dialogRef = useDialogFocus<HTMLDivElement>(isOpen);

  if (!isOpen) return null;

  const phoneHref = sanitizeExternalUrl(settings.phoneHref);
  const phoneDisplay = settings.phoneDisplay?.trim() || '';

  const channels = [
    {
      id: 'whatsapp',
      title: 'واتساپ',
      value: settings.whatsapp?.trim() || '',
      url: sanitizeExternalUrl(settings.whatsappUrl),
      icon: MessageCircle,
      note: 'پاسخگویی درباره سایز و سفارش',
    },
    {
      id: 'telegram',
      title: 'تلگرام',
      value: settings.telegram?.trim() || '',
      url: sanitizeExternalUrl(settings.telegramUrl),
      icon: TelegramIcon,
      note: 'پیگیری ارسال و کد رهگیری',
    },
    {
      id: 'instagram',
      title: 'اینستاگرام',
      value: settings.instagram?.trim() || '',
      url: sanitizeExternalUrl(settings.instagramUrl),
      icon: InstagramIcon,
      note: 'دایرکت برای مشاوره و مدل‌ها',
    },
    {
      id: 'eitaa',
      title: 'ایتا',
      value: settings.eitaa?.trim() || '',
      url: sanitizeExternalUrl(settings.eitaaUrl),
      icon: Send,
      note: 'پاسخگویی در پیام‌رسان ایتا',
    },
    {
      id: 'bale',
      title: 'بله',
      value: settings.bale?.trim() || '',
      url: sanitizeExternalUrl(settings.baleUrl),
      icon: MessageSquare,
      note: 'پاسخگویی در پیام‌رسان بله',
    },
  ].filter((ch) => ch.value || ch.url);

  const hasAnyChannel = Boolean((phoneDisplay && phoneHref) || channels.length > 0);

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="پشتیبانی پرند استایل"
    >
      <button
        type="button"
        aria-label="بستن پشتیبانی"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 bg-[#302722]/45 backdrop-blur-[2px]"
      />

      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-sheet-up relative z-10 flex max-h-[90svh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-3xl bg-[#F1E8DE] p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[#302722] outline-none sm:rounded-2xl"
      >
        <div className="mb-4 flex shrink-0 items-center justify-between border-b border-[#DCCABB] pb-3.5">
          <div>
            <h2 className="text-[17px] font-semibold">پشتیبانی</h2>
            <p className="mt-0.5 text-[12px] text-[#51463F]">
              {settings.supportHours}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#302722] hover:bg-[#E9DED2]"
          >
            <X className="h-5 w-5" strokeWidth={1.35} />
          </button>
        </div>

        <div className="space-y-2.5 overflow-y-auto pb-1">
          {!hasAnyChannel ? (
            <div className="rounded-xl border border-[#DCCABB] bg-[#E9DED2]/55 px-4 py-8 text-center text-[13px] leading-relaxed text-[#51463F]">
              اطلاعات تماس و لینک‌های پیام‌رسان در حال تکمیل هستند.
            </div>
          ) : (
            <>
              {phoneDisplay && phoneHref && (
                <div className="flex items-stretch gap-2">
                  <a
                    href={phoneHref}
                    className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-[#302722] bg-[#302722] px-4 py-3 text-right text-[#F1E8DE] transition-colors hover:bg-[#51463F]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F1E8DE]/15 text-[#F1E8DE]">
                        <PhoneCall className="h-[18px] w-[18px]" strokeWidth={1.45} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold">تماس تلفنی پشتیبانی</p>
                        <p className="truncate text-[11px] text-[#E9DED2]/85">
                          تماس مستقیم
                        </p>
                      </div>
                    </div>
                    <span
                      className="tabular-persian shrink-0 text-[13px] font-semibold tracking-normal"
                      dir="ltr"
                    >
                      {phoneDisplay}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onCopy('شماره پشتیبانی', phoneDisplay)}
                    aria-label="کپی شماره تلفن پشتیبانی"
                    className="inline-flex w-11 shrink-0 items-center justify-center rounded-xl border border-[#CDB9A8] bg-[#E9DED2]/70 text-[#302722] transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
                  >
                    <Copy className="h-4 w-4" strokeWidth={1.4} />
                  </button>
                </div>
              )}

              {channels.length > 0 && (
                <>
                  <p className="pt-1 text-[11px] font-medium text-[#51463F]">
                    شبکه‌های اجتماعی و پیام‌رسان‌ها
                  </p>
                  {channels.map((ch) => {
                    const Icon = ch.icon;
                    if (ch.url) {
                      return (
                        <a
                          key={ch.id}
                          href={ch.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#DCCABB] bg-[#E9DED2]/55 px-4 py-2.5 text-right transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#CDB9A8] bg-[#F1E8DE] text-[#302722]">
                              <Icon className="h-[17px] w-[17px]" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold text-[#302722]">
                                {ch.title}
                              </p>
                              <p className="truncate text-[11px] text-[#51463F]">{ch.note}</p>
                            </div>
                          </div>
                          <span
                            className="inline-flex shrink-0 items-center gap-1.5 text-[12px] text-[#51463F]"
                            dir="ltr"
                          >
                            {ch.value && <span>{ch.value}</span>}
                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.4} />
                          </span>
                        </a>
                      );
                    }
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => onCopy(ch.title, ch.value)}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#DCCABB] bg-[#E9DED2]/55 px-4 py-2.5 text-right transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#CDB9A8] bg-[#F1E8DE] text-[#302722]">
                            <Icon className="h-[17px] w-[17px]" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-[#302722]">
                              {ch.title}
                            </p>
                            <p className="truncate text-[11px] text-[#51463F]">{ch.note}</p>
                          </div>
                        </div>
                        <span
                          className="inline-flex shrink-0 items-center gap-1.5 text-[12px] text-[#51463F]"
                          dir="ltr"
                        >
                          <span>{ch.value}</span>
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.4} />
                        </span>
                      </button>
                    );
                  })}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
