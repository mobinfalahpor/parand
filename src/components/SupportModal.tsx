import { Copy, MessageCircle, Phone, Send, X } from 'lucide-react';
import { InstagramIcon } from './Icons';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCopy: (label: string, value: string) => void;
}

export function SupportModal({ isOpen, onClose, onCopy }: SupportModalProps) {
  if (!isOpen) return null;

  const channels = [
    {
      id: 'whatsapp',
      title: 'واتساپ پشتیبانی',
      value: '09120000000',
      icon: MessageCircle,
      note: 'پاسخگویی سریع درباره سایز و سفارش',
    },
    {
      id: 'telegram',
      title: 'تلگرام',
      value: '@parand_support',
      icon: Send,
      note: 'پیگیری ارسال و کد رهگیری',
    },
    {
      id: 'instagram',
      title: 'دایرکت اینستاگرام',
      value: '@parand.style',
      icon: InstagramIcon,
      note: 'مشاهده مدل‌ها و مشاوره',
    },
    {
      id: 'phone',
      title: 'تماس تلفنی',
      value: '021-88000000',
      icon: Phone,
      note: 'شنبه تا پنج‌شنبه، ۱۰ الی ۱۹',
    },
  ];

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

      <div className="animate-sheet-up relative z-10 w-full max-w-[420px] rounded-t-3xl bg-[#F1E8DE] p-6 text-[#302722] sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-[#DCCABB] pb-3.5">
          <div>
            <h2 className="text-[17px] font-semibold">پشتیبانی</h2>
            <p className="mt-0.5 text-[12px] text-[#51463F]">
              ساعت پاسخگویی: شنبه تا پنج‌شنبه، ۱۰ تا ۱۹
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

        <div className="space-y-2.5">
          {channels.map((ch) => {
            const Icon = ch.icon;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onCopy(ch.title, ch.value)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#DCCABB] bg-[#E9DED2]/55 px-4 py-3 text-right transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#CDB9A8] bg-[#F1E8DE] text-[#302722]">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#302722]">
                      {ch.title}
                    </p>
                    <p className="truncate text-[11px] text-[#51463F]">{ch.note}</p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] text-[#51463F]" dir="ltr">
                  <span>{ch.value}</span>
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.4} />
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-center text-[11px] text-[#A99A8B]">
          شماره‌ها و آی‌دی‌های بالا نمونه آزمایشی هستند.
        </p>
      </div>
    </div>
  );
}
