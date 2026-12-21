import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { AccountModal } from './components/AccountModal';
import { AdminModal } from './components/AdminModal';
import { BrandBenefits } from './components/BrandBenefits';
import { CartDrawer } from './components/CartDrawer';
import { CategorySection } from './components/CategorySection';
import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { InfoModal } from './components/InfoModal';
import { MenuDrawer } from './components/MenuDrawer';
import { ProductCard } from './components/ProductCard';
import { ProductQuickView } from './components/ProductQuickView';
import { SearchOverlay } from './components/SearchOverlay';
import { SupportModal } from './components/SupportModal';
import {
  CATEGORIES,
  COLLECTION_TITLE,
  HERO_BANNER_IMAGE,
  INITIAL_DISCOUNT_CODES,
  INITIAL_PRODUCTS,
} from './data/catalog';
import type {
  CartItem,
  CategoryId,
  DiscountCode,
  InfoModalType,
  OrderRecord,
  OrderStatus,
  Product,
  ProductSize,
  RestockAlert,
  SavedAddress,
  SortOption,
  UserAccount,
} from './types';
import { toPersianDigits } from './utils/format';

const STORAGE_KEYS = {
  products: 'parand_products_v7',
  wishlist: 'noire_wishlist_v1',
  cart: 'parand_cart_v2',
  orders: 'parand_orders_v1',
  discounts: 'parand_discounts_v1',
  account: 'parand_account_v1',
  addresses: 'parand_addresses_v1',
  alerts: 'parand_alerts_v1',
} as const;

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveStoredJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() =>
    readStoredJson<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStoredJson<OrderRecord[]>(STORAGE_KEYS.orders, [])
  );
  const [discountCodes, setDiscountCodes] = useState<DiscountCode[]>(() =>
    readStoredJson<DiscountCode[]>(STORAGE_KEYS.discounts, INITIAL_DISCOUNT_CODES)
  );
  const [account, setAccount] = useState<UserAccount | null>(() =>
    readStoredJson<UserAccount | null>(STORAGE_KEYS.account, null)
  );
  const [addresses, setAddresses] = useState<SavedAddress[]>(() =>
    readStoredJson<SavedAddress[]>(STORAGE_KEYS.addresses, [])
  );
  const [restockAlerts, setRestockAlerts] = useState<RestockAlert[]>(() =>
    readStoredJson<RestockAlert[]>(STORAGE_KEYS.alerts, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStoredJson<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStoredJson<CartItem[]>(STORAGE_KEYS.cart, [])
  );

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [appliedCode, setAppliedCode] = useState<DiscountCode | null>(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [showFloatingSupport, setShowFloatingSupport] = useState(false);
  const [floatingSupportDismissed, setFloatingSupportDismissed] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Persist state in localStorage
  useEffect(() => saveStoredJson(STORAGE_KEYS.products, products), [products]);
  useEffect(() => saveStoredJson(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => saveStoredJson(STORAGE_KEYS.discounts, discountCodes), [discountCodes]);
  useEffect(() => saveStoredJson(STORAGE_KEYS.account, account), [account]);
  useEffect(() => saveStoredJson(STORAGE_KEYS.addresses, addresses), [addresses]);
  useEffect(() => saveStoredJson(STORAGE_KEYS.alerts, restockAlerts), [restockAlerts]);
  useEffect(() => saveStoredJson(STORAGE_KEYS.wishlist, wishlistIds), [wishlistIds]);
  useEffect(() => saveStoredJson(STORAGE_KEYS.cart, cartItems), [cartItems]);

  // Single-page hash deep-link for shareable product links (#product=<id>)
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#product=')) {
        const id = decodeURIComponent(hash.replace('#product=', ''));
        const found = products.find((p) => p.id === id);
        if (found) setActiveProduct(found);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [products]);

  const openProduct = useCallback((product: Product) => {
    setActiveProduct(product);
    try {
      window.history.replaceState(null, '', `#product=${encodeURIComponent(product.id)}`);
    } catch {
      // Ignore history API limits
    }
  }, []);

  const closeProduct = useCallback(() => {
    setActiveProduct(null);
    try {
      if (window.location.hash.startsWith('#product=')) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch {
      // Ignore
    }
  }, []);

  // Body scroll lock & Escape handler
  const hasOverlay =
    isMenuOpen ||
    isSearchOpen ||
    isCartOpen ||
    isCheckoutOpen ||
    isAccountOpen ||
    isAdminOpen ||
    isSupportOpen ||
    Boolean(activeProduct) ||
    Boolean(infoModal);

  useEffect(() => {
    if (!hasOverlay) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isSupportOpen) setIsSupportOpen(false);
        else if (infoModal) setInfoModal(null);
        else if (isAdminOpen) setIsAdminOpen(false);
        else if (isAccountOpen) setIsAccountOpen(false);
        else if (isCheckoutOpen) setIsCheckoutOpen(false);
        else if (activeProduct) closeProduct();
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
  }, [
    hasOverlay,
    isSupportOpen,
    infoModal,
    isAdminOpen,
    isAccountOpen,
    isCheckoutOpen,
    activeProduct,
    closeProduct,
    isCartOpen,
    isSearchOpen,
    isMenuOpen,
  ]);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2700);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Occasional floating support button (not permanently pinned)
  useEffect(() => {
    if (floatingSupportDismissed || hasOverlay) {
      setShowFloatingSupport(false);
      return;
    }

    let hideTimer: number | null = null;
    let cycleTimer: number | null = null;

    const triggerOnce = () => {
      setShowFloatingSupport(true);
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        setShowFloatingSupport(false);
        cycleTimer = window.setTimeout(triggerOnce, 45000);
      }, 16000);
    };

    const initialTimer = window.setTimeout(triggerOnce, 8000);

    const handleScroll = () => {
      if (window.scrollY > 380 && !showFloatingSupport) {
        window.clearTimeout(initialTimer);
        window.removeEventListener('scroll', handleScroll);
        triggerOnce();
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.clearTimeout(initialTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
      if (cycleTimer) window.clearTimeout(cycleTimer);
      window.removeEventListener('scroll', handleScroll);
    };
    // Intentionally excludes showFloatingSupport so toggling visibility doesn't reset the cycle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [floatingSupportDismissed, hasOverlay]);

  const scrollToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 68;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }, []);

  const handleToggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const product = products.find((p) => p.id === productId);
        showToast(
          exists
            ? product
              ? `«${product.name}» از علاقه‌مندی‌ها حذف شد.`
              : 'از علاقه‌مندی‌ها حذف شد.'
            : product
              ? `«${product.name}» به علاقه‌مندی‌ها اضافه شد.`
              : 'به علاقه‌مندی‌ها اضافه شد.'
        );
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [products, showToast]
  );

  const handleAddToCart = useCallback(
    (product: Product, size: ProductSize, colorName: string) => {
      const availableQty = product.stock[size] ?? 0;
      if (availableQty <= 0) {
        showToast('این سایز موجود نیست.');
        return;
      }
      setCartItems((prev) => {
        const idx = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.size === size &&
            item.colorName === colorName
        );
        if (idx >= 0) {
          if (prev[idx].quantity >= availableQty) {
            showToast(`حداکثر موجودی سایز ${size} در سبد شماست.`);
            return prev;
          }
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          return next;
        }
        return [...prev, { productId: product.id, size, colorName, quantity: 1 }];
      });
      showToast(`«${product.name}» به سبد خرید اضافه شد.`);
    },
    [showToast]
  );

  const handleUpdateCartQty = useCallback(
    (productId: string, size: ProductSize, colorName: string, delta: number) => {
      const product = products.find((p) => p.id === productId);
      const maxStock = product ? (product.stock[size] ?? 0) : 99;
      setCartItems((prev) =>
        prev
          .map((item) => {
            if (
              item.productId !== productId ||
              item.size !== size ||
              item.colorName !== colorName
            ) {
              return item;
            }
            const nextQty = Math.min(maxStock, item.quantity + delta);
            return { ...item, quantity: nextQty };
          })
          .filter((item) => item.quantity > 0)
      );
    },
    [products]
  );

  const handleRemoveCartItem = useCallback(
    (productId: string, size: ProductSize, colorName: string) => {
      setCartItems((prev) =>
        prev.filter(
          (item) =>
            !(
              item.productId === productId &&
              item.size === size &&
              item.colorName === colorName
            )
        )
      );
    },
    []
  );

  const handleOrderCreated = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    // Decrement purchased stock live
    setProducts((prev) =>
      prev.map((p) => {
        const bought = order.items.filter((i) => i.productId === p.id);
        if (bought.length === 0) return p;
        const nextStock = { ...p.stock };
        for (const item of bought) {
          nextStock[item.size] = Math.max(0, (nextStock[item.size] ?? 0) - item.quantity);
        }
        const totalRemaining = p.sizes.reduce((sum, s) => sum + (nextStock[s] ?? 0), 0);
        return { ...p, stock: nextStock, available: totalRemaining > 0 };
      })
    );
    setCartItems([]);
    setAppliedCode(null);
  }, []);

  const handleSubscribeRestock = useCallback(
    (product: Product, size: ProductSize, contact: string) => {
      const alert: RestockAlert = {
        id: `alert-${Date.now()}`,
        productId: product.id,
        productName: product.name,
        size,
        contact,
        createdAt: new Date().toLocaleDateString('fa-IR'),
      };
      setRestockAlerts((prev) => [alert, ...prev]);
      showToast('درخواست اطلاع‌رسانی موجودی ثبت شد.');
    },
    [showToast]
  );

  const handleShareProduct = useCallback(
    (product: Product) => {
      const shareUrl = `${window.location.origin}${window.location.pathname}#product=${encodeURIComponent(
        product.id
      )}`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(shareUrl)
          .then(() => showToast('لینک محصول کپی شد.'))
          .catch(() => showToast('لینک آماده اشتراک‌گذاری است.'));
      } else {
        showToast('لینک آماده اشتراک‌گذاری است.');
      }
    },
    [showToast]
  );

  const handleCopySupport = useCallback(
    (label: string, value: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(value).catch(() => {});
      }
      showToast(`${label} (${value}) کپی شد.`);
    },
    [showToast]
  );

  // Admin handlers
  const handleUpdateProductStock = useCallback(
    (productId: string, size: ProductSize, delta: number) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const nextStock = {
            ...p.stock,
            [size]: Math.max(0, (p.stock[size] ?? 0) + delta),
          };
          const totalRemaining = p.sizes.reduce((sum, s) => sum + (nextStock[s] ?? 0), 0);
          return { ...p, stock: nextStock, available: totalRemaining > 0 };
        })
      );
    },
    []
  );

  const handleUpdateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    showToast('وضعیت سفارش به‌روزرسانی شد.');
  }, [showToast]);

  const handleSelectCategory = useCallback(
    (category: CategoryId) => {
      setWishlistOnly(false);
      setSelectedCategory(category);
      scrollToSection('collection');
    },
    [scrollToSection]
  );

  const handleOpenWishlist = useCallback(() => {
    setSelectedCategory('all');
    setWishlistOnly(true);
    scrollToSection('collection');
  }, [scrollToSection]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const visibleProducts = useMemo(() => {
    let list = [...products];
    if (wishlistOnly) {
      list = list.filter((p) => wishlistIds.includes(p.id));
    } else if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, wishlistOnly, wishlistIds, sortBy]);

  const activeCategoryLabel =
    selectedCategory === 'all'
      ? null
      : CATEGORIES.find((c) => c.id === selectedCategory)?.title ?? null;

  const sectionHeading = wishlistOnly
    ? 'علاقه‌مندی‌ها'
    : activeCategoryLabel
      ? activeCategoryLabel
      : 'همه لباس‌ها';

  const sortOptions: { id: SortOption; label: string }[] = [
    { id: 'newest', label: 'جدیدترین' },
    { id: 'price-asc', label: 'ارزان‌ترین' },
    { id: 'price-desc', label: 'گران‌ترین' },
  ];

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
        {/* Seasonal Collection Header */}
        <HeroCarousel
          title={COLLECTION_TITLE}
          productCount={products.length}
          bannerImage={HERO_BANNER_IMAGE}
          onBrowseAll={() => {
            setWishlistOnly(false);
            setSelectedCategory('all');
            scrollToSection('collection');
          }}
        />

        {/* Categories */}
        <CategorySection
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
        />

        {/* Single-Page Catalog Grid */}
        <section
          id="collection"
          aria-labelledby="collection-heading"
          className="mx-auto max-w-[1280px] px-4 pb-16 pt-2 sm:px-6 lg:px-10 lg:pb-24"
        >
          <div className="mb-6 flex flex-col gap-4 border-b border-[#DCCABB] pb-4 sm:flex-row sm:items-end sm:justify-between lg:mb-8">
            <div className="flex items-baseline gap-2.5">
              <h2
                id="collection-heading"
                className="text-[22px] font-semibold leading-tight text-[#302722] sm:text-[26px]"
              >
                {sectionHeading}
              </h2>
              <span className="tabular-persian text-[13px] text-[#51463F]">
                ({toPersianDigits(visibleProducts.length)})
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
              <div
                className="inline-flex items-center gap-1 rounded-full bg-[#E9DED2] p-1"
                role="group"
                aria-label="مرتب‌سازی محصولات"
              >
                {sortOptions.map((opt) => {
                  const active = sortBy === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortBy(opt.id)}
                      aria-pressed={active}
                      className={`whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                        active
                          ? 'bg-[#302722] text-[#F1E8DE]'
                          : 'text-[#51463F] hover:text-[#302722]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {(wishlistOnly || selectedCategory !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setWishlistOnly(false);
                    setSelectedCategory('all');
                  }}
                  className="whitespace-nowrap shrink-0 text-[13px] font-medium text-[#51463F] underline underline-offset-4 transition-colors hover:text-[#302722]"
                >
                  نمایش همه
                </button>
              )}
            </div>
          </div>

          {visibleProducts.length === 0 ? (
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
                مشاهده همه لباس‌ها
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-11">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onSelect={openProduct}
                />
              ))}
            </div>
          )}
        </section>

        <BrandBenefits onOpenSizeGuide={() => setInfoModal('size-guide')} />
      </main>

      <Footer
        onOpenInfo={setInfoModal}
        onOpenSupport={() => setIsSupportOpen(true)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onShowToast={showToast}
      />

      {/* All inline overlays — single-page experience */}
      <MenuDrawer
        isOpen={isMenuOpen}
        wishlistCount={wishlistIds.length}
        account={account}
        onClose={() => setIsMenuOpen(false)}
        onNavigateSection={(id) => {
          setWishlistOnly(false);
          scrollToSection(id);
        }}
        onSelectCategory={handleSelectCategory}
        onOpenWishlist={handleOpenWishlist}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenSupport={() => setIsSupportOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenInfo={setInfoModal}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        products={products}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={openProduct}
        onSelectCategory={handleSelectCategory}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        products={products}
        discountCodes={discountCodes}
        appliedCode={appliedCode}
        onApplyCode={(code) => {
          setAppliedCode(code);
          if (code) showToast(`کد تخفیف ${code.code} اعمال شد.`);
        }}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => {
          setCartItems([]);
          setAppliedCode(null);
          showToast('سبد خرید خالی شد.');
        }}
        onBrowseProducts={() => {
          setWishlistOnly(false);
          setSelectedCategory('all');
          scrollToSection('collection');
        }}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={cartItems}
        products={products}
        appliedCode={appliedCode}
        account={account}
        savedAddresses={addresses}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderCreated={handleOrderCreated}
        onViewOrders={() => setIsAccountOpen(true)}
      />

      <AccountModal
        isOpen={isAccountOpen}
        account={account}
        orders={orders}
        addresses={addresses}
        restockAlerts={restockAlerts}
        onClose={() => setIsAccountOpen(false)}
        onLogin={(acc) => {
          setAccount(acc);
          showToast(`خوش آمدید ${acc.fullName}`);
        }}
        onLogout={() => {
          setAccount(null);
          showToast('از حساب کاربری خارج شدید.');
        }}
        onAddAddress={(addr) => {
          setAddresses((prev) => [addr, ...prev]);
          showToast('آدرس ذخیره شد.');
        }}
        onRemoveAddress={(id) =>
          setAddresses((prev) => prev.filter((a) => a.id !== id))
        }
        onRemoveAlert={(id) =>
          setRestockAlerts((prev) => prev.filter((a) => a.id !== id))
        }
      />

      <AdminModal
        isOpen={isAdminOpen}
        products={products}
        orders={orders}
        discountCodes={discountCodes}
        onClose={() => setIsAdminOpen(false)}
        onAddProduct={(p) => {
          setProducts((prev) => [p, ...prev]);
          showToast(`«${p.name}» اضافه شد.`);
        }}
        onUpdateProductPrice={(id, price) =>
          setProducts((prev) =>
            prev.map((p) => (p.id === id ? { ...p, price } : p))
          )
        }
        onUpdateProductStock={handleUpdateProductStock}
        onDeleteProduct={(id) => {
          setProducts((prev) => prev.filter((p) => p.id !== id));
          showToast('محصول حذف شد.');
        }}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onAddDiscount={(dc) => {
          setDiscountCodes((prev) => [dc, ...prev]);
          showToast(`کد ${dc.code} ایجاد شد.`);
        }}
        onToggleDiscount={(code) =>
          setDiscountCodes((prev) =>
            prev.map((d) => (d.code === code ? { ...d, active: !d.active } : d))
          )
        }
        onDeleteDiscount={(code) =>
          setDiscountCodes((prev) => prev.filter((d) => d.code !== code))
        }
      />

      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
        onCopy={handleCopySupport}
      />

      <ProductQuickView
        product={activeProduct}
        isWishlisted={activeProduct ? wishlistIds.includes(activeProduct.id) : false}
        defaultContact={account?.phone ?? ''}
        onClose={closeProduct}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onOpenSizeGuide={() => setInfoModal('size-guide')}
        onOpenSupport={() => setIsSupportOpen(true)}
        onSubscribeRestock={handleSubscribeRestock}
        onShareProduct={handleShareProduct}
      />

      <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />

      {showFloatingSupport && !hasOverlay && !toast && (
        <div className="animate-fade-slide-up fixed bottom-5 left-4 z-40 flex items-center gap-1 rounded-full border border-[#CDB9A8] bg-[#302722] p-1 text-[#F1E8DE] shadow-lg sm:bottom-6 sm:left-6">
          <button
            type="button"
            onClick={() => {
              setShowFloatingSupport(false);
              setIsSupportOpen(true);
            }}
            aria-label="باز کردن پشتیبانی"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 text-[12px] font-medium transition-colors hover:bg-[#51463F]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.5} />
            <span className="whitespace-nowrap">پشتیبانی</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setFloatingSupportDismissed(true);
              setShowFloatingSupport(false);
            }}
            aria-label="بستن دکمه شناور پشتیبانی"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#E9DED2]/80 transition-colors hover:bg-[#51463F] hover:text-[#F1E8DE]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-slide-up pointer-events-none fixed inset-x-4 bottom-6 z-[75] flex justify-center"
        >
          <p className="rounded-full bg-[#302722] px-6 py-3 text-[13px] font-medium text-[#F1E8DE] shadow-lg">
            {toast}
          </p>
        </div>
      )}
    </div>
  );
}
