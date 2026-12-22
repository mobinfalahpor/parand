import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Ruler,
  Share2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { isTopDialogElement, useDialogFocus } from '../hooks/useDialogFocus';
import type { Product, ProductGalleryItem, ProductSize, StoreSettings } from '../types';
import { formatToman, toLatinDigits, toPersianDigits } from '../utils/format';
import { getResponsiveWebp } from '../utils/responsiveImages';

interface ProductQuickViewProps {
  product: Product | null;
  similarProducts: Product[];
  settings: StoreSettings;
  isWishlisted: boolean;
  showWishlist?: boolean;
  showSimilarProducts?: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, size: ProductSize, colorName: string) => void;
  onOpenSizeGuide: () => void;
  onOpenSupport: () => void;
  onSubscribeRestock: (product: Product, size: ProductSize, contact: string) => void;
  onShareProduct: (product: Product) => void;
}

export function ProductQuickView({
  product,
  similarProducts,
  settings,
  isWishlisted,
  showWishlist = true,
  showSimilarProducts = true,
  onClose,
  onSelectProduct,
  onToggleWishlist,
  onAddToCart,
  onOpenSizeGuide,
  onOpenSupport,
  onSubscribeRestock,
  onShareProduct,
}: ProductQuickViewProps) {
  const [selectedSize, setSelectedSize] = useState<ProductSize>('۳۸');
  const [selectedColor, setSelectedColor] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [restockContact, setRestockContact] = useState('');
  const [restockError, setRestockError] = useState<string | null>(null);
  const [restockDone, setRestockDone] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const touchStartX = useRef<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useDialogFocus<HTMLDivElement>(Boolean(product));

  useEffect(() => {
    if (!product) return;
    const firstAvailableSize =
      product.sizes.find((s) => (product.stock[s] ?? 0) > 0) ?? product.sizes[0];
    setSelectedSize(firstAvailableSize);
    setSelectedColor(product.colors?.[0]?.name ?? product.colorName);
    setActiveImageIdx(0);
    setIsZoomed(false);
    setZoomOrigin({ x: 50, y: 50 });
    setRestockContact('');
    setRestockError(null);
    setRestockDone(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [product]);

  useEffect(() => {
    setIsZoomed(false);
    setZoomOrigin({ x: 50, y: 50 });
  }, [activeImageIdx]);

  const galleryCount =
    product?.gallery && product.gallery.length > 0 ? product.gallery.length : 1;

  useEffect(() => {
    if (!product || galleryCount <= 1) return;
    const handleKey = (e: KeyboardEvent) => {
      if (!isTopDialogElement(dialogRef.current)) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        setActiveImageIdx((prev) => (prev - 1 + galleryCount) % galleryCount);
      } else if (e.key === 'ArrowLeft') {
        setActiveImageIdx((prev) => (prev + 1) % galleryCount);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, galleryCount, dialogRef]);

  if (!product) return null;

  const images: ProductGalleryItem[] =
    product.gallery && product.gallery.length > 0
      ? product.gallery.map((item) =>
          typeof item === 'string'
            ? { src: item, label: 'نمای روبه‌رو', focusClass: product.imageFocusClass }
            : item
        )
      : [{ src: product.image, label: 'نمای روبه‌رو', focusClass: product.imageFocusClass }];

  const safeIdx = activeImageIdx < images.length ? activeImageIdx : 0;
  const activeSlide = images[safeIdx];

  const colorOptions =
    product.colors && product.colors.length > 0
      ? product.colors
      : [{ name: product.colorName, hex: '#CDB9A8' }];

  const activeStock = product.available ? (product.stock[selectedSize] ?? 0) : 0;
  const totalStock = product.available
    ? product.sizes.reduce((sum, s) => sum + (product.stock[s] ?? 0), 0)
    : 0;
  const isSizeOutOfStock = activeStock <= 0 || totalStock <= 0;
  const hasDiscount =
    typeof product.compareAtPrice === 'number' &&
    product.compareAtPrice > product.price;
  const installment = Math.round(product.price / 4);
  const exchangeText = product.exchangeNote || settings.exchangePolicy;

  const goToPrev = () => {
    setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToNext = () => {
    setActiveImageIdx((prev) => (prev + 1) % images.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isZoomed) return;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isZoomed || touchStartX.current === null || images.length <= 1) {
      touchStartX.current = null;
      return;
    }
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      // RTL gallery: right arrow = prev, left arrow = next
      if (delta > 0) goToPrev();
      else goToNext();
    }
    touchStartX.current = null;
  };

  const updateZoomPoint = (clientX: number, clientY: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleSelectColor = (colorName: string, colorImage?: string) => {
    setSelectedColor(colorName);
    const matchIdx = colorImage
      ? images.findIndex((slide) => slide.src === colorImage || slide.colorName === colorName)
      : images.findIndex((slide) => slide.colorName === colorName);
    if (matchIdx >= 0) {
      setActiveImageIdx(matchIdx);
    }
  };

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = toLatinDigits(restockContact).trim();
    const isPhone = /^09\d{9}$/.test(trimmed.replace(/[\s-]/g, ''));
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!isPhone && !isEmail) {
      setRestockError('لطفاً شماره موبایل معتبر (09...) یا ایمیل وارد کنید.');
      return;
    }
    setRestockError(null);
    onSubscribeRestock(product, selectedSize, trimmed);
    setRestockDone(true);
  };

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

      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-sheet-up relative z-10 flex max-h-[92svh] w-full max-w-[900px] flex-col overflow-hidden rounded-t-3xl bg-[#F1E8DE] text-[#302722] outline-none sm:rounded-2xl"
      >
        <div className="flex shrink-0 justify-center pt-2.5 pb-1 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-[#CDB9A8]" aria-hidden="true" />
        </div>

        {/* Top action buttons — vertically aligned with mobile zoom toggle below drag handle */}
        <div className="absolute left-3 top-[30px] z-20 flex items-center gap-1.5 sm:top-3">
          <button
            type="button"
            onClick={() => onShareProduct(product)}
            aria-label="کپی لینک محصول"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1E8DE]/85 text-[#302722] backdrop-blur-sm transition-colors hover:bg-[#E9DED2]"
          >
            <Share2 className="h-[18px] w-[18px]" strokeWidth={1.35} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1E8DE]/85 text-[#302722] backdrop-blur-sm transition-colors hover:bg-[#E9DED2]"
          >
            <X className="h-5 w-5" strokeWidth={1.35} />
          </button>
        </div>

        <div
          ref={scrollContainerRef}
          className="flex flex-1 flex-col overflow-y-auto overscroll-contain sm:flex-row sm:overflow-hidden"
        >
          {/* Multi-angle same-garment gallery (uncropped on mobile) */}
          <div className="flex w-full shrink-0 flex-col bg-[#E9DED2] sm:w-[48%]">
            <div
              className={`relative aspect-[3/4] max-h-[60svh] w-full overflow-hidden bg-[#E9DED2] sm:aspect-auto sm:h-full sm:max-h-none sm:min-h-[480px] sm:flex-1 ${
                isZoomed ? 'cursor-zoom-out touch-none' : 'cursor-zoom-in'
              }`}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onTouchMove={(e) => {
                if (!isZoomed) return;
                const touch = e.touches[0];
                if (touch) updateZoomPoint(touch.clientX, touch.clientY, e.currentTarget);
              }}
              onMouseMove={(e) => {
                if (!isZoomed) return;
                updateZoomPoint(e.clientX, e.clientY, e.currentTarget);
              }}
              onClick={(e) => {
                if (!isZoomed) {
                  updateZoomPoint(e.clientX, e.clientY, e.currentTarget);
                  setIsZoomed(true);
                } else {
                  setIsZoomed(false);
                }
              }}
            >
              {(() => {
                const webp = getResponsiveWebp(activeSlide.src);
                const imgEl = (
                  <img
                    key={`${product.id}-${safeIdx}-${activeSlide.src}`}
                    src={activeSlide.src}
                    alt={`${product.name} — ${activeSlide.label}`}
                    width={webp?.width ?? 896}
                    height={webp?.height ?? 1200}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    style={
                      isZoomed
                        ? {
                            transform: 'scale(2)',
                            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                          }
                        : undefined
                    }
                    className={`animate-fade-in h-full w-full transition-transform duration-200 ${
                      activeSlide.focusClass?.includes('scale-')
                        ? `object-cover ${activeSlide.focusClass}`
                        : 'object-contain object-center'
                    }`}
                  />
                );
                return webp ? (
                  <picture className="block h-full w-full">
                    <source
                      type="image/webp"
                      srcSet={webp.webpSrcSet}
                      sizes="(max-width: 639px) 100vw, 432px"
                    />
                    {imgEl}
                  </picture>
                ) : (
                  imgEl
                );
              })()}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsZoomed((prev) => !prev);
                }}
                aria-label={isZoomed ? 'خروج از بزرگ‌نمایی' : 'بزرگ‌نمایی تصویر'}
                aria-pressed={isZoomed}
                className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F1E8DE]/85 text-[#302722] backdrop-blur-sm transition-colors hover:bg-[#F1E8DE]"
              >
                {isZoomed ? (
                  <ZoomOut className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <ZoomIn className="h-4 w-4" strokeWidth={1.5} />
                )}
              </button>

              {images.length > 1 && !isZoomed && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goToPrev();
                    }}
                    aria-label="تصویر قبلی"
                    className="absolute right-2.5 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#F1E8DE]/85 text-[#302722] backdrop-blur-sm transition-colors hover:bg-[#F1E8DE]"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goToNext();
                    }}
                    aria-label="تصویر بعدی"
                    className="absolute left-2.5 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#F1E8DE]/85 text-[#302722] backdrop-blur-sm transition-colors hover:bg-[#F1E8DE]"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </>
              )}

              <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#302722]/75 px-3 py-1 text-[11px] font-medium text-[#F1E8DE] backdrop-blur-sm">
                  {activeSlide.label}
                </span>
                {images.length > 1 && (
                  <span className="tabular-persian rounded-full bg-[#F1E8DE]/88 px-2.5 py-1 text-[11px] font-medium text-[#302722] backdrop-blur-sm">
                    {toPersianDigits(safeIdx + 1)} / {toPersianDigits(images.length)}
                  </span>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex items-start justify-center gap-2 overflow-x-auto border-t border-[#DCCABB] bg-[#E9DED2]/95 px-3 py-2.5">
                {images.map((item, idx) => {
                  const active = idx === safeIdx;
                  return (
                    <button
                      key={`${product.id}-img-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveImageIdx(idx);
                        if (item.colorName) setSelectedColor(item.colorName);
                      }}
                      aria-label={`نمایش ${item.label}`}
                      aria-current={active ? 'true' : undefined}
                      className="flex w-14 shrink-0 flex-col items-center gap-1"
                    >
                      <span
                        className={`block h-14 w-12 overflow-hidden rounded-lg border transition-colors ${
                          active
                            ? 'border-[#302722]'
                            : 'border-[#CDB9A8] opacity-70 hover:opacity-100'
                        }`}
                      >
                        {(() => {
                          const webp = getResponsiveWebp(item.src);
                          const imgEl = (
                            <img
                              src={item.src}
                              alt=""
                              width={webp?.width ?? 896}
                              height={webp?.height ?? 1200}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className={`h-full w-full object-cover ${item.focusClass ?? 'object-center'}`}
                            />
                          );
                          return webp ? (
                            <picture className="block h-full w-full">
                              <source
                                type="image/webp"
                                srcSet={webp.webpSrcSet}
                                sizes="48px"
                              />
                              {imgEl}
                            </picture>
                          ) : (
                            imgEl
                          );
                        })()}
                      </span>
                      <span
                        className={`line-clamp-1 w-full text-center text-[10px] leading-tight ${
                          active ? 'font-medium text-[#302722]' : 'text-[#51463F]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="flex flex-1 flex-col justify-between px-6 py-5 sm:overflow-y-auto sm:p-7">
            <div>
              <p className="text-[12px] text-[#51463F]">
                {product.categoryLabel}
                <span aria-hidden="true" className="mx-1.5 text-[#A99A8B]">
                  ·
                </span>
                {selectedColor}
              </p>
              <h2 className="mt-1 text-[21px] font-semibold leading-snug text-[#302722]">
                {product.name}
              </h2>

              <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                <p className="tabular-persian text-[18px] font-semibold text-[#302722]">
                  {formatToman(product.price)}
                </p>
                {hasDiscount && (
                  <p className="tabular-persian text-[13px] text-[#51463F]/80 line-through">
                    {formatToman(product.compareAtPrice!)}
                  </p>
                )}
              </div>

              <p className="tabular-persian mt-1 text-[12px] text-[#51463F]">
                پرداخت قسطی با ترب‌پی و دیجی‌پی: ۴ قسط ماهانه {formatToman(installment)} (در انتظار اتصال درگاه)
              </p>

              <p className="mt-3.5 text-[13px] leading-relaxed text-[#51463F]">
                {product.description}
              </p>

              <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5 border-t border-[#DCCABB] pt-3.5 text-[12px] sm:grid-cols-3">
                <div>
                  <dt className="text-[#51463F]">رنگ</dt>
                  <dd className="mt-0.5 font-medium text-[#302722]">{selectedColor}</dd>
                </div>
                <div>
                  <dt className="text-[#51463F]">قد کار</dt>
                  <dd className="tabular-persian mt-0.5 font-medium text-[#302722]">
                    {product.lengthInfo}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#51463F]">فرم تن‌خور</dt>
                  <dd className="mt-0.5 font-medium text-[#302722]">{product.fitInfo}</dd>
                </div>
                {product.fabric && (
                  <div className="col-span-2 sm:col-span-3">
                    <dt className="text-[#51463F]">جنس پارچه</dt>
                    <dd className="mt-0.5 font-medium text-[#302722]">{product.fabric}</dd>
                  </div>
                )}
              </dl>

              {product.features && product.features.length > 0 && (
                <div className="mt-4 border-t border-[#DCCABB] pt-3.5">
                  <p className="mb-1.5 text-[12px] font-medium text-[#302722]">ویژگی‌ها</p>
                  <ul className="list-disc space-y-1 pr-4 text-[12px] text-[#51463F]">
                    {product.features.map((feat, i) => (
                      <li key={i}>{feat}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Color selector */}
              {colorOptions.length > 0 && (
                <div className="mt-4">
                  <span className="mb-2 block text-[12px] font-medium text-[#302722]">
                    انتخاب رنگ
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {colorOptions.map((c) => {
                      const active = selectedColor === c.name;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => handleSelectColor(c.name, c.image)}
                          aria-pressed={active}
                          className={`inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3 py-1 text-[12px] transition-colors ${
                            active
                              ? 'border-[#302722] bg-[#E9DED2] font-medium text-[#302722]'
                              : 'border-[#DCCABB] text-[#51463F] hover:border-[#B9A596]'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-[#302722]/20"
                            style={{ backgroundColor: c.hex }}
                            aria-hidden="true"
                          />
                          <span>{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size selector with live stock */}
              <div className="mt-5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                  <span className="text-[13px] font-medium text-[#302722]">
                    انتخاب سایز
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onOpenSupport}
                      className="inline-flex items-center gap-1 text-[12px] text-[#51463F] transition-colors hover:text-[#302722]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.35} />
                      <span>سوال درباره سایز</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenSizeGuide}
                      className="inline-flex items-center gap-1 text-[12px] text-[#51463F] underline underline-offset-4 transition-colors hover:text-[#302722]"
                    >
                      <Ruler className="h-3.5 w-3.5" strokeWidth={1.35} />
                      <span>راهنمای اندازه‌گیری</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {product.sizes.map((size) => {
                    const qty = product.available ? (product.stock[size] ?? 0) : 0;
                    const out = qty <= 0;
                    const isActive = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size);
                          setRestockDone(false);
                        }}
                        aria-pressed={isActive}
                        className={`tabular-persian relative flex min-h-[46px] flex-col items-center justify-center rounded-xl border text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722] ${
                          isActive
                            ? 'border-[#302722] bg-[#302722] text-[#F1E8DE]'
                            : out
                              ? 'border-[#DCCABB] bg-[#E9DED2]/30 text-[#51463F]/65'
                              : 'border-[#CDB9A8] bg-[#E9DED2]/40 text-[#302722] hover:border-[#302722]'
                        }`}
                      >
                        <span className={out && !isActive ? 'line-through' : ''}>{size}</span>
                        {out && (
                          <span className={`text-[10px] font-normal ${isActive ? 'text-[#E9DED2]' : 'text-[#51463F]/75'}`}>
                            ناموجود
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <p className="tabular-persian mt-2 text-[12px] text-[#51463F]">
                  {isSizeOutOfStock
                    ? `سایز ${selectedSize} در حال حاضر موجود نیست.`
                    : activeStock <= 2
                      ? `موجودی محدود: ${toPersianDigits(activeStock)} عدد از سایز ${selectedSize} باقی مانده است.`
                      : `موجود (${toPersianDigits(activeStock)} عدد)`}
                </p>
              </div>

              {/* Exchange & return policy */}
              <div className="mt-4 rounded-xl border border-[#DCCABB] bg-[#E9DED2]/45 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#51463F]">
                <strong className="font-medium text-[#302722]">شرایط تعویض و مرجوعی: </strong>
                {exchangeText}
              </div>
            </div>

            {/* CTA or Back-in-Stock alert */}
            {isSizeOutOfStock ? (
              <div className="mt-5 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled
                    className="min-h-[46px] flex-1 cursor-not-allowed rounded-full bg-[#CDB9A8] text-[13px] font-medium text-[#51463F]"
                  >
                    ناموجود
                  </button>
                  {showWishlist && (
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
                  )}
                </div>
                <div className="rounded-xl border border-[#CDB9A8] bg-[#E9DED2]/60 p-3.5">
                  {restockDone ? (
                    <p className="flex items-center justify-center gap-2 text-[13px] font-medium text-[#302722]">
                      <Bell className="h-4 w-4" strokeWidth={1.4} />
                      <span>درخواست اطلاع‌رسانی موجودی ثبت شد.</span>
                    </p>
                  ) : (
                    <form onSubmit={handleRestockSubmit} className="space-y-2.5">
                      <p className="text-[12px] font-medium text-[#302722]">
                        موجود شد خبرم کن (سایز {selectedSize})
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          dir="ltr"
                          aria-label="شماره موبایل یا ایمیل برای اطلاع‌رسانی موجودی"
                          aria-invalid={Boolean(restockError)}
                          value={restockContact}
                          onChange={(e) => {
                            setRestockContact(e.target.value);
                            if (restockError) setRestockError(null);
                          }}
                          placeholder="0912... یا ایمیل"
                          required
                          className={`min-h-[42px] flex-1 rounded-full border bg-[#F1E8DE] px-4 text-left text-[13px] text-[#302722] placeholder:text-[#51463F]/60 focus:border-[#302722] focus:outline-none ${
                            restockError ? 'border-[#51463F]' : 'border-[#CDB9A8]'
                          }`}
                        />
                        <button
                          type="submit"
                          className="min-h-[42px] whitespace-nowrap shrink-0 rounded-full bg-[#302722] px-5 text-[12px] font-medium text-[#F1E8DE] hover:bg-[#51463F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
                        >
                          ثبت
                        </button>
                      </div>
                      {restockError && (
                        <p role="alert" className="text-[11px] font-medium text-[#302722]">
                          {restockError}
                        </p>
                      )}
                    </form>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, selectedSize, selectedColor);
                    onClose();
                  }}
                  className="min-h-[48px] flex-1 rounded-full bg-[#302722] px-6 text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] active:scale-[0.99]"
                >
                  افزودن به سبد خرید
                </button>
                {showWishlist && (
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
                )}
              </div>
            )}

            {/* Similar products */}
            {showSimilarProducts && similarProducts.length > 0 && (
              <div className="mt-6 border-t border-[#DCCABB] pt-4">
                <p className="mb-3 text-[13px] font-semibold text-[#302722]">محصولات مشابه</p>
                <div className="grid grid-cols-3 gap-2.5">
                  {similarProducts.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="group flex flex-col text-right"
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#E9DED2]">
                        {(() => {
                          const webp = getResponsiveWebp(item.image);
                          const imgEl = (
                            <img
                              src={item.image}
                              alt=""
                              width={webp?.width ?? 896}
                              height={webp?.height ?? 1200}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${
                                item.imageFocusClass ?? 'object-center'
                              }`}
                            />
                          );
                          return webp ? (
                            <picture className="block h-full w-full">
                              <source
                                type="image/webp"
                                srcSet={webp.webpSrcSet}
                                sizes="(max-width: 639px) 28vw, 130px"
                              />
                              {imgEl}
                            </picture>
                          ) : (
                            imgEl
                          );
                        })()}
                      </div>
                      <span className="mt-1.5 line-clamp-1 text-[11px] font-medium text-[#302722]">
                        {item.name}
                      </span>
                      <span className="tabular-persian text-[10px] text-[#51463F]">
                        {formatToman(item.price)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile sticky purchase bar */}
        <div className="flex shrink-0 items-center justify-between gap-2.5 border-t border-[#DCCABB] bg-[#F1E8DE]/95 px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:hidden">
          <div className="min-w-0">
            <p className="tabular-persian truncate text-[14px] font-semibold text-[#302722]">
              {formatToman(product.price)}
            </p>
            <p className="tabular-persian truncate text-[11px] text-[#51463F]">
              سایز {selectedSize} · {selectedColor}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {showWishlist && (
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-pressed={isWishlisted}
                aria-label={
                  isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'
                }
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border border-[#CDB9A8] bg-[#E9DED2]/65 text-[#302722] transition-colors hover:border-[#302722] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
              >
                <Heart
                  className="h-[18px] w-[18px]"
                  strokeWidth={1.35}
                  fill={isWishlisted ? '#302722' : 'none'}
                />
              </button>
            )}
            {isSizeOutOfStock ? (
              <button
                type="button"
                disabled
                className="min-h-[42px] shrink-0 cursor-not-allowed rounded-full bg-[#CDB9A8] px-5 text-[12px] font-medium text-[#51463F]"
              >
                ناموجود
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedSize, selectedColor);
                  onClose();
                }}
                className="min-h-[42px] shrink-0 whitespace-nowrap rounded-full bg-[#302722] px-5 text-[13px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
              >
                افزودن به سبد
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
