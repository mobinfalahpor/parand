import { useState } from 'react';
import { Minus, Package, Plus, Tag, Trash2, X, Layers } from 'lucide-react';
import { ADMIN_IMAGE_CHOICES, CATEGORIES } from '../data/catalog';
import type {
  CategoryId,
  DiscountCode,
  OrderRecord,
  OrderStatus,
  Product,
  ProductSize,
} from '../types';
import { formatToman, toPersianDigits } from '../utils/format';

interface AdminModalProps {
  isOpen: boolean;
  products: Product[];
  orders: OrderRecord[];
  discountCodes: DiscountCode[];
  onClose: () => void;
  onAddProduct: (product: Product) => void;
  onUpdateProductPrice: (productId: string, price: number) => void;
  onUpdateProductStock: (productId: string, size: ProductSize, delta: number) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onAddDiscount: (code: DiscountCode) => void;
  onToggleDiscount: (code: string) => void;
  onDeleteDiscount: (code: string) => void;
}

const ORDER_STATUS_OPTIONS: { id: OrderStatus; label: string }[] = [
  { id: 'preparing', label: 'در حال آماده‌سازی' },
  { id: 'shipped', label: 'تحویل به پست' },
  { id: 'delivered', label: 'تحویل داده‌شده' },
];

export function AdminModal({
  isOpen,
  products,
  orders,
  discountCodes,
  onClose,
  onAddProduct,
  onUpdateProductPrice,
  onUpdateProductStock,
  onDeleteProduct,
  onUpdateOrderStatus,
  onAddDiscount,
  onToggleDiscount,
  onDeleteDiscount,
}: AdminModalProps) {
  const [tab, setTab] = useState<'products' | 'orders' | 'discounts'>('products');

  // New product form
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<Exclude<CategoryId, 'all'>>('dress');
  const [pPrice, setPPrice] = useState('4500000');
  const [pColor, setPColor] = useState('بژ');
  const [pLength, setPLength] = useState('۱۲۰ سانتی‌متر');
  const [pFit, setPFit] = useState('استاندارد');
  const [pImage, setPImage] = useState(ADMIN_IMAGE_CHOICES[0].src);

  // New discount form
  const [dCode, setDCode] = useState('');
  const [dType, setDType] = useState<'percent' | 'fixed'>('percent');
  const [dValue, setDValue] = useState('15');

  if (!isOpen) return null;

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(100000, Number(pPrice.replace(/[^\d]/g, '')) || 4500000);
    if (!pName.trim()) return;
    const catLabel =
      CATEGORIES.find((c) => c.id === pCategory)?.title ?? 'پیراهن';
    const newProduct: Product = {
      id: `custom-${Date.now()}`,
      name: pName.trim(),
      category: pCategory,
      categoryLabel: catLabel,
      price: numericPrice,
      image: pImage,
      gallery: [{ src: pImage, label: 'نمای روبه‌رو' }],
      colorName: pColor.trim() || 'بژ',
      colors: [{ name: pColor.trim() || 'بژ', hex: '#CDB9A8' }],
      lengthInfo: pLength.trim() || 'استاندارد',
      fitInfo: pFit.trim() || 'استاندارد',
      description: `${catLabel} رنگ ${pColor.trim() || 'بژ'} با قد ${pLength.trim() || 'استاندارد'}.`,
      sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
      stock: { '۳۶': 3, '۳۸': 3, '۴۰': 3, '۴۲': 3 },
      available: true,
    };
    onAddProduct(newProduct);
    setPName('');
    setShowAddProduct(false);
  };

  const handleCreateDiscount = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = dCode.trim().toUpperCase();
    const val = Number(dValue.replace(/[^\d]/g, ''));
    if (!clean || !val) return;
    onAddDiscount({
      code: clean,
      type: dType,
      value: val,
      active: true,
      label:
        dType === 'percent'
          ? `${toPersianDigits(val)}٪ تخفیف`
          : `${formatToman(val)} تخفیف`,
    });
    setDCode('');
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="پنل مدیریت آزمایشی"
    >
      <button
        type="button"
        aria-label="بستن"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 bg-[#302722]/55 backdrop-blur-[2px]"
      />

      <div className="animate-sheet-up relative z-10 flex max-h-[92svh] w-full max-w-[760px] flex-col overflow-hidden rounded-t-3xl bg-[#F1E8DE] text-[#302722] sm:rounded-2xl">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#DCCABB] px-5">
          <div>
            <h2 className="text-[16px] font-semibold">پنل مدیریت فروشگاه (آزمایشی)</h2>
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

        {/* Tabs */}
        <div className="flex shrink-0 border-b border-[#DCCABB] bg-[#E9DED2]/55 px-4">
          {[
            { id: 'products' as const, label: `محصولات (${toPersianDigits(products.length)})`, icon: Layers },
            { id: 'orders' as const, label: `سفارش‌ها (${toPersianDigits(orders.length)})`, icon: Package },
            { id: 'discounts' as const, label: `تخفیف‌ها (${toPersianDigits(discountCodes.length)})`, icon: Tag },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap px-2 py-3 text-[12px] font-medium sm:text-[13px] ${
                  active ? 'text-[#302722]' : 'text-[#51463F]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.4} />
                <span>{item.label}</span>
                {active && (
                  <span className="absolute inset-x-3 bottom-0 h-[2px] bg-[#302722]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <p className="mb-4 rounded-xl border border-[#DCCABB] bg-[#E9DED2]/45 px-3.5 py-2 text-[11px] text-[#51463F]">
            تغییرات این بخش به‌صورت زنده روی مرورگر شما ذخیره و در صفحه اصلی اعمال می‌شوند.
          </p>

          {/* TAB: Products & Stock */}
          {tab === 'products' && (
            <div className="space-y-4">
              {!showAddProduct ? (
                <button
                  type="button"
                  onClick={() => setShowAddProduct(true)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-[#302722] text-[13px] font-medium text-[#F1E8DE] hover:bg-[#51463F]"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.6} />
                  <span>افزودن محصول جدید</span>
                </button>
              ) : (
                <form
                  onSubmit={handleCreateProduct}
                  className="space-y-3 rounded-xl border border-[#CDB9A8] bg-[#E9DED2]/55 p-4"
                >
                  <p className="text-[13px] font-semibold text-[#302722]">محصول جدید</p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="نام محصول"
                      className="min-h-[40px] rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[13px]"
                    />
                    <select
                      value={pCategory}
                      onChange={(e) =>
                        setPCategory(e.target.value as Exclude<CategoryId, 'all'>)
                      }
                      className="min-h-[40px] rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[13px]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      dir="ltr"
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      placeholder="قیمت (تومان)"
                      className="min-h-[40px] rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-left text-[13px]"
                    />
                    <input
                      type="text"
                      value={pColor}
                      onChange={(e) => setPColor(e.target.value)}
                      placeholder="رنگ"
                      className="min-h-[40px] rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[13px]"
                    />
                    <input
                      type="text"
                      value={pLength}
                      onChange={(e) => setPLength(e.target.value)}
                      placeholder="قد کار"
                      className="min-h-[40px] rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[13px]"
                    />
                    <input
                      type="text"
                      value={pFit}
                      onChange={(e) => setPFit(e.target.value)}
                      placeholder="فرم تن‌خور"
                      className="min-h-[40px] rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[13px]"
                    />
                  </div>
                  <select
                    value={pImage}
                    onChange={(e) => setPImage(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[13px]"
                  >
                    {ADMIN_IMAGE_CHOICES.map((choice) => (
                      <option key={choice.label} value={choice.src}>
                        تصویر: {choice.label}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="min-h-[40px] flex-1 rounded-full bg-[#302722] text-[13px] font-medium text-[#F1E8DE]"
                    >
                      ذخیره محصول
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddProduct(false)}
                      className="min-h-[40px] rounded-full border border-[#CDB9A8] px-5 text-[13px]"
                    >
                      انصراف
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="rounded-xl border border-[#DCCABB] bg-[#E9DED2]/40 p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-16 w-12 shrink-0 rounded-lg bg-[#E9DED2] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-semibold text-[#302722]">
                              {product.name}
                            </p>
                            <p className="text-[11px] text-[#51463F]">
                              {product.categoryLabel} · {product.colorName}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(product.id)}
                            aria-label={`حذف ${product.name}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#A99A8B] hover:bg-[#E9DED2] hover:text-[#302722]"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.35} />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center gap-2">
                          <label className="text-[11px] text-[#51463F]">قیمت:</label>
                          <input
                            type="number"
                            dir="ltr"
                            value={product.price}
                            onChange={(e) => {
                              const next = Number(e.target.value);
                              if (next >= 0) onUpdateProductPrice(product.id, next);
                            }}
                            className="tabular-persian min-h-[32px] w-32 rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-2 text-left text-[12px]"
                          />
                          <span className="text-[11px] text-[#51463F]">تومان</span>
                        </div>
                      </div>
                    </div>

                    {/* Per-size stock steppers */}
                    <div className="mt-3 grid grid-cols-4 gap-1.5 border-t border-[#DCCABB] pt-3">
                      {product.sizes.map((size) => {
                        const qty = product.stock[size] ?? 0;
                        return (
                          <div
                            key={size}
                            className="flex flex-col items-center rounded-lg border border-[#DCCABB] bg-[#F1E8DE] py-1.5"
                          >
                            <span className="text-[10px] text-[#51463F]">سایز {size}</span>
                            <div className="mt-1 flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onUpdateProductStock(product.id, size, -1)}
                                aria-label={`کاهش موجودی سایز ${size}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#E9DED2]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="tabular-persian min-w-[16px] text-center text-[12px] font-semibold">
                                {toPersianDigits(qty)}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateProductStock(product.id, size, 1)}
                                aria-label={`افزایش موجودی سایز ${size}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#E9DED2]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: Orders */}
          {tab === 'orders' && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <p className="py-10 text-center text-[13px] text-[#51463F]">
                  هنوز سفارشی ثبت نشده است.
                </p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#DCCABB] bg-[#E9DED2]/45 p-4 text-[13px]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[#302722]" dir="ltr">
                          {order.id}
                        </span>
                        <span className="mx-2 text-[#A99A8B]">·</span>
                        <span className="text-[#51463F]">{order.fullName}</span>
                      </div>
                      <span className="tabular-persian font-semibold text-[#302722]">
                        {formatToman(order.total)}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] text-[#51463F]">
                      {order.city} · <span dir="ltr">{order.phone}</span> · کد رهگیری:{' '}
                      <span dir="ltr">{order.trackingCode}</span>
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {ORDER_STATUS_OPTIONS.map((opt) => {
                        const active = order.status === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, opt.id)}
                            className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                              active
                                ? 'bg-[#302722] text-[#F1E8DE]'
                                : 'border border-[#CDB9A8] bg-[#F1E8DE] text-[#51463F] hover:border-[#302722]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: Discounts */}
          {tab === 'discounts' && (
            <div className="space-y-4">
              <form
                onSubmit={handleCreateDiscount}
                className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#CDB9A8] bg-[#E9DED2]/55 p-4 sm:grid-cols-4"
              >
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={dCode}
                  onChange={(e) => setDCode(e.target.value)}
                  placeholder="CODE"
                  className="min-h-[40px] rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-left text-[13px] uppercase"
                />
                <select
                  value={dType}
                  onChange={(e) => setDType(e.target.value as 'percent' | 'fixed')}
                  className="min-h-[40px] rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[13px]"
                >
                  <option value="percent">درصدی (٪)</option>
                  <option value="fixed">مبلغ ثابت (تومان)</option>
                </select>
                <input
                  type="number"
                  dir="ltr"
                  required
                  value={dValue}
                  onChange={(e) => setDValue(e.target.value)}
                  placeholder="مقدار"
                  className="min-h-[40px] rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-left text-[13px]"
                />
                <button
                  type="submit"
                  className="min-h-[40px] rounded-full bg-[#302722] text-[13px] font-medium text-[#F1E8DE]"
                >
                  ایجاد کد
                </button>
              </form>

              <div className="space-y-2.5">
                {discountCodes.map((dc) => (
                  <div
                    key={dc.code}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#DCCABB] bg-[#E9DED2]/45 px-4 py-3 text-[13px]"
                  >
                    <div>
                      <p className="font-semibold text-[#302722]" dir="ltr">
                        {dc.code}
                      </p>
                      <p className="text-[12px] text-[#51463F]">{dc.label}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleDiscount(dc.code)}
                        className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                          dc.active
                            ? 'bg-[#302722] text-[#F1E8DE]'
                            : 'border border-[#CDB9A8] text-[#51463F]'
                        }`}
                      >
                        {dc.active ? 'فعال' : 'غیرفعال'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDiscount(dc.code)}
                        aria-label={`حذف کد ${dc.code}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#A99A8B] hover:bg-[#E9DED2] hover:text-[#302722]"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.35} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
