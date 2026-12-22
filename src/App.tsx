import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { AdminConsole, type AdminBootstrapInfo } from './components/AdminConsole';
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
  DEFAULT_FEATURE_FLAGS,
  DEFAULT_STORE_SETTINGS,
  HERO_BANNER_IMAGE,
  INITIAL_PRODUCTS,
} from './data/catalog';
import { testConnection } from './lib/firebase';
import {
  fetchPublicCategories,
  fetchPublicProducts,
  fetchStoreSettings,
  submitRestockAlert,
} from './lib/storeRepo';
import type {
  CartItem,
  CategoryId,
  CategoryItem,
  DiscountCode,
  InfoModalType,
  OrderRecord,
  Product,
  ProductSize,
  SortOption,
  StoreSettings,
} from './types';
import { toPersianDigits } from './utils/format';

const STORAGE_KEYS = {
  wishlist: 'noire_wishlist_v1',
  cart: 'parand_cart_v2',
} as const;

const DEFAULT_SEO = {
  title: 'پرند استایل | فروشگاه پوشاک زنانه',
  description:
    'فروشگاه اینترنتی پوشاک زنانه پرند استایل — مشاهده کالکشن جدید پیراهن، بلوز، شومیز، شلوار، کت و مانتو.',
};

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

function setMetaTag(selector: string, attribute: 'content', value: string) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attribute, value);
}

