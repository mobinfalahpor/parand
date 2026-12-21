import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, CreditCard, ShieldCheck, X, XCircle } from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD,
  PRODUCTS,
  SHIPPING_COST,
} from '../data/catalog';
import type { CartItem, PaymentMethod } from '../types';
import { formatToman, toPersianDigits } from '../utils/format';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onOrderSuccess: () => void;
}

type CheckoutStep = 'info' | 'gateway' | 'success' | 'cancelled';

export function CheckoutModal({
  isOpen,
  items,
  onClose,
  onOrderSuccess,
}: CheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>('info');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('تهران');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank');
  const [error, setError] = useState<string | null>(null);
  const [orderCode, setOrderCode] = useState('');

  const { subtotal, shippingCost, total, installment, itemCount } = useMemo(() => {
    const sub = items.reduce((sum, item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      return product ? sum + product.price * item.quantity : sum;
    }, 0);
    const ship = sub === 0 || sub >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    const sumTotal = sub + ship;
    return {
      subtotal: sub,
      shippingCost: ship,
      total: sumTotal,
      installment: Math.round(sumTotal / 4),
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    };
  }, [items]);

  if (!isOpen) return null;

  const paymentLabels: Record<PaymentMethod, string> = {
    bank: 'پرداخت اینترنتی بانکی',
    torobpay: 'ترب‌پی (۴ قسطه)',
    digipay: 'دیجی‌پی (۴ قسطه)',
  };

  const resetAndClose = () => {
    setStep('info');
    setError(null);
    onClose();
  };

  const handleGoToGateway = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('لطفاً نام و نام خانوادگی را وارد کنید.');
      return;
    }
    const cleanPhone = phone.replace(/[^\d۰-۹]/g, '');
    if (cleanPhone.length < 10) {
      setError('لطفاً شماره موبایل معتبر وارد کنید.');
      return;
    }
    if (!address.trim()) {
      setError('لطفاً نشانی ارسال را وارد کنید.');
      return;
    }
    setError(null);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    setOrderCode(`PS-1405-${randomSuffix}`);
    setStep('gateway');
  };

  const handleConfirmDemoPayment = () => {
    setStep('success');
    onOrderSuccess();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="تکمیل خرید و درگاه پرداخت آزمایشی"
    >
      <button
        type="button"
        aria-label="بستن"
        onClick={resetAndClose}
        className="animate-fade-in fixed inset-0 bg-[#302722]/55 backdrop-blur-[2px]"
      />

      <div className="animate-sheet-up relative z-10 flex max-h-[92svh] w-full max-w-[540px] flex-col overflow-hidden rounded-t-3xl bg-[#F1E8DE] text-[#302722] sm:rounded-2xl">
        {/* Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#DCCABB] px-5">
          <div className="flex items-center gap-2">
            {step === 'gateway' && (
              <button
                type="button"
                onClick={() => setStep('info')}
                aria-label="بازگشت به اطلاعات ارسال"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#302722] hover:bg-[#E9DED2]"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )}
            <h2 className="text-[16px] font-semibold">
              {step === 'info' && 'اطلاعات ارسال و روش پرداخت'}
              {step === 'gateway' && 'درگاه پرداخت آزمایشی'}
              {step === 'success' && 'رسید سفارش آزمایشی'}
              {step === 'cancelled' && 'پرداخت لغو شد'}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="بستن"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#302722] hover:bg-[#E9DED2]"
          >
            <X className="h-5 w-5" strokeWidth={1.35} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {step === 'info' && (
            <form id="demo-checkout-form" onSubmit={handleGoToGateway} className="space-y-5">
              <div className="rounded-xl border border-[#DCCABB] bg-[#E9DED2]/55 px-4 py-3 text-[12px] leading-relaxed text-[#51463F]">
                این بخش فقط برای تست مسیر خرید است و هیچ مبلغ واقعی از حساب شما کسر نمی‌شود.
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="chk-name" className="mb-1.5 block text-[12px] font-medium text-[#302722]">
                    نام و نام خانوادگی
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="سارا محمدی"
                    className="min-h-[44px] w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-[14px] text-[#302722] placeholder:text-[#A99A8B] focus:border-[#302722] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="chk-phone" className="mb-1.5 block text-[12px] font-medium text-[#302722]">
                    شماره موبایل
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    dir="ltr"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    className="min-h-[44px] w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-left text-[14px] text-[#302722] placeholder:text-[#A99A8B] focus:border-[#302722] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="chk-city" className="mb-1.5 block text-[12px] font-medium text-[#302722]">
                    شهر
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-[14px] text-[#302722] focus:border-[#302722] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="chk-postal" className="mb-1.5 block text-[12px] font-medium text-[#302722]">
                    کد پستی (اختیاری)
                  </label>
                  <input
                    id="chk-postal"
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="1234567890"
                    className="min-h-[44px] w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-left text-[14px] text-[#302722] placeholder:text-[#A99A8B] focus:border-[#302722] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="chk-address" className="mb-1.5 block text-[12px] font-medium text-[#302722]">
                  نشانی کامل
                </label>
                <textarea
                  id="chk-address"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="خیابان، کوچه، پلاک، واحد"
                  className="w-full resize-none rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 py-2.5 text-[14px] text-[#302722] placeholder:text-[#A99A8B] focus:border-[#302722] focus:outline-none"
                />
              </div>

              {/* Payment method selector */}
              <div>
                <p className="mb-2.5 text-[13px] font-medium text-[#302722]">
                  انتخاب روش پرداخت
                </p>
                <div className="space-y-2">
                  {(
                    [
                      {
                        id: 'bank' as const,
                        title: 'پرداخت اینترنتی بانکی',
                        sub: `پرداخت یکجا: ${formatToman(total)}`,
                      },
                      {
                        id: 'torobpay' as const,
                        title: 'ترب‌پی (TorobPay) · آزمایشی',
                        sub: `۴ قسط ماهانه ${formatToman(installment)}`,
                      },
                      {
                        id: 'digipay' as const,
                        title: 'دیجی‌پی (DigiPay) · آزمایشی',
                        sub: `۴ قسط ماهانه ${formatToman(installment)}`,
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
                          <p className="text-[14px] font-medium text-[#302722]">
                            {option.title}
                          </p>
                          <p className="tabular-persian mt-0.5 text-[12px] text-[#51463F]">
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
                <p role="alert" className="text-[12px] font-medium text-[#302722]">
                  {error}
                </p>
              )}

              {/* Totals */}
              <div className="space-y-1.5 border-t border-[#DCCABB] pt-4 text-[13px]">
                <div className="flex justify-between text-[#51463F]">
                  <span>جمع {toPersianDigits(itemCount)} کالا</span>
                  <span className="tabular-persian">{formatToman(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#51463F]">
                  <span>ارسال</span>
                  <span className="tabular-persian">
                    {shippingCost === 0 ? 'رایگان' : formatToman(shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 text-[15px] font-semibold text-[#302722]">
                  <span>مبلغ نهایی</span>
                  <span className="tabular-persian">{formatToman(total)}</span>
                </div>
              </div>
            </form>
          )}

          {step === 'gateway' && (
            <div className="space-y-5 py-2">
              <div className="flex items-center justify-between rounded-2xl border border-[#CDB9A8] bg-[#E9DED2]/70 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#302722] text-[#F1E8DE]">
                    <CreditCard className="h-5 w-5" strokeWidth={1.4} />
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-[#302722]">
                      {paymentLabels[paymentMethod]}
                    </p>
                    <p className="text-[12px] text-[#51463F]">
                      شبیه‌سازی درگاه پرداخت (بدون ورود اطلاعات کارت)
                    </p>
                  </div>
                </div>
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#51463F]" strokeWidth={1.4} />
              </div>

              <dl className="divide-y divide-[#DCCABB] rounded-xl border border-[#DCCABB] bg-[#E9DED2]/40 px-4 text-[13px]">
                <div className="flex justify-between py-3">
                  <dt className="text-[#51463F]">پذیرنده</dt>
                  <dd className="font-medium text-[#302722]">پرند استایل</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#51463F]">نام خریدار</dt>
                  <dd className="font-medium text-[#302722]">{fullName}</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#51463F]">شماره پیگیری فرضی</dt>
                  <dd className="tabular-persian font-medium text-[#302722]" dir="ltr">
                    {orderCode}
                  </dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[#51463F]">
                    {paymentMethod === 'bank' ? 'مبلغ پرداخت' : 'قسط اول (از ۴ قسط)'}
                  </dt>
                  <dd className="tabular-persian text-[15px] font-semibold text-[#302722]">
                    {formatToman(paymentMethod === 'bank' ? total : installment)}
                  </dd>
                </div>
              </dl>

              <p className="text-center text-[12px] leading-relaxed text-[#51463F]">
                برای تست صفحه موفقیت یا لغو سفارش، یکی از گزینه‌های زیر را انتخاب کنید.
              </p>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={handleConfirmDemoPayment}
                  className="min-h-[48px] flex-1 rounded-full bg-[#302722] text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F]"
                >
                  تایید پرداخت آزمایشی
                </button>
                <button
                  type="button"
                  onClick={() => setStep('cancelled')}
                  className="min-h-[48px] flex-1 rounded-full border border-[#CDB9A8] bg-transparent text-[14px] font-medium text-[#302722] transition-colors hover:bg-[#E9DED2]"
                >
                  انصراف
                </button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="flex flex-col items-center py-6 text-center">
              <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#302722] text-[#F1E8DE]">
                <CheckCircle2 className="h-7 w-7" strokeWidth={1.5} />
              </span>
              <h3 className="text-[19px] font-semibold text-[#302722]">
                سفارش آزمایشی ثبت شد
              </h3>
              <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-[#51463F]">
                کد پیگیری فرضی شما برای {fullName} با روش «{paymentLabels[paymentMethod]}» ثبت شد.
              </p>
              <div className="mt-5 w-full rounded-xl border border-[#DCCABB] bg-[#E9DED2]/55 px-4 py-3 text-[13px]">
                <span className="text-[#51463F]">کد پیگیری: </span>
                <span className="tabular-persian font-semibold text-[#302722]" dir="ltr">
                  {orderCode}
                </span>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="mt-7 min-h-[48px] w-full rounded-full bg-[#302722] text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F]"
              >
                بازگشت به فروشگاه
              </button>
            </div>
          )}

          {step === 'cancelled' && (
            <div className="flex flex-col items-center py-6 text-center">
              <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#CDB9A8] bg-[#E9DED2] text-[#302722]">
                <XCircle className="h-7 w-7" strokeWidth={1.4} />
              </span>
              <h3 className="text-[18px] font-semibold text-[#302722]">
                پرداخت آزمایشی لغو شد
              </h3>
              <p className="mt-2 text-[13px] text-[#51463F]">
                اقلام سبد خرید شما همچنان باقی مانده‌اند.
              </p>
              <div className="mt-7 flex w-full gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('gateway')}
                  className="min-h-[48px] flex-1 rounded-full bg-[#302722] text-[14px] font-medium text-[#F1E8DE]"
                >
                  تلاش دوباره
                </button>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="min-h-[48px] flex-1 rounded-full border border-[#CDB9A8] text-[14px] font-medium text-[#302722]"
                >
                  بستن
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky submit button for Step 1 */}
        {step === 'info' && (
          <div className="shrink-0 border-t border-[#DCCABB] bg-[#E9DED2]/55 px-5 py-4 sm:px-6">
            <button
              type="submit"
              form="demo-checkout-form"
              className="min-h-[48px] w-full rounded-full bg-[#302722] text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] active:scale-[0.99]"
            >
              ورود به درگاه پرداخت آزمایشی
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
