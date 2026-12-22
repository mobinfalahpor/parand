import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { useDialogFocus } from '../hooks/useDialogFocus';
import type { CategoryId, CategoryItem, Product } from '../types';
import { formatToman, normalizePersianText, toPersianDigits } from '../utils/format';
import { getResponsiveWebp } from '../utils/responsiveImages';

interface SearchOverlayProps {
  isOpen: boolean;
  products: Product[];
  categories?: CategoryItem[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (category: CategoryId) => void;
}

export function SearchOverlay({
  isOpen,
  products,
  categories,
  onClose,
  onSelectProduct,
  onSelectCategory,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useDialogFocus<HTMLDivElement>(isOpen);

  const liveCategories = categories && categories.length > 0 ? categories : CATEGORIES;

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const normalized = normalizePersianText(query);
    if (!normalized) return [];
    const tokens = normalized.split(' ').filter(Boolean);
    if (tokens.length === 0) return [];
    return products.filter((p) => {
      const altColors = (p.colors ?? []).map((c) => c.name).join(' ');
      const featuresText = (p.features ?? []).join(' ');
      const haystack = normalizePersianText(
        `${p.name} ${p.categoryLabel} ${p.colorName} ${altColors} ${p.fitInfo} ${p.fabric ?? ''} ${p.description} ${featuresText}`
      );
      return tokens.every((token) => haystack.includes(token));
    });
  }, [query, products]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="جستجو در پرند استایل"
    >
      <button
        type="button"
        aria-label="بستن جستجو"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 bg-[#302722]/45 backdrop-blur-[2px]"
      />

      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-fade-in relative z-10 w-full border-b border-[#DCCABB] bg-[#F1E8DE] shadow-sm outline-none"
      >
        <div className="mx-auto max-w-[960px] px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 lg:py-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (results.length === 1) {
                onSelectProduct(results[0]);
                onClose();
              } else {
                inputRef.current?.blur();
              }
            }}
            className="flex items-center gap-3 border-b border-[#302722] pb-2.5"
          >
            <Search className="h-5 w-5 shrink-0 text-[#51463F]" strokeWidth={1.4} />
            <input
              ref={inputRef}
              data-autofocus
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="نام لباس، رنگ یا جنس پارچه..."
              aria-label="جستجوی محصول"
              className="w-full bg-transparent text-[15px] text-[#302722] placeholder:text-[#51463F]/60 focus:outline-none sm:text-[16px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="whitespace-nowrap shrink-0 text-[12px] text-[#51463F] hover:text-[#302722] focus-visible:outline-none focus-visible:underline"
              >
                پاک کردن
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن جستجو"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#302722] transition-colors hover:bg-[#E9DED2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
            >
              <X className="h-5 w-5" strokeWidth={1.4} />
            </button>
          </form>

          {/* Empty Query -> Suggestions */}
          {!query.trim() ? (
            <div className="pt-5 pb-2">
              <p className="mb-3 text-[12px] text-[#51463F]">جستجوهای پیشنهادی</p>
              <div className="flex flex-wrap gap-2">
                {liveCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      onClose();
                    }}
                    className="min-h-[40px] rounded-full border border-[#CDB9A8] bg-[#E9DED2]/60 px-4 py-1.5 text-[13px] text-[#302722] transition-colors hover:border-[#302722] hover:bg-[#E9DED2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
                  >
                    {cat.title}
                  </button>
                ))}
                {['اسپرسو', 'شنی', 'عاجی'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="min-h-[40px] rounded-full border border-[#DCCABB] bg-transparent px-4 py-1.5 text-[13px] text-[#51463F] transition-colors hover:border-[#302722] hover:text-[#302722] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="max-h-[60vh] overflow-y-auto pt-4">
              <p className="tabular-persian mb-3 text-[12px] text-[#51463F]">
                {toPersianDigits(results.length)} نتیجه یافت شد
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {results.map((product) => {
                  const totalStock = product.available
                    ? product.sizes.reduce((sum, s) => sum + (product.stock[s] ?? 0), 0)
                    : 0;
                  const isOutOfStock = !product.available || totalStock <= 0;
                  const hasDiscount =
                    typeof product.compareAtPrice === 'number' &&
                    product.compareAtPrice > product.price;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        onSelectProduct(product);
                        onClose();
                      }}
                      className="flex items-center gap-3.5 rounded-xl bg-[#E9DED2]/60 p-2.5 text-right transition-colors hover:bg-[#E9DED2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
                    >
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-[#E9DED2]">
                        {(() => {
                          const webp = getResponsiveWebp(product.image);
                          const imgEl = (
                            <img
                              src={product.image}
                              alt=""
                              width={webp?.width ?? 896}
                              height={webp?.height ?? 1200}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className={`h-full w-full object-cover ${
                                product.imageFocusClass ?? 'object-center'
                              } ${isOutOfStock ? 'opacity-65' : ''}`}
                            />
                          );
                          return webp ? (
                            <picture className="block h-full w-full">
                              <source type="image/webp" srcSet={webp.webpSrcSet} sizes="64px" />
                              {imgEl}
                            </picture>
                          ) : (
                            imgEl
                          );
                        })()}
                        {isOutOfStock && (
                          <span className="absolute inset-x-1 bottom-1 rounded-full bg-[#302722]/80 py-0.5 text-center text-[9px] text-[#F1E8DE]">
                            ناموجود
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium text-[#302722]">
                          {product.name}
                        </p>
                        <p className="mt-0.5 truncate text-[12px] text-[#51463F]">
                          {product.categoryLabel} · {product.colorName}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                          <p className="tabular-persian text-[13px] font-semibold text-[#302722]">
                            {formatToman(product.price)}
                          </p>
                          {hasDiscount && !isOutOfStock && (
                            <p className="tabular-persian text-[11px] text-[#51463F]/80 line-through">
                              {formatToman(product.compareAtPrice!)}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="text-[14px] text-[#51463F]">
                نتیجه‌ای برای «{query}» پیدا نشد.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-3 text-[13px] font-medium text-[#302722] underline underline-offset-4"
              >
                نمایش پیشنهادها
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
