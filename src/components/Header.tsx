import { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag } from 'lucide-react';
import { toPersianDigits } from '../utils/format';

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  showSearch?: boolean;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onLogoClick: () => void;
}

export function Header({
  cartCount,
  wishlistCount,
  showSearch = true,
  onOpenMenu,
  onOpenSearch,
  onOpenCart,
  onLogoClick,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-200 ${
        scrolled
          ? 'bg-[#F1E8DE]/92 backdrop-blur-md border-b border-[#DCCABB]'
          : 'bg-[#F1E8DE]/75 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between px-3 sm:px-6 lg:h-16 lg:px-10">
        {/* Right side (RTL start): Hamburger menu */}
        <div className="flex flex-1 items-center justify-start">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="باز کردن منو"
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#302722] transition-colors duration-200 hover:bg-[#E9DED2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
          >
            <Menu className="h-[22px] w-[22px]" strokeWidth={1.35} />
            {wishlistCount > 0 && (
              <span className="sr-only">
                {toPersianDigits(wishlistCount)} محصول در علاقه‌مندی‌ها
              </span>
            )}
          </button>
        </div>

        {/* Center: Brand wordmark */}
        <button
          type="button"
          onClick={onLogoClick}
          aria-label="پرند استایل — بازگشت به بالای صفحه"
          className="whitespace-nowrap shrink-0 px-2 text-[19px] font-semibold tracking-normal leading-none text-[#302722] transition-opacity duration-200 hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722] lg:text-[22px]"
        >
          پرند استایل
        </button>

        {/* Left side (RTL end): Search & Shopping Bag */}
        <div className="flex flex-1 items-center justify-end gap-0.5 sm:gap-1">
          {showSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="جستجو در محصولات"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#302722] transition-colors duration-200 hover:bg-[#E9DED2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
            >
              <Search className="h-[20px] w-[20px]" strokeWidth={1.35} />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`سبد خرید، ${toPersianDigits(cartCount)} کالا`}
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#302722] transition-colors duration-200 hover:bg-[#E9DED2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
          >
            <ShoppingBag className="h-[20px] w-[20px]" strokeWidth={1.35} />
            {cartCount > 0 && (
              <span className="tabular-persian absolute left-1.5 top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#302722] px-1 text-[10px] font-medium leading-none text-[#F1E8DE]">
                {toPersianDigits(cartCount)}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
