import { useEffect, useState } from 'react';
import { Loader2, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from '../data/catalog';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { lookupDiscountCode } from '../lib/storeRepo';
import type { CartItem, DiscountCode, Product, ProductSize } from '../types';
import { formatToman, toLatinDigits, toPersianDigits } from '../utils/format';
import { getResponsiveWebp } from '../utils/responsiveImages';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  products: Product[];
  appliedCode: DiscountCode | null;
  onApplyCode: (code: DiscountCode | null) => void;
  onClose: () => void;
  onUpdateQty: (productId: string, size: ProductSize, colorName: string, delta: number) => void;
  onRemoveItem: (productId: string, size: ProductSize, colorName: string) => void;
  onClearCart: () => void;
  onBrowseProducts: () => void;
  onProceedToCheckout: () => void;
  onOpenProduct?: (product: Product) => void;
}

export function CartDrawer({
  isOpen,
  items,
  products,
  appliedCode,
  onApplyCode,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onBrowseProducts,
  onProceedToCheckout,
  onOpenProduct,
}: CartDrawerProps) {
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [validatingCode, setValidatingCode] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const dialogRef = useDialogFocus<HTMLElement>(isOpen);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      setCodeError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const detailedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0
  );
  const discountAmount = appliedCode
    ? appliedCode.type === 'percent'
      ? Math.round((subtotal * appliedCode.value) / 100)
      : Math.min(subtotal, appliedCode.value)
    : 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const qualifiesForFreeShipping = afterDiscount >= FREE_SHIPPING_THRESHOLD;
  const shippingCost =
    afterDiscount === 0 || qualifiesForFreeShipping ? 0 : SHIPPING_COST;
  const total = afterDiscount + shippingCost;
  const installment = Math.round(total / 4);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);
  const progressPercent = Math.min(
    100,
    Math.round((afterDiscount / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const hasStockIssue = detailedItems.some(({ product, size, quantity }) => {
    const maxStock = product.available ? (product.stock[size] ?? 0) : 0;
    return maxStock < quantity;
  });

  const handleApplyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = toLatinDigits(codeInput).trim().toUpperCase();
    if (!cleaned) return;
    setValidatingCode(true);
    setCodeError(null);
    try {
      // Optional backend format validation check
      let normalized = cleaned;
      try {
        const res = await fetch('/api/discounts/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: cleaned }),
        });
        if (res.ok) {
          const data = (await res.json()) as { code?: string };
          if (data.code) normalized = data.code;
        } else if (res.status === 400) {
          setCodeError('فرمت کد تخفیف نامعتبر است.');
          return;
        }
      } catch {
        // Fallback directly to Firestore exact-ID lookup on static hosting
      }

      const found = await lookupDiscountCode(normalized);
      if (!found) {
        setCodeError('کد تخفیف نامعتبر یا غیرفعال است.');
        return;
      }
      setCodeInput('');
      onApplyCode(found);
    } finally {
      setValidatingCode(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="سبد خرید"
    >
      <button
        type="button"
        aria-label="بستن سبد خرید"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 bg-[#302722]/45 backdrop-blur-[2px]"
      />

      <aside
        ref={dialogRef}
        tabIndex={-1}
        className="animate-drawer-left relative z-10 flex h-full w-[92%] max-w-[410px] flex-col bg-[#F1E8DE] text-[#302722] outline-none"
      >
        <div className="flex h-14 items-center justify-between border-b border-[#DCCABB] px-5">
          <div className="flex items-center gap-2">
            <h2 className="text-[16px] font-semibold">سبد خرید</h2>
            {detailedItems.length > 0 && (
              <span className="tabular-persian text-[13px] text-[#51463F]">
                ({toPersianDigits(
                  detailedItems.reduce((sum, entry) => sum + entry.quantity, 0)
                )})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن سبد خرید"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#302722] transition-colors hover:bg-[#E9DED2]"
          >
            <X className="h-5 w-5" strokeWidth={1.35} />
          </button>
        </div>

        {detailedItems.length > 0 && (
          <div className="border-b border-[#DCCABB] bg-[#E9DED2]/55 px-5 py-3">
            <p className="text-[12px] text-[#51463F]">
              {qualifiesForFreeShipping
                ? 'سفارش شما شامل ارسال رایگان است.'
                : `تا ارسال رایگان: ${formatToman(remainingForFree)}`}
            </p>
            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="پیشرفت تا ارسال رایگان"
              className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-[#DCCABB]"
            >
              <div
                className="h-full bg-[#302722] transition-[width] duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {detailedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#DCCABB] bg-[#E9DED2] text-[#51463F]">
                <ShoppingBag className="h-6 w-6" strokeWidth={1.25} />
              </span>
              <p className="text-[15px] font-medium text-[#302722]">
                سبد خرید شما خالی است
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseProducts();
                }}
                className="mt-6 min-h-[46px] rounded-full bg-[#302722] px-7 text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F]"
              >
                مشاهده محصولات
              </button>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-[#DCCABB]">
              {detailedItems.map(({ product, size, colorName, quantity }) => {
                const maxStock = product.available ? (product.stock[size] ?? 0) : 0;
                const matchedColorImage = product.colors?.find(
                  (c) => c.name === colorName && c.image
                )?.image;
                const thumbSrc = matchedColorImage || product.image;
                const exceedsStock = maxStock < quantity;
                return (
                  <div
                    key={`${product.id}-${size}-${colorName}`}
                    className="flex gap-3.5 py-4 first:pt-0"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (!onOpenProduct) return;
                        onClose();
                        onOpenProduct(product);
                      }}
                      aria-label={`مشاهده ${product.name}`}
                      className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#E9DED2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
                    >
                      {(() => {
                        const webp = getResponsiveWebp(thumbSrc);
                        const imgEl = (
                          <img
                            src={thumbSrc}
                            alt=""
                            width={webp?.width ?? 896}
                            height={webp?.height ?? 1200}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className={`h-full w-full object-cover ${
                              product.imageFocusClass ?? 'object-center'
                            } ${!product.available ? 'opacity-65' : ''}`}
                          />
                        );
                        return webp ? (
                          <picture className="block h-full w-full">
                            <source type="image/webp" srcSet={webp.webpSrcSet} sizes="80px" />
                            {imgEl}
                          </picture>
                        ) : (
                          imgEl
                        );
                      })()}
                    </button>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (!onOpenProduct) return;
                            onClose();
                            onOpenProduct(product);
                          }}
                          className="min-w-0 text-right focus-visible:outline-none focus-visible:underline"
                        >
                          <h3 className="truncate text-[14px] font-medium text-[#302722]">
                            {product.name}
                          </h3>
                          <p className="mt-0.5 text-[12px] text-[#51463F]">
                            سایز {size} · {colorName}
                          </p>
                          {exceedsStock && (
                            <p className="tabular-persian mt-0.5 text-[11px] font-medium text-[#302722]">
                              {maxStock <= 0
                                ? 'ناموجود — لطفاً حذف کنید'
                                : `موجودی فعلی: ${toPersianDigits(maxStock)} عدد`}
                            </p>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id, size, colorName)}
                          aria-label={`حذف ${product.name}`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#51463F] transition-colors hover:bg-[#E9DED2] hover:text-[#302722] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.35} />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-full border border-[#CDB9A8]">
                          <button
                            type="button"
                            disabled={quantity >= maxStock}
                            onClick={() => onUpdateQty(product.id, size, colorName, 1)}
                            aria-label="افزایش تعداد"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-r-full text-[#302722] transition-colors hover:bg-[#E9DED2] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                          <span className="tabular-persian min-w-[26px] text-center text-[13px] font-medium">
                            {toPersianDigits(quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, size, colorName, -1)}
                            aria-label="کاهش تعداد"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-l-full text-[#302722] transition-colors hover:bg-[#E9DED2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </div>

                        <p className="tabular-persian text-[13px] font-semibold text-[#302722]">
                          {formatToman(product.price * quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {detailedItems.length > 0 && (
          <div className="border-t border-[#DCCABB] bg-[#E9DED2]/55 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {/* Discount Code — validated against central DB */}
            <div className="mb-3.5">
              {appliedCode ? (
                <div className="flex items-center justify-between rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 py-2 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#302722]">
                    <Tag className="h-3.5 w-3.5" strokeWidth={1.4} />
                    <span>کد {appliedCode.code} ({appliedCode.label})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onApplyCode(null)}
                    className="text-[#51463F] underline underline-offset-4 hover:text-[#302722]"
                  >
                    حذف
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCode} className="flex gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    aria-label="کد تخفیف"
                    value={codeInput}
                    onChange={(e) => {
                      setCodeInput(e.target.value);
                      if (codeError) setCodeError(null);
                    }}
                    placeholder="کد تخفیف"
                    className="min-h-[40px] flex-1 rounded-full border border-[#CDB9A8] bg-[#F1E8DE] px-4 text-left text-[12px] text-[#302722] placeholder:text-right placeholder:text-[#51463F]/60 focus:border-[#302722] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={validatingCode}
                    className="inline-flex min-h-[40px] min-w-[68px] items-center justify-center whitespace-nowrap shrink-0 rounded-full border border-[#302722] px-4 text-[12px] font-medium text-[#302722] transition-colors hover:bg-[#302722] hover:text-[#F1E8DE] disabled:opacity-60"
                  >
                    {validatingCode ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'اعمال'}
                  </button>
                </form>
              )}
              {codeError && (
                <p className="mt-1.5 text-[11px] text-[#51463F]">{codeError}</p>
              )}
            </div>

            <div className="space-y-1.5 text-[13px]">
              <div className="flex items-center justify-between text-[#51463F]">
                <span>جمع کالاها</span>
                <span className="tabular-persian">{formatToman(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-[#302722]">
                  <span>تخفیف</span>
                  <span className="tabular-persian">-{formatToman(discountAmount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-[#51463F]">
                <span>هزینه ارسال (تخمین تهران)</span>
                <span className="tabular-persian">
                  {shippingCost === 0 ? 'رایگان' : formatToman(shippingCost)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#DCCABB] pt-2 text-[15px] font-semibold text-[#302722]">
                <span>مبلغ قابل پرداخت</span>
                <span className="tabular-persian">{formatToman(total)}</span>
              </div>
              <p className="tabular-persian text-[11px] text-[#51463F]">
                یا ۴ قسط ماهانه {formatToman(installment)} پس از فعال‌سازی درگاه‌های اعتباری
              </p>
            </div>

            {hasStockIssue && (
              <p role="alert" className="mt-2.5 text-[11px] font-medium text-[#302722]">
                موجودی برخی کالاهای سبد خرید تغییر کرده است. لطفاً تعداد را اصلاح کنید.
              </p>
            )}

            <button
              type="button"
              disabled={hasStockIssue}
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="mt-3.5 min-h-[48px] w-full rounded-full bg-[#302722] text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#CDB9A8] disabled:text-[#51463F]"
            >
              ادامه ثبت سفارش
            </button>

            {confirmClear ? (
              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-full border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 py-1.5 text-[12px]">
                <span className="text-[#302722]">سبد خرید خالی شود؟</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmClear(false);
                      onClearCart();
                    }}
                    className="font-semibold text-[#302722] underline underline-offset-4 hover:text-[#51463F]"
                  >
                    بله
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="text-[#51463F] hover:text-[#302722]"
                  >
                    انصراف
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="mt-2 w-full py-1 text-[12px] text-[#51463F] underline-offset-4 hover:text-[#302722] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
              >
                خالی کردن سبد خرید
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
