import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BrandBenefits } from './components/BrandBenefits';
import { CartDrawer } from './components/CartDrawer';
import { CategorySection } from './components/CategorySection';
import { EditorialBanner } from './components/EditorialBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { InfoModal } from './components/InfoModal';
import { MenuDrawer } from './components/MenuDrawer';
import { ProductCard } from './components/ProductCard';
import { ProductQuickView } from './components/ProductQuickView';
import { SearchOverlay } from './components/SearchOverlay';
import { CATEGORIES, PRODUCTS } from './data/catalog';
import type {
  CartItem,
  CategoryId,
  InfoModalType,
  Product,
  ProductSize,
} from './types';

const STORAGE_WISHLIST_KEY = 'noire_wishlist_v1';
const STORAGE_CART_KEY = 'noire_cart_v1';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStoredJson<string[]>(STORAGE_WISHLIST_KEY, [])
  );
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStoredJson<CartItem[]>(STORAGE_CART_KEY, [])
  );

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  // Lock body scroll when any modal/drawer is open
  const hasOverlay =
    isMenuOpen || isSearchOpen || isCartOpen || Boolean(activeProduct) || Boolean(infoModal);

  useEffect(() => {
    if (!hasOverlay) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (infoModal) setInfoModal(null);
        else if (activeProduct) setActiveProduct(null);
        else if (isCartOpen) setIsCartOpen(false);
        else if (isSearchOpen) setIsSearchOpen(false);
        else if (isMenuOpen) setIsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [hasOverlay, infoModal, activeProduct, isCartOpen, isSearchOpen, isMenuOpen]);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const headerOffset = 68;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }, []);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const product = PRODUCTS.find((p) => p.id === productId);
        if (exists) {
          showToast(
            product ? `«${product.name}» از علاقه‌مندی‌ها حذف شد.` : 'از علاقه‌مندی‌ها حذف شد.'
          );
          return prev.filter((id) => id !== productId);
        }
        showToast(
          product
            ? `«${product.name}» به علاقه‌مندی‌ها اضافه شد.`
            : 'به علاقه‌مندی‌ها اضافه شد.'
        );
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const handleAddToCart = useCallback(
    (product: Product, size: ProductSize) => {
      setCartItems((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.size === size
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          return next;
        }
        return [...prev, { productId: product.id, size, quantity: 1 }];
      });
      showToast(`«${product.name}» به سبد خرید اضافه شد.`);
    },
    [showToast]
  );

  const handleUpdateCartQty = useCallback(
    (productId: string, size: ProductSize, delta: number) => {
      setCartItems((prev) =>
        prev
          .map((item) => {
            if (item.productId !== productId || item.size !== size) return item;
            return { ...item, quantity: item.quantity + delta };
          })
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemoveCartItem = useCallback(
    (productId: string, size: ProductSize) => {
      setCartItems((prev) =>
        prev.filter(
          (item) => !(item.productId === productId && item.size === size)
        )
      );
    },
    []
  );

  const handleSelectCategory = useCallback(
    (category: CategoryId) => {
      setWishlistOnly(false);
      setSelectedCategory(category);
      scrollToSection('new-arrivals');
    },
    [scrollToSection]
  );

  const handleOpenWishlist = useCallback(() => {
    setSelectedCategory('all');
    setWishlistOnly(true);
    scrollToSection('new-arrivals');
  }, [scrollToSection]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const newArrivalsProducts = useMemo(() => {
    if (wishlistOnly) {
      return PRODUCTS.filter((p) => wishlistIds.includes(p.id));
    }
    if (selectedCategory !== 'all') {
      return PRODUCTS.filter((p) => p.category === selectedCategory);
    }
    return PRODUCTS.filter((p) => p.collection === 'new');
  }, [selectedCategory, wishlistOnly, wishlistIds]);

  const bestSellersProducts = useMemo(
    () => PRODUCTS.filter((p) => p.collection === 'bestseller'),
    []
  );

  const activeCategoryLabel =
    selectedCategory === 'all'
      ? null
      : CATEGORIES.find((c) => c.id === selectedCategory)?.title ?? null;

  const newArrivalsHeading = wishlistOnly
    ? 'علاقه‌مندی‌های شما'
    : activeCategoryLabel
      ? activeCategoryLabel
      : 'جدیدترین‌ها';

  return (
    <div className="min-h-screen bg-[#F1E8DE] text-[#302722]">
      <Header
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onOpenMenu={() => setIsMenuOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onLogoClick={() => {
          setWishlistOnly(false);
          setSelectedCategory('all');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main>
        {/* 2. Hero Section */}
        <HeroCarousel onNavigateSection={scrollToSection} />

        {/* 3. Category Section */}
        <CategorySection
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
        />

        {/* 4. New Arrivals (also shows active category or wishlist filter) */}
        <section
          id="new-arrivals"
          aria-labelledby="new-arrivals-heading"
          className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-10 lg:py-16"
        >
          <div className="mb-7 flex items-end justify-between gap-4 lg:mb-10">
            <div>
              <h2
                id="new-arrivals-heading"
                className="text-[22px] font-semibold leading-tight text-[#302722] sm:text-[26px]"
              >
                {newArrivalsHeading}
              </h2>
            </div>

            {(wishlistOnly || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setWishlistOnly(false);
                  setSelectedCategory('all');
                }}
                className="whitespace-nowrap shrink-0 text-[13px] font-medium text-[#51463F] underline underline-offset-4 transition-colors hover:text-[#302722] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
              >
                بازگشت به همه
              </button>
            )}
          </div>

          {newArrivalsProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/55 px-6 py-14 text-center">
              <p className="text-[15px] font-medium text-[#302722]">
                {wishlistOnly
                  ? 'هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید.'
                  : 'محصولی در این دسته‌بندی یافت نشد.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setWishlistOnly(false);
                  setSelectedCategory('all');
                }}
                className="mt-5 min-h-[44px] rounded-full bg-[#302722] px-7 text-[13px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F]"
              >
                مشاهده جدیدترین‌ها
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
              {newArrivalsProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onSelect={setActiveProduct}
                />
              ))}
            </div>
          )}
        </section>

        {/* 5. Editorial Banner */}
        <EditorialBanner onDiscover={() => scrollToSection('best-sellers')} />

        {/* 6. Best Sellers */}
        <section
          id="best-sellers"
          aria-labelledby="best-sellers-heading"
          className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20"
        >
          <div className="mb-7 flex items-end justify-between gap-4 lg:mb-10">
            <h2
              id="best-sellers-heading"
              className="text-[22px] font-semibold leading-tight text-[#302722] sm:text-[26px]"
            >
              محبوب‌ترین‌ها
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
            {bestSellersProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={handleToggleWishlist}
                onSelect={setActiveProduct}
              />
            ))}
          </div>
        </section>

        {/* 7. Brand Benefits */}
        <BrandBenefits onOpenSizeGuide={() => setInfoModal('size-guide')} />
      </main>

      {/* 8. Footer */}
      <Footer onOpenInfo={setInfoModal} onShowToast={showToast} />

      {/* Interactive Overlays */}
      <MenuDrawer
        isOpen={isMenuOpen}
        wishlistCount={wishlistIds.length}
        onClose={() => setIsMenuOpen(false)}
        onNavigateSection={(id) => {
          setWishlistOnly(false);
          scrollToSection(id);
        }}
        onSelectCategory={handleSelectCategory}
        onOpenWishlist={handleOpenWishlist}
        onOpenInfo={setInfoModal}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={setActiveProduct}
        onSelectCategory={handleSelectCategory}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => {
          setCartItems([]);
          showToast('سبد خرید خالی شد.');
        }}
        onBrowseProducts={() => {
          setWishlistOnly(false);
          setSelectedCategory('all');
          scrollToSection('new-arrivals');
        }}
      />

      <ProductQuickView
        product={activeProduct}
        isWishlisted={activeProduct ? wishlistIds.includes(activeProduct.id) : false}
        onClose={() => setActiveProduct(null)}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onOpenSizeGuide={() => setInfoModal('size-guide')}
      />

      <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />

      {/* Minimal Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-slide-up pointer-events-none fixed inset-x-4 bottom-6 z-[70] flex justify-center"
        >
          <p className="rounded-full bg-[#302722] px-6 py-3 text-[13px] font-medium text-[#F1E8DE] shadow-lg">
            {toast}
          </p>
        </div>
      )}
    </div>
  );
}
