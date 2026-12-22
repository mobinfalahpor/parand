import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Printer,
  X,
} from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_ZONES } from '../data/catalog';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { submitOrderToFirestore } from '../lib/storeRepo';
import { sanitizeExternalUrl } from '../lib/safeUrl';
import type {
  CartItem,
  DiscountCode,
  OrderRecord,
  PaymentMethod,
  Product,
  ShippingMethodId,
} from '../types';
import { formatToman, toLatinDigits, toPersianDigits } from '../utils/format';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  products: Product[];
  appliedCode: DiscountCode | null;
  onClose: () => void;
  onOrderCreated: (order: OrderRecord) => void;
  onSubmittingChange?: (submitting: boolean) => void;
}

type CheckoutStep = 'info' | 'submitted';

export function CheckoutModal({
  isOpen,
  items,
  products,
  appliedCode,
  onClose,
  onOrderCreated,
  onSubmittingChange,
}: CheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>('info');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('تهران');
  const [shippingZone, setShippingZone] = useState<ShippingMethodId>('tehran');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);
  const [gatewayNotice, setGatewayNotice] = useState<string>('');
  const idempotencyRef = useRef<string>('');
  const errorRef = useRef<HTMLParagraphElement | null>(null);
  const dialogRef = useDialogFocus<HTMLDivElement>(isOpen);

  useEffect(() => {
    if (isOpen) {
      idempotencyRef.current = `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
      setStep('info');
      setError(null);
      setCreatedOrder(null);
      setGatewayNotice('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [error]);

  useEffect(() => {
    onSubmittingChange?.(submitting);
    return () => {
      if (submitting) onSubmittingChange?.(false);
    };
  }, [submitting, onSubmittingChange]);

  useEffect(() => {
    if (!submitting) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [submitting]);

  const { subtotal, discountAmount, shippingCost, selectedZone, total, installment, itemCount } =
    useMemo(() => {
      const sub = items.reduce((sum, item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? sum + product.price * item.quantity : sum;
      }, 0);
      const disc = appliedCode
        ? appliedCode.type === 'percent'
          ? Math.round((sub * appliedCode.value) / 100)
          : Math.min(sub, appliedCode.value)
        : 0;
      const afterDisc = Math.max(0, sub - disc);
      const zone =
        SHIPPING_ZONES.find((z) => z.id === shippingZone) ?? SHIPPING_ZONES[0];
      const ship =
        zone.payOnDelivery || afterDisc === 0 || afterDisc >= FREE_SHIPPING_THRESHOLD
          ? 0
          : zone.cost;
      const sumTotal = afterDisc + ship;
      return {
        subtotal: sub,
        discountAmount: disc,
        shippingCost: ship,
        selectedZone: zone,
        total: sumTotal,
        installment: Math.round(sumTotal / 4),
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      };
    }, [items, products, appliedCode, shippingZone]);

  if (!isOpen) return null;

  const resetAndClose = () => {
    if (submitting) return;
    setStep('info');
    setError(null);
    setCreatedOrder(null);
    onClose();
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('لطفاً نام و نام خانوادگی را وارد کنید.');
      return;
    }
    let cleanPhone = toLatinDigits(phone).replace(/\D/g, '');
    if (cleanPhone.startsWith('0098')) cleanPhone = `0${cleanPhone.slice(4)}`;
    else if (cleanPhone.startsWith('98') && cleanPhone.length === 12) cleanPhone = `0${cleanPhone.slice(2)}`;
    else if (cleanPhone.startsWith('9') && cleanPhone.length === 10) cleanPhone = `0${cleanPhone}`;
    if (!/^09\d{9}$/.test(cleanPhone)) {
      setError('لطفاً شماره موبایل ۱۱ رقمی معتبر (شروع با 09) وارد کنید.');
      return;
    }
    if (!address.trim() || address.trim().length < 5) {
      setError('لطفاً نشانی کامل ارسال را وارد کنید.');
      return;
    }
    const cleanPostal = toLatinDigits(postalCode).replace(/\D/g, '');
    if (postalCode.trim() && cleanPostal.length !== 10) {
      setError('کد پستی باید ۱۰ رقم باشد (یا این بخش را خالی بگذارید).');
      return;
    }

    // Check stock availability across cart items
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      const available = product ? (product.stock[item.size] ?? 0) : 0;
      if (!product || !product.available || available < item.quantity) {
        setError(
          `موجودی «${product?.name ?? 'محصول'}» (سایز ${item.size}) کافی نیست.`
        );
        return;
      }
    }

    setError(null);
    setSubmitting(true);

    const idKey = idempotencyRef.current || `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const orderId = idKey;

    try {
      let trackingCode = `PRN-${Math.floor(100000 + Math.random() * 900000)}`;
      let redirectUrl: string | null = null;
      let notice =
        'درگاه پرداخت آنلاین در حال راه‌اندازی است. سفارش شما با وضعیت «در انتظار پرداخت» در دیتابیس مرکزی ثبت شد و هیچ مبلغی از حساب شما کسر نشده است.';

      // Ask Express server to initiate transaction idempotently (if backend is active)
      try {
        const res = await fetch('/api/payments/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            idempotencyKey: idKey,
            orderId,
            paymentMethod,
            amount: total,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            trackingCode?: string;
            message?: string;
            redirectUrl?: string;
            mode?: string;
          };
          if (data.trackingCode) trackingCode = data.trackingCode;
          if (data.message) notice = data.message;
          if (data.mode === 'live_redirect' && data.redirectUrl) {
            redirectUrl = sanitizeExternalUrl(data.redirectUrl);
          }
        }
      } catch {
        // Static hosting fallback: still saves order honestly with awaiting_gateway status
      }

      const detailed = items
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          if (!product) return null;
          return {
            productId: product.id,
            name: product.name,
            size: item.size,
            colorName: item.colorName,
            quantity: item.quantity,
            unitPrice: product.price,
            image: product.image,
          };
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

      const newOrder: OrderRecord = {
        id: orderId,
        idempotencyKey: idKey,
        createdAtLabel: new Date().toLocaleDateString('fa-IR'),
        fullName: fullName.trim(),
        phone: cleanPhone,
        city: city.trim(),
        address: address.trim(),
        postalCode: cleanPostal || undefined,
        shippingZone,
        shippingLabel: selectedZone.label,
        shippingCost,
        paymentMethod,
        paymentStatus: 'awaiting_gateway',
        subtotal,
        discountCode: appliedCode?.code,
        discountAmount,
        total,
        status: 'awaiting_gateway',
        trackingCode,
        items: detailed,
      };

      await submitOrderToFirestore(newOrder);
      setCreatedOrder(newOrder);
      setGatewayNotice(notice);
      onOrderCreated(newOrder);

      if (redirectUrl) {
        window.location.assign(redirectUrl);
        return;
      }
      setStep('submitted');
    } catch {
      setError('خطا در ثبت سفارش. لطفاً اتصال اینترنت را بررسی کرده و دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="ثبت سفارش"
    >
      <button
        type="button"
        aria-label="بستن"
        disabled={submitting}
        onClick={resetAndClose}
        className="animate-fade-in fixed inset-0 bg-[#302722]/55 backdrop-blur-[2px] disabled:cursor-not-allowed"
      />

      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-sheet-up relative z-10 flex max-h-[92svh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-3xl bg-[#F1E8DE] text-[#302722] outline-none sm:rounded-2xl"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#DCCABB] px-5">
          <h2 className="text-[16px] font-semibold">
            {step === 'info' ? 'اطلاعات ارسال و ثبت سفارش' : 'رسید ثبت سفارش'}
          </h2>
          <button
            type="button"
            disabled={submitting}
            onClick={resetAndClose}
            aria-label="بستن"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#302722] hover:bg-[#E9DED2] disabled:opacity-40"
          >
            <X className="h-5 w-5" strokeWidth={1.35} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {step === 'info' && (
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-[#CDB9A8] bg-[#E9DED2]/70 px-4 py-3 text-[12px] leading-relaxed text-[#302722]">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#51463F]" strokeWidth={1.5} />
                <p>
                  درگاه پرداخت آنلاین هنوز متصل نشده است. با ثبت این فرم، سفارش شما با وضعیت{' '}
                  <strong>«در انتظار فعال‌سازی درگاه و پرداخت»</strong> ذخیره می‌شود و هیچ مبلغی کسر نمی‌شود.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="chk-name" className="mb-1 block text-[12px] font-medium text-[#302722]">
                    نام و نام خانوادگی
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="نام و نام خانوادگی"
                    className="min-h-[44px] w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-[14px] text-[#302722] placeholder:text-[#51463F]/60 focus:border-[#302722] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="chk-phone" className="mb-1 block text-[12px] font-medium text-[#302722]">
                    شماره موبایل
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    dir="ltr"
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    className="min-h-[44px] w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-left text-[14px] text-[#302722] placeholder:text-[#51463F]/60 focus:border-[#302722] focus:outline-none"
                  />
                </div>
              </div>

              {/* City / Shipping Zone selector */}
              <div>
                <p className="mb-1.5 text-[12px] font-medium text-[#302722]">
                  روش و منطقه ارسال
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SHIPPING_ZONES.map((zone) => {
                    const active = shippingZone === zone.id;
                    const free =
                      !zone.payOnDelivery &&
                      Math.max(0, subtotal - discountAmount) >= FREE_SHIPPING_THRESHOLD;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => {
                          setShippingZone(zone.id);
                          if (zone.id === 'tehran') setCity('تهران');
                          else if (zone.id === 'karaj') setCity('کرج');
                        }}
                        aria-pressed={active}
                        className={`rounded-xl border px-3 py-2.5 text-right transition-colors ${
                          active
                            ? 'border-[#302722] bg-[#E9DED2]'
                            : 'border-[#DCCABB] bg-[#F1E8DE] hover:border-[#B9A596]'
                        }`}
                      >
                        <p className="text-[12px] font-semibold text-[#302722]">
                          {zone.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#51463F]">{zone.eta}</p>
                        <p className="tabular-persian mt-1 text-[11px] font-medium text-[#302722]">
                          {zone.payOnDelivery
                            ? 'پس‌کرایه (پرداخت در محل)'
                            : free
                              ? 'رایگان'
                              : formatToman(zone.cost)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="chk-city" className="mb-1 block text-[12px] font-medium text-[#302722]">
                    شهر
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-[14px] text-[#302722] focus:border-[#302722] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="chk-postal" className="mb-1 block text-[12px] font-medium text-[#302722]">
                    کد پستی (اختیاری)
                  </label>
                  <input
                    id="chk-postal"
                    type="text"
                    dir="ltr"
                    autoComplete="postal-code"
                    inputMode="numeric"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="1234567890"
                    className="min-h-[44px] w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-left text-[14px] text-[#302722] placeholder:text-[#51463F]/60 focus:border-[#302722] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="chk-address" className="mb-1 block text-[12px] font-medium text-[#302722]">
                  نشانی کامل
                </label>
                <textarea
                  id="chk-address"
                  rows={2}
                  required
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="خیابان، کوچه، پلاک، واحد"
                  className="w-full resize-none rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 py-2.5 text-[14px] text-[#302722] placeholder:text-[#51463F]/60 focus:border-[#302722] focus:outline-none"
                />
              </div>

              <div>
                <p className="mb-2 text-[13px] font-medium text-[#302722]">
                  روش پرداخت ترجیحی
                </p>
                <div className="space-y-2">
                  {(
                    [
                      {
                        id: 'bank' as const,
                        title: 'درگاه اینترنتی بانکی',
                        sub: `پرداخت یکجا: ${formatToman(total)} (در انتظار اتصال درگاه)`,
                      },
                      {
                        id: 'torobpay' as const,
                        title: 'ترب‌پی (TorobPay)',
                        sub: `۴ قسط ماهانه ${formatToman(installment)} (در انتظار اتصال درگاه)`,
                      },
                      {
                        id: 'digipay' as const,
                        title: 'دیجی‌پی (DigiPay)',
                        sub: `۴ قسط ماهانه ${formatToman(installment)} (در انتظار اتصال درگاه)`,
                      },
                    ]
                  ).map((option) => {
                    const active = paymentMethod === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setPaymentMethod(option.id)}
                        aria-pressed={active}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-right transition-colors ${
                          active
                            ? 'border-[#302722] bg-[#E9DED2]'
                            : 'border-[#DCCABB] bg-[#F1E8DE] hover:border-[#B9A596]'
                        }`}
                      >
                        <div>
                          <p className="text-[13px] font-medium text-[#302722]">
                            {option.title}
                          </p>
                          <p className="tabular-persian mt-0.5 text-[11px] text-[#51463F]">
                            {option.sub}
                          </p>
                        </div>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            active ? 'border-[#302722]' : 'border-[#A99A8B]'
                          }`}
                        >
                          {active && (
                            <span className="h-2.5 w-2.5 rounded-full bg-[#302722]" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <p ref={errorRef} role="alert" aria-live="assertive" className="rounded-xl border border-[#302722]/25 bg-[#E9DED2] px-3.5 py-2.5 text-[12px] font-medium text-[#302722]">
                  {error}
                </p>
              )}

              <div className="space-y-1.5 border-t border-[#DCCABB] pt-3.5 text-[13px]">
                <div className="flex justify-between text-[#51463F]">
                  <span>جمع {toPersianDigits(itemCount)} کالا</span>
                  <span className="tabular-persian">{formatToman(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#302722]">
                    <span>کد تخفیف ({appliedCode?.code})</span>
                    <span className="tabular-persian">-{formatToman(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#51463F]">
                  <span>{selectedZone.label}</span>
                  <span className="tabular-persian">
                    {selectedZone.payOnDelivery
                      ? 'پس‌کرایه'
                      : shippingCost === 0
                        ? 'رایگان'
                        : formatToman(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 text-[15px] font-semibold text-[#302722]">
                  <span>مبلغ قابل پرداخت</span>
                  <span className="tabular-persian">{formatToman(total)}</span>
                </div>
              </div>
            </form>
          )}

          {step === 'submitted' && createdOrder && (
            <div className="space-y-4 py-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <div className="flex flex-col items-center text-center">
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#302722] text-[#F1E8DE]">
                  <CheckCircle2 className="h-6 w-6" strokeWidth={1.5} />
                </span>
                <h3 className="text-[18px] font-semibold text-[#302722]">
                  سفارش با وضعیت «در انتظار پرداخت» ثبت شد
                </h3>
                <p className="mt-1.5 max-w-sm text-[12px] leading-relaxed text-[#51463F]">
                  {gatewayNotice}
                </p>
              </div>

              <div className="print-receipt rounded-xl border border-[#CDB9A8] bg-[#E9DED2]/45 p-4 text-[12px]">
                <div className="hidden border-b border-[#DCCABB] pb-3 mb-3 text-center print:block">
                  <p className="text-[16px] font-semibold">پرند استایل — رسید ثبت سفارش</p>
                  <p className="mt-0.5 text-[11px]">وضعیت: در انتظار فعال‌سازی درگاه و پرداخت</p>
                </div>
                <div className="mb-3 flex items-center justify-between border-b border-[#DCCABB] pb-2">
                  <span className="font-semibold text-[#302722]" dir="ltr">
                    {createdOrder.id}
                  </span>
                  <span className="text-[#51463F]">{createdOrder.createdAtLabel}</span>
                </div>
                <div className="mb-2.5 space-y-0.5 border-b border-[#DCCABB] pb-2.5 text-[11px] text-[#51463F]">
                  <p>
                    <span className="font-medium text-[#302722]">تحویل‌گیرنده: </span>
                    {createdOrder.fullName} — <span dir="ltr">{createdOrder.phone}</span>
                  </p>
                  <p>
                    <span className="font-medium text-[#302722]">نشانی: </span>
                    {createdOrder.city}، {createdOrder.address}
                    {createdOrder.postalCode ? ` (کد پستی: ${createdOrder.postalCode})` : ''}
                  </p>
                </div>
                <div className="space-y-1.5 border-b border-[#DCCABB] pb-2.5 text-[#51463F]">
                  {createdOrder.items.map((entry, idx) => (
                    <div key={`${entry.productId}-${idx}`} className="flex justify-between gap-2">
                      <span className="truncate">
                        {entry.name} (سایز {entry.size} × {toPersianDigits(entry.quantity)})
                      </span>
                      <span className="tabular-persian shrink-0 text-[#302722]">
                        {formatToman(entry.unitPrice * entry.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 space-y-1 text-[#51463F]">
                  {createdOrder.discountAmount > 0 && (
                    <div className="flex justify-between">
                      <span>تخفیف ({createdOrder.discountCode})</span>
                      <span className="tabular-persian">
                        -{formatToman(createdOrder.discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>{createdOrder.shippingLabel}</span>
                    <span className="tabular-persian">
                      {createdOrder.shippingZone === 'tipax'
                        ? 'پس‌کرایه'
                        : createdOrder.shippingCost === 0
                          ? 'رایگان'
                          : formatToman(createdOrder.shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1.5 text-[14px] font-semibold text-[#302722]">
                    <span>جمع کل</span>
                    <span className="tabular-persian">{formatToman(createdOrder.total)}</span>
                  </div>
                  <div className="flex justify-between pt-1 text-[11px]">
                    <span>کد پیگیری سفارش:</span>
                    <span className="font-medium text-[#302722]" dir="ltr">
                      {createdOrder.trackingCode}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#302722] px-5 text-[13px] font-medium text-[#F1E8DE] hover:bg-[#51463F]"
                >
                  <Printer className="h-4 w-4" strokeWidth={1.4} />
                  <span>چاپ رسید</span>
                </button>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="min-h-[46px] flex-1 rounded-full border border-[#CDB9A8] text-[13px] font-medium text-[#302722] hover:bg-[#E9DED2]"
                >
                  بازگشت به فروشگاه
                </button>
              </div>
            </div>
          )}
        </div>

        {step === 'info' && (
          <div className="shrink-0 border-t border-[#DCCABB] bg-[#E9DED2]/55 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting || items.length === 0}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#302722] text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>ثبت سفارش (در انتظار پرداخت)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
