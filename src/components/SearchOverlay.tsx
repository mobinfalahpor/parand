import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import type { CategoryId, Product } from '../types';
import { formatToman, normalizePersianText } from '../utils/format';

interface SearchOverlayProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (category: CategoryId) => void;
}

export function SearchOverlay({
  isOpen,
  products,
  onClose,
  onSelectProduct,
  onSelectCategory,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const results = useMemo(() => {
    const normalized = normalizePersianText(query);
    if (!normalized) return [];
    return products.filter((p) => {
      const haystack = normalizePersianText(
        `${p.name} ${p.categoryLabel} ${p.colorName} ${p.fitInfo}`
      );
      return haystack.includes(normalized);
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

      <div className="animate-fade-in relative z-10 w-full border-b border-[#DCCABB] bg-[#F1E8DE] shadow-sm">
        <div className="mx-auto max-w-[960px] px-4 py-4 sm:px-6 lg:py-6">
          <div className="flex items-center gap-3 border-b border-[#302722] pb-2.5">
            <Search className="h-5 w-5 shrink-0 text-[#51463F]" strokeWidth={1.4} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="نام لباس یا رنگ را جستجو کنید..."
              aria-label="جستجوی محصول"
              className="w-full bg-transparent text-[15px] text-[#302722] placeholder:text-[#A99A8B] focus:outline-none sm:text-[16px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="whitespace-nowrap shrink-0 text-[12px] text-[#51463F] hover:text-[#302722]"
              >
                پاک کردن
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن جستجو"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#302722] transition-colors hover:bg-[#E9DED2]"
            >
              <X className="h-5 w-5" strokeWidth={1.4} />
            </button>
          </div>

          {/* Empty Query -> Suggestions */}
          {!query.trim() ? (
            <div className="pt-5 pb-2">
              <p className="mb-3 text-[12px] text-[#A99A8B]">جستجوهای پیشنهادی</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.id);
                      onClose();
                    }}
                    className="min-h-[40px] rounded-full border border-[#CDB9A8] bg-[#E9DED2]/60 px-4 py-1.5 text-[13px] text-[#302722] transition-colors hover:border-[#302722] hover:bg-[#E9DED2]"
                  >
                    {cat.title}
                  </button>
                ))}
                {['اسپرسو', 'شنی', 'عاجی'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="min-h-[40px] rounded-full border border-[#DCCABB] bg-transparent px-4 py-1.5 text-[13px] text-[#51463F] transition-colors hover:border-[#302722] hover:text-[#302722]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="max-h-[60vh] overflow-y-auto pt-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {results.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(product);
                      onClose();
                    }}
                    className="flex items-center gap-3.5 rounded-xl bg-[#E9DED2]/60 p-2.5 text-right transition-colors hover:bg-[#E9DED2]"
                  >
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-[#E9DED2]">
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover ${
                          product.imageFocusClass ?? 'object-center'
                        }`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-[#302722]">
                        {product.name}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-[#51463F]">
                        {product.categoryLabel} · {product.colorName}
                      </p>
                      <p className="tabular-persian mt-1.5 text-[13px] font-semibold text-[#302722]">
                        {formatToman(product.price)}
                      </p>
                    </div>
                  </button>
                ))}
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
