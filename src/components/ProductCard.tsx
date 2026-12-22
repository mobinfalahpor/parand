import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import type { Product } from '../types';
import { formatToman, toPersianDigits } from '../utils/format';
import { getResponsiveWebp } from '../utils/responsiveImages';
import { CategoryIcon } from './Icons';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  showWishlist?: boolean;
  onToggleWishlist: (productId: string) => void;
  onSelect: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  showWishlist = true,
  onToggleWishlist,
  onSelect,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [product.image]);

  const totalStock = product.sizes.reduce(
    (sum, size) => sum + (product.stock[size] ?? 0),
    0
  );
  const isOutOfStock = !product.available || totalStock === 0;
  const isLowStock = !isOutOfStock && totalStock <= 2;
  const hasDiscount =
    typeof product.compareAtPrice === 'number' &&
    product.compareAtPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#E9DED2]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          aria-label={`مشاهده جزئیات ${product.name}`}
          className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#302722]"
        >
          {imgError ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#E9DED2] px-4 text-center text-[#51463F]">
              <CategoryIcon category={product.category} className="h-12 w-12 text-[#A99A8B]" />
              <span className="text-[13px]">{product.name}</span>
            </div>
          ) : (() => {
            const webp = getResponsiveWebp(product.image);
            const imgEl = (
              <img
                src={product.image}
                alt={`${product.name} — ${product.colorName}`}
                width={webp?.width ?? 896}
                height={webp?.height ?? 1200}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                  isOutOfStock ? 'opacity-65' : ''
                } ${product.imageFocusClass ?? 'object-center'}`}
              />
            );
            return webp ? (
              <picture className="block h-full w-full">
                <source
                  type="image/webp"
                  srcSet={webp.webpSrcSet}
                  sizes="(max-width: 639px) 46vw, (max-width: 1023px) 44vw, 280px"
                />
                {imgEl}
              </picture>
            ) : (
              imgEl
            );
          })()}
        </button>

        {!isOutOfStock && discountPercent >= 1 && (
          <span
            aria-label={`${toPersianDigits(discountPercent)} درصد تخفیف`}
            className="tabular-persian pointer-events-none absolute right-2 top-2 z-10 rounded-full bg-[#302722] px-2.5 py-1 text-[11px] font-medium leading-none text-[#F1E8DE] sm:right-3 sm:top-3"
          >
            ٪{toPersianDigits(discountPercent)}
          </span>
        )}

        {isOutOfStock && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#302722]/78 py-1.5 text-center text-[11px] font-medium text-[#F1E8DE]">
            ناموجود
          </div>
        )}

        {showWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product.id);
            }}
            aria-pressed={isWishlisted}
            aria-label={
              isWishlisted
                ? `حذف ${product.name} از علاقه‌مندی‌ها`
                : `افزودن ${product.name} به علاقه‌مندی‌ها`
            }
            className="absolute left-2 top-2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F1E8DE]/85 text-[#302722] backdrop-blur-sm transition-[background-color,transform] duration-200 hover:bg-[#F1E8DE] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722] sm:left-3 sm:top-3"
          >
            <Heart
              className="h-[18px] w-[18px] transition-colors duration-200"
              strokeWidth={1.4}
              fill={isWishlisted ? '#302722' : 'none'}
            />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => onSelect(product)}
        className="mt-2.5 flex flex-col items-start text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722] sm:mt-3.5"
      >
        <h3 className="line-clamp-1 text-[14px] font-medium leading-snug text-[#302722] sm:text-[15px]">
          {product.name}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          {product.colors && product.colors.length > 1 && (
            <span
              className="inline-flex items-center gap-1"
              aria-label={`${toPersianDigits(product.colors.length)} رنگ`}
            >
              {product.colors.slice(0, 4).map((color) => (
                <span
                  key={color.name}
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full border border-[#302722]/25"
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                />
              ))}
            </span>
          )}
          <p className="line-clamp-1 text-[12px] text-[#51463F]">
            {product.colors && product.colors.length > 1
              ? `${toPersianDigits(product.colors.length)} رنگ`
              : product.colorName}
          </p>
        </div>
        {isLowStock && (
          <p className="tabular-persian mt-0.5 text-[11px] font-medium text-[#51463F]">
            تنها {toPersianDigits(totalStock)} عدد باقی مانده
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
          <p className="tabular-persian text-[14px] font-semibold text-[#302722] sm:text-[15px]">
            {isOutOfStock ? 'ناموجود' : formatToman(product.price)}
          </p>
          {!isOutOfStock && hasDiscount && (
            <p className="tabular-persian text-[12px] text-[#51463F]/80 line-through">
              {formatToman(product.compareAtPrice!)}
            </p>
          )}
        </div>
      </button>
    </article>
  );
}
