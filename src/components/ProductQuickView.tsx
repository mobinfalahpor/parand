import { useEffect, useState } from 'react';
import { Heart, Ruler, X } from 'lucide-react';
import type { Product, ProductSize } from '../types';
import { formatToman } from '../utils/format';

interface ProductQuickViewProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, size: ProductSize) => void;
  onOpenSizeGuide: () => void;
}

export function ProductQuickView({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onOpenSizeGuide,
}: ProductQuickViewProps) {
  const [selectedSize, setSelectedSize] = useState<ProductSize>('۳۸');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[1] ?? product.sizes[0]);
    }
  }, [product]);

  if (!product) return null;

  const installment = Math.round(product.price / 4);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <button
        type="button"
        aria-label="بستن جزئیات محصول"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 bg-[#302722]/50 backdrop-blur-[2px]"
      />

      <div className="animate-sheet-up relative z-10 flex max-h-[90svh] w-full max-w-[780px] flex-col overflow-hidden rounded-t-3xl bg-[#F1E8DE] text-[#302722] sm:flex-row sm:rounded-2xl">
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-[#CDB9A8]" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="absolute left-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1E8DE]/85 text-[#302722] backdrop-blur-sm transition-colors hover:bg-[#E9DED2]"
        >
          <X className="h-5 w-5" strokeWidth={1.35} />
        </button>

        <div className="relative h-[270px] w-full shrink-0 overflow-hidden bg-[#E9DED2] sm:h-auto sm:w-[48%]">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover ${
              product.imageFocusClass ?? 'object-center'
            }`}
          />
        </div>

        <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-5 sm:p-8">
          <div>
            <p className="text-[12px] text-[#51463F]">
              {product.categoryLabel}
              <span aria-hidden="true" className="mx-1.5 text-[#A99A8B]">
                ·
              </span>
              {product.colorName}
            </p>
            <h2 className="mt-1.5 text-[22px] font-semibold leading-snug text-[#302722]">
              {product.name}
            </h2>
            <p className="tabular-persian mt-2 text-[18px] font-semibold text-[#302722]">
              {formatToman(product.price)}
            </p>
            <p className="tabular-persian mt-1 text-[12px] text-[#51463F]">
              خرید قسطی با ترب‌پی و دیجی‌پی: ۴ قسط ماهانه {formatToman(installment)}
            </p>

            <p className="mt-4 text-[14px] leading-relaxed text-[#51463F]">
              {product.description}
            </p>

            {/* Factual spec list */}
            <dl className="mt-4 grid grid-cols-3 gap-x-3 gap-y-2 border-t border-[#DCCABB] pt-4 text-[12px]">
              <div>
                <dt className="text-[#A99A8B]">رنگ</dt>
                <dd className="mt-0.5 font-medium text-[#302722]">{product.colorName}</dd>
              </div>
              <div>
                <dt className="text-[#A99A8B]">قد کار</dt>
                <dd className="tabular-persian mt-0.5 font-medium text-[#302722]">
                  {product.lengthInfo}
                </dd>
              </div>
              <div>
                <dt className="text-[#A99A8B]">فرم تن‌خور</dt>
                <dd className="mt-0.5 font-medium text-[#302722]">{product.fitInfo}</dd>
              </div>
            </dl>

            <div className="mt-5">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[13px] font-medium text-[#302722]">
                  انتخاب سایز
                </span>
                <button
                  type="button"
                  onClick={onOpenSizeGuide}
                  className="inline-flex items-center gap-1.5 text-[12px] text-[#51463F] underline underline-offset-4 transition-colors hover:text-[#302722]"
                >
                  <Ruler className="h-3.5 w-3.5" strokeWidth={1.35} />
                  <span>راهنمای سایز</span>
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((size) => {
                  const isActive = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={isActive}
                      className={`tabular-persian min-h-[44px] rounded-xl border text-[14px] font-medium transition-colors ${
                        isActive
                          ? 'border-[#302722] bg-[#302722] text-[#F1E8DE]'
                          : 'border-[#CDB9A8] bg-[#E9DED2]/40 text-[#302722] hover:border-[#302722]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onAddToCart(product, selectedSize);
                onClose();
              }}
              className="min-h-[48px] flex-1 rounded-full bg-[#302722] px-6 text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] active:scale-[0.99]"
            >
              افزودن به سبد خرید
            </button>
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-pressed={isWishlisted}
              aria-label={
                isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'
              }
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#CDB9A8] bg-[#E9DED2]/60 text-[#302722] transition-colors hover:border-[#302722]"
            >
              <Heart
                className="h-5 w-5"
                strokeWidth={1.35}
                fill={isWishlisted ? '#302722' : 'none'}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
