import { Heart, MessageCircle, X } from 'lucide-react';
import { useDialogFocus } from '../hooks/useDialogFocus';
import type { CategoryId, CategoryItem, InfoModalType } from '../types';
import { toPersianDigits } from '../utils/format';

interface MenuDrawerProps {
  isOpen: boolean;
  categories: CategoryItem[];
  wishlistCount: number;
  showWishlist?: boolean;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
  onSelectCategory: (category: CategoryId) => void;
  onOpenWishlist: () => void;
  onOpenSupport: () => void;
  onOpenInfo: (type: Exclude<InfoModalType, null>) => void;
}

export function MenuDrawer({
  isOpen,
  categories,
  wishlistCount,
  showWishlist = true,
  onClose,
  onNavigateSection,
  onSelectCategory,
  onOpenWishlist,
  onOpenSupport,
  onOpenInfo,
}: MenuDrawerProps) {
  const dialogRef = useDialogFocus<HTMLElement>(isOpen);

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

      <aside
        ref={dialogRef}
        tabIndex={-1}
        className="animate-drawer-right relative z-10 flex h-full w-[86%] max-w-[360px] flex-col bg-[#F1E8DE] text-[#302722] outline-none"
      >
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

        <nav className="flex-1 overflow-y-auto px-6 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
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
            {showWishlist && (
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
            )}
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
            <p className="mb-2.5 text-[12px] font-medium text-[#51463F]">
              دسته‌بندی‌ها
            </p>
            <div className="flex flex-col gap-0.5">
              {categories.map((cat) => (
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

          <div className="py-5">
            <p className="mb-2.5 text-[12px] font-medium text-[#51463F]">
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
        </nav>
      </aside>
    </div>
  );
}
