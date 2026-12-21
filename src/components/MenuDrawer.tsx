import { Heart, MessageCircle, Settings, User, X } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import type { CategoryId, InfoModalType, UserAccount } from '../types';
import { toPersianDigits } from '../utils/format';

interface MenuDrawerProps {
  isOpen: boolean;
  wishlistCount: number;
  account: UserAccount | null;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
  onSelectCategory: (category: CategoryId) => void;
  onOpenWishlist: () => void;
  onOpenAccount: () => void;
  onOpenSupport: () => void;
  onOpenAdmin: () => void;
  onOpenInfo: (type: Exclude<InfoModalType, null>) => void;
}

export function MenuDrawer({
  isOpen,
  wishlistCount,
  account,
  onClose,
  onNavigateSection,
  onSelectCategory,
  onOpenWishlist,
  onOpenAccount,
  onOpenSupport,
  onOpenAdmin,
  onOpenInfo,
}: MenuDrawerProps) {
  if (!isOpen) return null;

  const infoLinks: { label: string; type: Exclude<InfoModalType, null> }[] = [
    { label: 'راهنمای سایز', type: 'size-guide' },
    { label: 'درباره ما', type: 'about' },
    { label: 'سوالات متداول', type: 'faq' },
    { label: 'قوانین و مقررات', type: 'terms' },
    { label: 'تماس با ما', type: 'contact' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start"
      role="dialog"
      aria-modal="true"
      aria-label="منوی ناوبری"
    >
      <button
        type="button"
        aria-label="بستن منو"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 bg-[#302722]/45 backdrop-blur-[2px]"
      />

      <aside className="animate-drawer-right relative z-10 flex h-full w-[86%] max-w-[360px] flex-col bg-[#F1E8DE] text-[#302722]">
        <div className="flex h-14 items-center justify-between border-b border-[#DCCABB] px-5">
          <span className="text-[17px] font-semibold tracking-normal leading-none text-[#302722]">
            پرند استایل
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن منو"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#302722] transition-colors hover:bg-[#E9DED2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
          >
            <X className="h-5 w-5" strokeWidth={1.35} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-6 py-6">
          <div className="flex flex-col gap-1 border-b border-[#DCCABB] pb-5">
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                onNavigateSection('collection');
                onClose();
              }}
              className="flex min-h-[44px] items-center justify-between text-right text-[15px] font-medium text-[#302722] hover:text-[#51463F]"
            >
              <span>همه لباس‌ها</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenWishlist();
                onClose();
              }}
              className="flex min-h-[44px] items-center justify-between text-right text-[15px] font-medium text-[#302722] hover:text-[#51463F]"
            >
              <span className="inline-flex items-center gap-2.5">
                <Heart className="h-[18px] w-[18px]" strokeWidth={1.35} />
                <span>علاقه‌مندی‌ها</span>
              </span>
              <span className="tabular-persian text-[13px] text-[#51463F]">
                {toPersianDigits(wishlistCount)}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenAccount();
                onClose();
              }}
              className="flex min-h-[44px] items-center justify-between text-right text-[15px] font-medium text-[#302722] hover:text-[#51463F]"
            >
              <span className="inline-flex items-center gap-2.5">
                <User className="h-[18px] w-[18px]" strokeWidth={1.35} />
                <span>
                  {account?.isLoggedIn ? account.fullName : 'حساب کاربری / پیگیری سفارش'}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenSupport();
                onClose();
              }}
              className="flex min-h-[44px] items-center justify-between text-right text-[15px] font-medium text-[#302722] hover:text-[#51463F]"
            >
              <span className="inline-flex items-center gap-2.5">
                <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.35} />
                <span>پشتیبانی</span>
              </span>
            </button>
          </div>

          <div className="border-b border-[#DCCABB] py-5">
            <p className="mb-2.5 text-[12px] font-medium text-[#A99A8B]">
              دسته‌بندی‌ها
            </p>
            <div className="flex flex-col gap-0.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat.id);
                    onClose();
                  }}
                  className="flex min-h-[42px] items-center text-right text-[15px] text-[#302722] hover:text-[#51463F]"
                >
                  {cat.title}
                </button>
              ))}
            </div>
          </div>

          <div className="border-b border-[#DCCABB] py-5">
            <p className="mb-2.5 text-[12px] font-medium text-[#A99A8B]">
              اطلاعات بیشتر
            </p>
            <div className="flex flex-col gap-0.5">
              {infoLinks.map((link) => (
                <button
                  key={link.type}
                  type="button"
                  onClick={() => {
                    onOpenInfo(link.type);
                    onClose();
                  }}
                  className="flex min-h-[40px] items-center text-right text-[14px] text-[#51463F] hover:text-[#302722]"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <button
              type="button"
              onClick={() => {
                onOpenAdmin();
                onClose();
              }}
              className="flex min-h-[42px] w-full items-center gap-2 text-right text-[13px] text-[#51463F] hover:text-[#302722]"
            >
              <Settings className="h-4 w-4" strokeWidth={1.35} />
              <span>پنل مدیریت (آزمایشی)</span>
            </button>
          </div>
        </nav>
      </aside>
    </div>
  );
}
