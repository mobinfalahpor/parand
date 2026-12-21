import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD,
  PRODUCTS,
  SHIPPING_COST,
} from '../data/catalog';
import type { CartItem, ProductSize } from '../types';
import { formatToman, toPersianDigits } from '../utils/format';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, size: ProductSize, delta: number) => void;
  onRemoveItem: (productId: string, size: ProductSize) => void;
  onClearCart: () => void;
  onBrowseProducts: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onBrowseProducts,
}: CartDrawerProps) {
  const [orderNotice, setOrderNotice] = useState(false);

  if (!isOpen) return null;

  const detailedItems = items
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = detailedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0
  );
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingCost =
    subtotal === 0 || qualifiesForFreeShipping ? 0 : SHIPPING_COST;
  const total = subtotal + shippingCost;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPercent = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const handleClose = () => {
    setOrderNotice(false);
    onClose();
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
        onClick={handleClose}
        className="animate-fade-in fixed inset-0 bg-[#302722]/45 backdrop-blur-[2px]"
      />

      {/* Drawer panel (RTL end = left edge) */}
      <aside className="animate-drawer-left relative z-10 flex h-full w-[90%] max-w-[400px] flex-col bg-[#F1E8DE] text-[#302722]">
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
            onClick={handleClose}
            aria-label="بستن سبد خرید"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#302722] transition-colors hover:bg-[#E9DED2]"
          >
            <X className="h-5 w-5" strokeWidth={1.35} />
          </button>
        </div>

        {/* Free shipping indicator */}
        {detailedItems.length > 0 && (
          <div className="border-b border-[#DCCABB] bg-[#E9DED2]/55 px-5 py-3">
            <p className="text-[12px] text-[#51463F]">
              {qualifiesForFreeShipping
                ? 'سفارش شما شامل ارسال رایگان است.'
                : `تا ارسال رایگان: ${formatToman(remainingForFree)}`}
            </p>
            <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-[#DCCABB]">
              <div
                className="h-full bg-[#302722] transition-[width] duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {detailedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#DCCABB] bg-[#E9DED2] text-[#51463F]">
                <ShoppingBag className="h-6 w-6" strokeWidth={1.25} />
              </span>
              <p className="text-[15px] font-medium text-[#302722]">
                سبد خرید شما خالی است
              </p>
              <p className="mt-1.5 max-w-[240px] text-[13px] leading-relaxed text-[#51463F]">
                برای انتخاب پوشاک از کلکسیون جدید پرند استایل دیدن کنید.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onBrowseProducts();
                }}
                className="mt-6 min-h-[46px] rounded-full bg-[#302722] px-7 text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F]"
              >
                مشاهده محصولات
              </button>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-[#DCCABB]">
              {detailedItems.map(({ product, size, quantity }) => (
                <div
                  key={`${product.id}-${size}`}
                  className="flex gap-3.5 py-4 first:pt-0"
                >
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#E9DED2]">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover ${
                        product.imageFocusClass ?? 'object-center'
                      }`}
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-[14px] font-medium text-[#302722]">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 text-[12px] text-[#51463F]">
                          سایز {size} · {product.colorName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id, size)}
                        aria-label={`حذف ${product.name}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#A99A8B] transition-colors hover:bg-[#E9DED2] hover:text-[#302722]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.35} />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full border border-[#CDB9A8]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, size, 1)}
                          aria-label="افزایش تعداد"
                          className="inline-flex h-8 w-8 items-center justify-center text-[#302722] transition-colors hover:bg-[#E9DED2] rounded-r-full"
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                        <span className="tabular-persian min-w-[26px] text-center text-[13px] font-medium">
                          {toPersianDigits(quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, size, -1)}
                          aria-label="کاهش تعداد"
                          className="inline-flex h-8 w-8 items-center justify-center text-[#302722] transition-colors hover:bg-[#E9DED2] rounded-l-full"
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
              ))}
            </div>
          )}
        </div>

        {/* Summary & Action */}
        {detailedItems.length > 0 && (
          <div className="border-t border-[#DCCABB] bg-[#E9DED2]/55 px-5 py-5">
            <div className="space-y-2 text-[13px]">
              <div className="flex items-center justify-between text-[#51463F]">
                <span>جمع کل کالاها</span>
                <span className="tabular-persian">{formatToman(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[#51463F]">
                <span>هزینه ارسال</span>
                <span className="tabular-persian">
                  {shippingCost === 0 ? 'رایگان' : formatToman(shippingCost)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#DCCABB] pt-2.5 text-[15px] font-semibold text-[#302722]">
                <span>مبلغ قابل پرداخت</span>
                <span className="tabular-persian">{formatToman(total)}</span>
              </div>
            </div>

            {orderNotice ? (
              <div className="mt-4 rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] p-3.5 text-center text-[12px] leading-relaxed text-[#51463F]">
                این نسخه پیش‌نمایش صفحه اصلی فروشگاه پرند استایل است و درگاه پرداخت هنوز فعال نشده است.
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setOrderNotice(true)}
                className="mt-4 min-h-[48px] w-full rounded-full bg-[#302722] text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] active:scale-[0.99]"
              >
                ادامه فرآیند خرید
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onClearCart();
                setOrderNotice(false);
              }}
              className="mt-2.5 w-full py-1.5 text-[12px] text-[#51463F] underline-offset-4 hover:text-[#302722] hover:underline"
            >
              خالی کردن سبد خرید
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