function extractCandidateAdminSlug(): string | null {
  const pathSegments = window.location.pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);
  const last = pathSegments[pathSegments.length - 1];
  if (last && last !== 'index.html' && !last.includes('.')) {
    return last;
  }
  const hash = window.location.hash;
  if (hash.startsWith('#/')) {
    const seg = hash.slice(2).split(/[/?#]/)[0]?.trim();
    if (seg) return seg;
  }
  return null;
}

export default function App() {
  // Secret server-verified admin route check (slug is NOT stored in client bundle)
  const [adminRoute, setAdminRoute] = useState<{
    checked: boolean;
    slug: string | null;
    bootstrap: AdminBootstrapInfo | null;
  }>({ checked: false, slug: null, bootstrap: null });

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(CATEGORIES);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStoredJson<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStoredJson<CartItem[]>(STORAGE_KEYS.cart, [])
  );

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [wishlistOnly, setWishlistOnly] = useState(false);

  const flags = useMemo(
    () => ({
      ...DEFAULT_FEATURE_FLAGS,
      ...(settings.featureFlags ?? {}),
    }),
    [settings.featureFlags]
  );

  useEffect(() => {
    if (!flags.showColorFilter && selectedColor !== 'all') {
      setSelectedColor('all');
    }
  }, [flags.showColorFilter, selectedColor]);

  useEffect(() => {
    if (!flags.showWishlist && wishlistOnly) {
      setWishlistOnly(false);
    }
  }, [flags.showWishlist, wishlistOnly]);
  const [appliedCode, setAppliedCode] = useState<DiscountCode | null>(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [showFloatingSupport, setShowFloatingSupport] = useState(false);
  const [floatingSupportDismissed, setFloatingSupportDismissed] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [infoModal, setInfoModal] = useState<InfoModalType>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const backgroundRef = useRef<HTMLDivElement | null>(null);
  const checkoutSubmittingRef = useRef<boolean>(false);

  // Check if current URL matches secret admin route via backend
  useEffect(() => {
    const candidate = extractCandidateAdminSlug();
    if (!candidate) {
      setAdminRoute({ checked: true, slug: null, bootstrap: null });
      return;
    }
    let cancelled = false;
    fetch(`/api/admin/bootstrap?slug=${encodeURIComponent(candidate)}`)
      .then((res) => (res.ok ? res.json() : { valid: false }))
      .then((data: AdminBootstrapInfo) => {
        if (cancelled) return;
        if (data?.valid) {
          setAdminRoute({ checked: true, slug: candidate, bootstrap: data });
        } else {
          setAdminRoute({ checked: true, slug: null, bootstrap: null });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAdminRoute({ checked: true, slug: null, bootstrap: null });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Test Firebase connection and hydrate public catalog from Firestore
  useEffect(() => {
    void testConnection();
    let cancelled = false;
    Promise.all([fetchPublicProducts(), fetchPublicCategories(), fetchStoreSettings()])
      .then(([dbProducts, dbCategories, dbSettings]) => {
        if (cancelled) return;
        if (dbProducts.length > 0) {
          setProducts(
            [...dbProducts].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999))
          );
        }
        if (dbCategories.length > 0) {
          setCategories(dbCategories);
        }
        if (dbSettings) {
          setSettings({ ...DEFAULT_STORE_SETTINGS, ...dbSettings });
        }
      })
      .catch(() => {
        // Keep bundled fallback catalog gracefully
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist cart & wishlist only (no PII or orders in localStorage)
  useEffect(() => saveStoredJson(STORAGE_KEYS.wishlist, wishlistIds), [wishlistIds]);
  useEffect(() => saveStoredJson(STORAGE_KEYS.cart, cartItems), [cartItems]);

  // Deep-link support for ?product=<slug|id> and #product=<slug|id> (including browser Back)
  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const qProd = params.get('product');
      const hash = window.location.hash;
      const key = qProd
        ? qProd.trim()
        : hash.startsWith('#product=')
          ? decodeURIComponent(hash.replace('#product=', '')).trim()
          : '';
      if (!key) {
        setActiveProduct(null);
        return;
      }
      const found = products.find((p) => p.slug === key || p.id === key);
      if (found) setActiveProduct(found);
    };
    syncFromUrl();
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, [products]);

  // Keep activeProduct fresh after Firestore catalog hydration updates prices/stock
  useEffect(() => {
    setActiveProduct((current) => {
      if (!current) return null;
      const fresh = products.find((p) => p.id === current.id);
      return fresh && fresh !== current ? fresh : current;
    });
  }, [products]);

  // Dynamic SEO title, OpenGraph, and Product JSON-LD
  useEffect(() => {
    const existingScript = document.getElementById('product-jsonld');
    if (activeProduct) {
      const pageTitle = `${activeProduct.name} | پرند استایل`;
      const desc = `${activeProduct.name} — ${activeProduct.categoryLabel}، رنگ ${activeProduct.colorName}. ${activeProduct.description}`.slice(
        0,
        160
      );
      document.title = pageTitle;
      setMetaTag('meta[name="description"]', 'content', desc);
      setMetaTag('meta[property="og:title"]', 'content', pageTitle);
      setMetaTag('meta[property="og:description"]', 'content', desc);
      if (activeProduct.image && !activeProduct.image.startsWith('data:')) {
        setMetaTag('meta[property="og:image"]', 'content', activeProduct.image);
      }

      const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: activeProduct.name,
        description: activeProduct.description,
        sku: activeProduct.id,
        category: activeProduct.categoryLabel,
        brand: { '@type': 'Brand', name: 'پرند استایل' },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'IRR',
          price: activeProduct.price * 10,
          availability: activeProduct.available
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      };
      const script = existingScript ?? document.createElement('script');
      script.id = 'product-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingScript) document.head.appendChild(script);
    } else {
      document.title = DEFAULT_SEO.title;
      setMetaTag('meta[name="description"]', 'content', DEFAULT_SEO.description);
      setMetaTag('meta[property="og:title"]', 'content', DEFAULT_SEO.title);
      setMetaTag('meta[property="og:description"]', 'content', DEFAULT_SEO.description);
      if (existingScript) existingScript.remove();
    }
  }, [activeProduct]);

  const openProduct = useCallback(
    (product: Product) => {
      const alreadyOpen = Boolean(activeProduct);
      setActiveProduct(product);
      try {
        const slugOrId = product.slug || product.id;
        const url = new URL(window.location.href);
        const currentKey = url.searchParams.get('product');
        if (currentKey === slugOrId) return;
        url.searchParams.set('product', slugOrId);
        url.hash = '';
        const nextUrl = url.pathname + url.search;
        if (alreadyOpen && window.history.state?.parandProduct) {
          window.history.replaceState({ parandProduct: slugOrId }, '', nextUrl);
        } else {
          window.history.pushState({ parandProduct: slugOrId }, '', nextUrl);
        }
      } catch {
        // Ignore history API limits
      }
    },
    [activeProduct]
  );

  const closeProduct = useCallback(() => {
    setActiveProduct(null);
    try {
      if (window.history.state?.parandProduct) {
        window.history.back();
        return;
      }
      const url = new URL(window.location.href);
      url.searchParams.delete('product');
      if (url.hash.startsWith('#product=')) url.hash = '';
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch {
      // Ignore
    }
  }, []);

  const hasOverlay =
    isMenuOpen ||
    isSearchOpen ||
    isCartOpen ||
    isCheckoutOpen ||
    isSupportOpen ||
    Boolean(activeProduct) ||
    Boolean(infoModal);

  useEffect(() => {
    const bg = backgroundRef.current;
    if (!bg) return;
    bg.inert = hasOverlay;
  }, [hasOverlay]);

  useEffect(() => {
    if (!hasOverlay) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isSupportOpen) setIsSupportOpen(false);
        else if (infoModal) setInfoModal(null);
        else if (isCheckoutOpen) {
          if (!checkoutSubmittingRef.current) setIsCheckoutOpen(false);
        } else if (activeProduct) closeProduct();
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
    if (
      !flags.showFloatingSupport ||
      adminRoute.bootstrap?.valid ||
      floatingSupportDismissed ||
      hasOverlay
    ) {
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
  }, [flags.showFloatingSupport, adminRoute.bootstrap?.valid, floatingSupportDismissed, hasOverlay]);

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
      if (!product.available || availableQty <= 0) {
        showToast('این سایز موجود نیست.');
        return;
      }
      const existing = cartItems.find(
        (item) =>
          item.productId === product.id &&
          item.size === size &&
          item.colorName === colorName
      );
      if (existing && existing.quantity >= availableQty) {
        showToast(`حداکثر موجودی سایز ${size} در سبد شماست.`);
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
          if (prev[idx].quantity >= availableQty) return prev;
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          return next;
        }
        return [...prev, { productId: product.id, size, colorName, quantity: 1 }];
      });
      showToast(`«${product.name}» به سبد خرید اضافه شد.`);
    },
    [cartItems, showToast]
  );

  const handleUpdateCartQty = useCallback(
    (productId: string, size: ProductSize, colorName: string, delta: number) => {
      const product = products.find((p) => p.id === productId);
      const maxStock = product ? (product.available ? (product.stock[size] ?? 0) : 0) : 99;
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

  const handleOrderCreated = useCallback((_order: OrderRecord) => {
    setCartItems([]);
    setAppliedCode(null);
  }, []);

  const handleSubscribeRestock = useCallback(
    (product: Product, size: ProductSize, contact: string) => {
      submitRestockAlert({
        id: `alert-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        productId: product.id,
        productName: product.name,
        size,
        contact,
      })
        .then(() => showToast('درخواست اطلاع‌رسانی موجودی ثبت شد.'))
        .catch(() => showToast('ثبت درخواست با خطا مواجه شد. لطفاً دوباره تلاش کنید.'));
    },
    [showToast]
  );

  const handleShareProduct = useCallback(
    (product: Product) => {
      const slugOrId = product.slug || product.id;
      const shareUrl = `${window.location.origin}${window.location.pathname}?product=${encodeURIComponent(
        slugOrId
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
    setSelectedColor('all');
    setWishlistOnly(true);
    scrollToSection('collection');
  }, [scrollToSection]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  // Products scoped to active category or wishlist (before color filter)
  const scopedProducts = useMemo(() => {
    if (wishlistOnly) {
      return products.filter((p) => wishlistIds.includes(p.id));
    }
    if (selectedCategory !== 'all') {
      return products.filter((p) => p.category === selectedCategory);
    }
    return products;
  }, [products, selectedCategory, wishlistOnly, wishlistIds]);

  // Unique color swatches derived from the catalog so admin-added colors appear automatically
  const colorFilterOptions = useMemo(() => {
    const byHex = new Map<string, { hex: string; label: string; count: number }>();
    const preferredLabels: Record<string, string> = {
      '#302722': 'اسپرسو',
      '#DCCABB': 'شامپاینی',
      '#CDB9A8': 'شنی',
      '#B9A596': 'تاپ',
      '#F1E8DE': 'عاجی',
      '#A99A8B': 'گریژ',
      '#E9DED2': 'بژ روشن',
    };

    for (const product of scopedProducts) {
      const seenInProduct = new Set<string>();
      for (const c of product.colors ?? []) {
        const hex = c.hex.trim().toUpperCase();
        if (!/^#[0-9A-F]{3,8}$/.test(hex) || seenInProduct.has(hex)) continue;
        seenInProduct.add(hex);
        const existing = byHex.get(hex);
        if (existing) {
          existing.count += 1;
        } else {
          byHex.set(hex, {
            hex,
            label: preferredLabels[hex] ?? c.name.trim(),
            count: 1,
          });
        }
      }
    }

    return Array.from(byHex.values()).sort((a, b) => b.count - a.count);
  }, [scopedProducts]);

  // Clear selected color if it no longer exists in the active scope
  useEffect(() => {
    if (
      selectedColor !== 'all' &&
      !colorFilterOptions.some((opt) => opt.hex === selectedColor)
    ) {
      setSelectedColor('all');
    }
  }, [colorFilterOptions, selectedColor]);

  const visibleProducts = useMemo(() => {
    let list = [...scopedProducts];
    if (selectedColor !== 'all') {
      list = list.filter((p) =>
        (p.colors ?? []).some((c) => c.hex.trim().toUpperCase() === selectedColor)
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [scopedProducts, selectedColor, sortBy]);

  const similarProducts = useMemo(() => {
    if (!activeProduct) return [];
    return products
      .filter((p) => p.id !== activeProduct.id && p.category === activeProduct.category)
      .slice(0, 4);
  }, [activeProduct, products]);

  // Render secret admin panel only when backend confirms the unguessable route
  if (adminRoute.bootstrap?.valid && adminRoute.slug) {
    return (
      <AdminConsole
        slug={adminRoute.slug}
        bootstrap={adminRoute.bootstrap}
        onExitToStore={() => {
          window.history.replaceState(null, '', '/');
          setAdminRoute({ checked: true, slug: null, bootstrap: null });
        }}
      />
    );
  }

  const activeCategoryLabel =
    selectedCategory === 'all'
      ? null
      : categories.find((c) => c.id === selectedCategory)?.title ?? null;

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
      <div ref={backgroundRef} aria-hidden={hasOverlay || undefined}>
      <Header
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        showSearch={flags.showSearchButton}
        onOpenMenu={() => setIsMenuOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onLogoClick={() => {
          setWishlistOnly(false);
          setSelectedCategory('all');
          setSelectedColor('all');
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
            setSelectedColor('all');
            scrollToSection('collection');
          }}
        />

        {/* Categories */}
        {flags.showCategorySection && (
          <CategorySection
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {/* Single-Page Catalog Grid */}
        <section
          id="collection"
          aria-labelledby="collection-heading"
          className="scroll-mt-20 mx-auto max-w-[1280px] px-4 pb-16 pt-2 sm:px-6 lg:px-10 lg:pb-24"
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
              {flags.showSortBar && (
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
                        className={`whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722] ${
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
              )}

              {(wishlistOnly || selectedCategory !== 'all' || selectedColor !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setWishlistOnly(false);
                    setSelectedCategory('all');
                    setSelectedColor('all');
                  }}
                  className="whitespace-nowrap shrink-0 text-[13px] font-medium text-[#51463F] underline underline-offset-4 transition-colors hover:text-[#302722] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722]"
                >
                  نمایش همه
                </button>
              )}
            </div>
          </div>

          {/* Color Filter Bar (controlled via AdminConsole feature toggles; OFF by default) */}
          {flags.showColorFilter && colorFilterOptions.length > 1 && (
            <div
              className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 lg:mb-8"
              role="group"
              aria-label="فیلتر بر اساس رنگ"
            >
              <span className="ml-1 shrink-0 text-[12px] font-medium text-[#51463F]">
                رنگ:
              </span>
              <button
                type="button"
                onClick={() => setSelectedColor('all')}
                aria-pressed={selectedColor === 'all'}
                className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-full px-3.5 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722] ${
                  selectedColor === 'all'
                    ? 'bg-[#302722] text-[#F1E8DE]'
                    : 'border border-[#CDB9A8] bg-[#E9DED2]/60 text-[#51463F] hover:border-[#302722] hover:text-[#302722]'
                }`}
              >
                همه رنگ‌ها
              </button>
              {colorFilterOptions.map((opt) => {
                const active = selectedColor === opt.hex;
                return (
                  <button
                    key={opt.hex}
                    type="button"
                    onClick={() => setSelectedColor(active ? 'all' : opt.hex)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[36px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#302722] ${
                      active
                        ? 'bg-[#302722] text-[#F1E8DE]'
                        : 'border border-[#CDB9A8] bg-[#E9DED2]/60 text-[#302722] hover:border-[#302722]'
                    }`}
                  >
                    <span
                      className={`h-3.5 w-3.5 shrink-0 rounded-full border ${
                        active ? 'border-[#F1E8DE]/80' : 'border-[#302722]/25'
                      }`}
                      style={{ backgroundColor: opt.hex }}
                      aria-hidden="true"
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {visibleProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/55 px-6 py-14 text-center">
              <p className="text-[15px] font-medium text-[#302722]">
                {selectedColor !== 'all'
                  ? 'محصولی با این رنگ یافت نشد.'
                  : wishlistOnly
                    ? 'هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید.'
                    : 'محصولی در این دسته‌بندی یافت نشد.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setWishlistOnly(false);
                  setSelectedCategory('all');
                  setSelectedColor('all');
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
                  showWishlist={flags.showWishlist}
                  onToggleWishlist={handleToggleWishlist}
                  onSelect={openProduct}
                />
              ))}
            </div>
          )}
        </section>

        {flags.showBenefitsSection && (
          <BrandBenefits onOpenSizeGuide={() => setInfoModal('size-guide')} />
        )}
      </main>

      <Footer
        settings={settings}
        showNewsletter={flags.showNewsletter}
        onOpenInfo={setInfoModal}
        onOpenSupport={() => setIsSupportOpen(true)}
        onShowToast={showToast}
      />
      </div>

      {/* All inline public overlays — zero login page, zero admin links */}
      <MenuDrawer
        isOpen={isMenuOpen}
        categories={categories}
        wishlistCount={wishlistIds.length}
        showWishlist={flags.showWishlist}
        onClose={() => setIsMenuOpen(false)}
        onNavigateSection={(id) => {
          setWishlistOnly(false);
          scrollToSection(id);
        }}
        onSelectCategory={handleSelectCategory}
        onOpenWishlist={handleOpenWishlist}
        onOpenSupport={() => setIsSupportOpen(true)}
        onOpenInfo={setInfoModal}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        products={products}
        categories={categories}
        onClose={() => setIsSearchOpen(false)}
        onSelectProduct={openProduct}
        onSelectCategory={handleSelectCategory}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        products={products}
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
          setSelectedColor('all');
          scrollToSection('collection');
        }}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
        onOpenProduct={openProduct}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={cartItems}
        products={products}
        appliedCode={appliedCode}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderCreated={handleOrderCreated}
        onSubmittingChange={(val) => {
          checkoutSubmittingRef.current = val;
        }}
      />

      <SupportModal
        isOpen={isSupportOpen}
        settings={settings}
        onClose={() => setIsSupportOpen(false)}
        onCopy={handleCopySupport}
      />

      <ProductQuickView
        product={activeProduct}
        similarProducts={similarProducts}
        settings={settings}
        isWishlisted={activeProduct ? wishlistIds.includes(activeProduct.id) : false}
        showWishlist={flags.showWishlist}
        showSimilarProducts={flags.showSimilarProducts}
        onClose={closeProduct}
        onSelectProduct={openProduct}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onOpenSizeGuide={() => setInfoModal('size-guide')}
        onOpenSupport={() => setIsSupportOpen(true)}
        onSubscribeRestock={handleSubscribeRestock}
        onShareProduct={handleShareProduct}
      />

      <InfoModal
        type={infoModal}
        settings={settings}
        onClose={() => setInfoModal(null)}
      />

      {showFloatingSupport && !hasOverlay && !toast && (
        <div className="animate-fade-slide-up fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-4 z-40 flex items-center gap-1 rounded-full border border-[#CDB9A8] bg-[#302722] p-1 text-[#F1E8DE] shadow-lg sm:bottom-6 sm:left-6">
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
          className="animate-fade-slide-up pointer-events-none fixed inset-x-4 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-[75] flex justify-center"
        >
          <p className="rounded-full bg-[#302722] px-6 py-3 text-[13px] font-medium text-[#F1E8DE] shadow-lg">
            {toast}
          </p>
        </div>
      )}
    </div>
  );
}
