import { useState } from 'react';
import { Bell, LogOut, MapPin, Package, Plus, Trash2, X } from 'lucide-react';
import { SHIPPING_ZONES } from '../data/catalog';
import type {
  OrderRecord,
  OrderStatus,
  RestockAlert,
  SavedAddress,
  ShippingMethodId,
  UserAccount,
} from '../types';
import { formatToman, toPersianDigits } from '../utils/format';

interface AccountModalProps {
  isOpen: boolean;
  initialTab?: 'orders' | 'addresses' | 'alerts';
  account: UserAccount | null;
  orders: OrderRecord[];
  addresses: SavedAddress[];
  restockAlerts: RestockAlert[];
  onClose: () => void;
  onLogin: (account: UserAccount) => void;
  onLogout: () => void;
  onAddAddress: (addr: SavedAddress) => void;
  onRemoveAddress: (id: string) => void;
  onRemoveAlert: (id: string) => void;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  preparing: 'در حال آماده‌سازی',
  shipped: 'تحویل به پست / ارسال‌شده',
  delivered: 'تحویل داده‌شده',
};

export function AccountModal({
  isOpen,
  initialTab = 'orders',
  account,
  orders,
  addresses,
  restockAlerts,
  onClose,
  onLogin,
  onLogout,
  onAddAddress,
  onRemoveAddress,
  onRemoveAlert,
}: AccountModalProps) {
  const [tab, setTab] = useState<'orders' | 'addresses' | 'alerts'>(initialTab);
  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [otpSent, setOtpSent] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [trackingQuery, setTrackingQuery] = useState('');

  // New address state
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [addrLabel, setAddrLabel] = useState('منزل');
  const [addrCity, setAddrCity] = useState('تهران');
  const [addrZone, setAddrZone] = useState<ShippingMethodId>('tehran');
  const [addrText, setAddrText] = useState('');
  const [addrPostal, setAddrPostal] = useState('');

  if (!isOpen) return null;

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phoneInput.replace(/[^\d۰-۹]/g, '');
    if (cleaned.length < 10) {
      setAuthError('لطفاً شماره موبایل معتبر وارد کنید.');
      return;
    }
    setAuthError(null);
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setOtpSent(code);
    setOtpInput(code);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent || otpInput.trim() !== otpSent) {
      setAuthError('کد تایید واردشده صحیح نیست.');
      return;
    }
    setAuthError(null);
    onLogin({
      phone: phoneInput.trim(),
      fullName: nameInput.trim() || 'کاربر پرند استایل',
      isLoggedIn: true,
    });
    setOtpSent(null);
    setOtpInput('');
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrText.trim()) return;
    onAddAddress({
      id: `addr-${Date.now()}`,
      label: addrLabel.trim() || 'آدرس',
      fullName: account?.fullName || 'کاربر پرند استایل',
      phone: account?.phone || '',
      city: addrCity.trim() || 'تهران',
      shippingZone: addrZone,
      address: addrText.trim(),
      postalCode: addrPostal.trim(),
    });
    setAddrText('');
    setAddrPostal('');
    setShowAddAddr(false);
  };

  const filteredOrders = trackingQuery.trim()
    ? orders.filter(
        (o) =>
          o.id.toLowerCase().includes(trackingQuery.trim().toLowerCase()) ||
          o.trackingCode.toLowerCase().includes(trackingQuery.trim().toLowerCase()) ||
          o.phone.includes(trackingQuery.trim())
      )
    : orders;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="حساب کاربری و پیگیری سفارش"
    >
      <button
        type="button"
        aria-label="بستن"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 bg-[#302722]/50 backdrop-blur-[2px]"
      />

      <div className="animate-sheet-up relative z-10 flex max-h-[92svh] w-full max-w-[580px] flex-col overflow-hidden rounded-t-3xl bg-[#F1E8DE] text-[#302722] sm:rounded-2xl">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#DCCABB] px-5">
          <h2 className="text-[16px] font-semibold">
            {account?.isLoggedIn ? `حساب کاربری · ${account.fullName}` : 'ورود / پیگیری سفارش'}
          </h2>
          <div className="flex items-center gap-1">
            {account?.isLoggedIn && (
              <button
                type="button"
                onClick={onLogout}
                aria-label="خروج از حساب"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#51463F] hover:bg-[#E9DED2] hover:text-[#302722]"
              >
                <LogOut className="h-[18px] w-[18px]" strokeWidth={1.35} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#302722] hover:bg-[#E9DED2]"
            >
              <X className="h-5 w-5" strokeWidth={1.35} />
            </button>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="flex shrink-0 border-b border-[#DCCABB] bg-[#E9DED2]/55 px-4">
          {[
            { id: 'orders' as const, label: 'سفارش‌ها و پیگیری', icon: Package },
            { id: 'addresses' as const, label: 'آدرس‌ها', icon: MapPin },
            { id: 'alerts' as const, label: 'اطلاع موجودی', icon: Bell },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap px-2 py-3 text-[12px] font-medium transition-colors sm:text-[13px] ${
                  active ? 'text-[#302722]' : 'text-[#51463F] hover:text-[#302722]'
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
          {/* Login box if not signed in (except users can still track orders right below!) */}
          {!account?.isLoggedIn && (
            <div className="mb-6 rounded-2xl border border-[#CDB9A8] bg-[#E9DED2]/50 p-4">
              <p className="text-[13px] font-semibold text-[#302722]">
                ورود با شماره موبایل (آزمایشی)
              </p>
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="mt-3 space-y-2.5">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="نام و نام خانوادگی"
                      className="min-h-[42px] rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-[13px] text-[#302722] placeholder:text-[#A99A8B] focus:border-[#302722] focus:outline-none"
                    />
                    <input
                      type="tel"
                      dir="ltr"
                      inputMode="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="09123456789"
                      className="min-h-[42px] rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-left text-[13px] text-[#302722] placeholder:text-[#A99A8B] focus:border-[#302722] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-[42px] w-full rounded-full bg-[#302722] text-[13px] font-medium text-[#F1E8DE] hover:bg-[#51463F]"
                  >
                    دریافت کد تایید (آزمایشی)
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="mt-3 space-y-2.5">
                  <p className="text-[12px] text-[#51463F]">
                    کد تایید آزمایشی برای{' '}
                    <span dir="ltr" className="font-medium text-[#302722]">
                      {phoneInput}
                    </span>
                    :{' '}
                    <strong className="font-semibold text-[#302722]" dir="ltr">
                      {otpSent}
                    </strong>
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="کد ۴ رقمی"
                      className="min-h-[42px] flex-1 rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-center text-[14px] tracking-[0.3em] text-[#302722] focus:border-[#302722] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] whitespace-nowrap rounded-full bg-[#302722] px-6 text-[13px] font-medium text-[#F1E8DE]"
                    >
                      تایید و ورود
                    </button>
                  </div>
                </form>
              )}
              {authError && (
                <p className="mt-2 text-[12px] font-medium text-[#302722]">{authError}</p>
              )}
            </div>
          )}

          {/* TAB: Orders & Tracking */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div>
                <input
                  type="search"
                  value={trackingQuery}
                  onChange={(e) => setTrackingQuery(e.target.value)}
                  placeholder="جستجو با شماره سفارش، کد رهگیری یا شماره موبایل..."
                  className="min-h-[42px] w-full rounded-full border border-[#CDB9A8] bg-[#E9DED2]/45 px-4 text-[13px] text-[#302722] placeholder:text-[#A99A8B] focus:border-[#302722] focus:bg-[#F1E8DE] focus:outline-none"
                />
              </div>

              {filteredOrders.length === 0 ? (
                <p className="py-10 text-center text-[13px] text-[#51463F]">
                  هنوز سفارشی ثبت نشده است.
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border border-[#DCCABB] bg-[#E9DED2]/45 p-4 text-[13px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCCABB] pb-2.5">
                        <div>
                          <span className="font-semibold text-[#302722]" dir="ltr">
                            {order.id}
                          </span>
                          <span className="mx-2 text-[#A99A8B]">·</span>
                          <span className="text-[12px] text-[#51463F]">
                            {order.createdAt}
                          </span>
                        </div>
                        <span className="text-[12px] font-medium text-[#302722]">
                          {STATUS_LABELS[order.status]}
                        </span>
                      </div>

                      <div className="mt-2.5 space-y-1 text-[12px] text-[#51463F]">
                        {order.items.map((entry, idx) => (
                          <div key={`${order.id}-${idx}`} className="flex justify-between gap-2">
                            <span className="truncate">
                              {entry.name} (سایز {entry.size} × {toPersianDigits(entry.quantity)})
                            </span>
                            <span className="tabular-persian shrink-0 text-[#302722]">
                              {formatToman(entry.unitPrice * entry.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCCABB] pt-2.5 text-[12px]">
                        <span className="text-[#51463F]">
                          کد رهگیری:{' '}
                          <span className="font-medium text-[#302722]" dir="ltr">
                            {order.trackingCode}
                          </span>
                        </span>
                        <span className="tabular-persian text-[13px] font-semibold text-[#302722]">
                          {formatToman(order.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: Saved Addresses */}
          {tab === 'addresses' && (
            <div className="space-y-3">
              {!showAddAddr && (
                <button
                  type="button"
                  onClick={() => setShowAddAddr(true)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#B9A596] text-[13px] font-medium text-[#302722] hover:bg-[#E9DED2]/55"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                  <span>افزودن آدرس جدید</span>
                </button>
              )}

              {showAddAddr && (
                <form
                  onSubmit={handleSaveAddress}
                  className="space-y-2.5 rounded-xl border border-[#CDB9A8] bg-[#E9DED2]/55 p-4"
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="عنوان (مثلاً منزل)"
                      className="min-h-[40px] rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[13px]"
                    />
                    <input
                      type="text"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="شهر"
                      className="min-h-[40px] rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[13px]"
                    />
                  </div>
                  <select
                    value={addrZone}
                    onChange={(e) => setAddrZone(e.target.value as ShippingMethodId)}
                    className="min-h-[40px] w-full rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[13px]"
                  >
                    {SHIPPING_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label}
                      </option>
                    ))}
                  </select>
                  <textarea
                    rows={2}
                    required
                    value={addrText}
                    onChange={(e) => setAddrText(e.target.value)}
                    placeholder="نشانی کامل"
                    className="w-full resize-none rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 py-2 text-[13px]"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    value={addrPostal}
                    onChange={(e) => setAddrPostal(e.target.value)}
                    placeholder="کد پستی"
                    className="min-h-[40px] w-full rounded-lg border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-left text-[13px]"
                  />
                  <div className="flex gap-2 pt-1">
                    <button
                      type="submit"
                      className="min-h-[40px] flex-1 rounded-full bg-[#302722] text-[12px] font-medium text-[#F1E8DE]"
                    >
                      ذخیره آدرس
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddAddr(false)}
                      className="min-h-[40px] rounded-full border border-[#CDB9A8] px-4 text-[12px] text-[#302722]"
                    >
                      انصراف
                    </button>
                  </div>
                </form>
              )}

              {addresses.length === 0 ? (
                <p className="py-6 text-center text-[13px] text-[#51463F]">
                  هنوز آدرسی ذخیره نکرده‌اید.
                </p>
              ) : (
                addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#DCCABB] bg-[#E9DED2]/45 p-3.5 text-[13px]"
                  >
                    <div>
                      <p className="font-semibold text-[#302722]">
                        {addr.label} · {addr.city}
                      </p>
                      <p className="mt-1 text-[12px] text-[#51463F]">{addr.address}</p>
                      {addr.postalCode && (
                        <p className="mt-0.5 text-[11px] text-[#A99A8B]" dir="ltr">
                          {addr.postalCode}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveAddress(addr.id)}
                      aria-label="حذف آدرس"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#A99A8B] hover:bg-[#E9DED2] hover:text-[#302722]"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.35} />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: Restock Alerts */}
          {tab === 'alerts' && (
            <div className="space-y-2.5">
              {restockAlerts.length === 0 ? (
                <p className="py-10 text-center text-[13px] text-[#51463F]">
                  هنوز درخواست اطلاع‌رسانی موجودی ثبت نکرده‌اید.
                </p>
              ) : (
                restockAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#DCCABB] bg-[#E9DED2]/45 p-3.5 text-[13px]"
                  >
                    <div>
                      <p className="font-medium text-[#302722]">
                        {alert.productName} (سایز {alert.size})
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#51463F]" dir="ltr">
                        {alert.contact}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveAlert(alert.id)}
                      aria-label="حذف درخواست"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#A99A8B] hover:bg-[#E9DED2] hover:text-[#302722]"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.35} />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
