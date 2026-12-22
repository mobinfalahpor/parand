import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Bell,
  Check,
  Database,
  FolderOpen,
  ImagePlus,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  ADMIN_IMAGE_CHOICES,
  CATEGORIES,
  DEFAULT_FEATURE_FLAGS,
  DEFAULT_STORE_SETTINGS,
  INITIAL_DISCOUNT_CODES,
  INITIAL_PRODUCTS,
} from '../data/catalog';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  googleProvider,
} from '../lib/firebase';
import { sanitizeExternalUrl, sanitizeImageUrl } from '../lib/safeUrl';
import {
  adminDeleteCategory,
  adminDeleteDiscount,
  adminDeleteProduct,
  adminFetchDiscounts,
  adminFetchOrders,
  adminFetchRestockAlerts,
  adminSaveCategory,
  adminSaveDiscount,
  adminSaveProduct,
  adminSaveStoreSettings,
  adminSeedInitialData,
  adminUpdateOrderStatus,
  adminUpdateRestockAlertStatus,
  fetchPublicCategories,
  fetchPublicProducts,
  fetchStoreSettings,
} from '../lib/storeRepo';
import type {
  CategoryItem,
  DiscountCode,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductColorOption,
  ProductGalleryItem,
  ProductSize,
  RestockAlert,
  StoreFeatureFlags,
  StoreSettings,
} from '../types';
import { formatToman, toPersianDigits } from '../utils/format';

export interface AdminBootstrapInfo {
  valid: boolean;
  usernameHint?: string;
  envManaged?: boolean;
  needsSetup?: boolean;
  gateways?: {
    bank: boolean;
    torobpay: boolean;
    digipay: boolean;
  };
}

interface AdminConsoleProps {
  slug: string;
  bootstrap: AdminBootstrapInfo;
  onExitToStore: () => void;
}

type AdminTab = 'products' | 'categories' | 'orders' | 'alerts' | 'discounts' | 'settings';

const ALL_SIZES: ProductSize[] = ['۳۶', '۳۸', '۴۰', '۴۲'];

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  awaiting_gateway: 'در انتظار پرداخت',
  preparing: 'در حال آماده‌سازی',
  shipped: 'ارسال شده',
  delivered: 'تحویل شده',
  cancelled: 'لغو شده',
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  awaiting_gateway: 'در انتظار درگاه',
  pending_verification: 'در حال بررسی',
  paid: 'پرداخت شده',
  failed: 'ناموفق',
  cancelled: 'لغو شده',
};

const PAYMENT_METHOD_LABELS: Record<OrderRecord['paymentMethod'], string> = {
  bank: 'درگاه بانکی',
  torobpay: 'ترب‌پی',
  digipay: 'دیجی‌پی',
};

function createSlugFromText(input: string, fallback: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || fallback;
}

function compressImageToDataUrl(file: File, maxDim = 900, maxChars = 250000): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('خواندن فایل ناموفق بود.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('فایل تصویر معتبر نیست.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('مرورگر از فشرده‌سازی تصویر پشتیبانی نمی‌کند.'));
          return;
        }
        ctx.fillStyle = '#F1E8DE';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let result = canvas.toDataURL('image/jpeg', quality);
        while (result.length > maxChars && quality > 0.35) {
          quality -= 0.1;
          result = canvas.toDataURL('image/jpeg', quality);
        }
        if (result.length > maxChars) {
          const smaller = document.createElement('canvas');
          smaller.width = Math.max(1, Math.round(width * 0.65));
          smaller.height = Math.max(1, Math.round(height * 0.65));
          const sctx = smaller.getContext('2d');
          if (sctx) {
            sctx.fillStyle = '#F1E8DE';
            sctx.fillRect(0, 0, smaller.width, smaller.height);
            sctx.drawImage(img, 0, 0, smaller.width, smaller.height);
            result = smaller.toDataURL('image/jpeg', 0.68);
          }
        }
        if (result.length > 340000) {
          reject(new Error('حجم تصویر پس از فشرده‌سازی هنوز زیاد است. لطفاً تصویر کوچک‌تری انتخاب کنید.'));
          return;
        }
        resolve(result);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function emptyProductDraft(categories: CategoryItem[]): Product {
  const firstCat = categories[0] ?? { id: 'dress', title: 'پیراهن' };
  const uid = `p-${Date.now().toString(36)}`;
  return {
    id: uid,
    slug: uid,
    name: '',
    category: firstCat.id,
    categoryLabel: firstCat.title,
    price: 0,
    compareAtPrice: undefined,
    image: ADMIN_IMAGE_CHOICES[0]?.src ?? '',
    gallery: [],
    colorName: 'اسپرسو',
    colors: [{ name: 'اسپرسو', hex: '#302722' }],
    lengthInfo: '',
    fitInfo: '',
    fabric: '',
    features: [],
    exchangeNote: '',
    description: '',
    sizes: [...ALL_SIZES],
    stock: { '۳۶': 2, '۳۸': 2, '۴۰': 2, '۴۲': 2 },
    available: true,
  };
}

export function AdminConsole({ slug, bootstrap, onExitToStore }: AdminConsoleProps) {
  // Layer 1: Server-side session token (memory only — never localStorage)
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string>(bootstrap.usernameHint || '');
  const [loginUser, setLoginUser] = useState<string>(bootstrap.usernameHint || '');
  const [loginPass, setLoginPass] = useState('');
  const [loginPassConfirm, setLoginPassConfirm] = useState('');
  const [needsSetup, setNeedsSetup] = useState(Boolean(bootstrap.needsSetup));
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Layer 2: Firebase Google Sign-In for Firestore RBAC
  const [fbUser, setFbUser] = useState<User | null>(auth.currentUser);
  const [fbBusy, setFbBusy] = useState(false);
  const [fbError, setFbError] = useState<string | null>(null);

  // Console state
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  // Central Firestore collections
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [alerts, setAlerts] = useState<RestockAlert[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);

  // UI filters & confirmations
  const [productQuery, setProductQuery] = useState('');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [featuresText, setFeaturesText] = useState('');
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newGalleryLabel, setNewGalleryLabel] = useState('');
  const [newGalleryColor, setNewGalleryColor] = useState('');
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#302722');
  const [newColorImg, setNewColorImg] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmSeed, setConfirmSeed] = useState(false);
  const [saving, setSaving] = useState(false);

  // Category form state
  const [catId, setCatId] = useState('');
  const [catTitle, setCatTitle] = useState('');
  const [catOrder, setCatOrder] = useState('0');
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);

  // Discount form state
  const [discCode, setDiscCode] = useState('');
  const [discType, setDiscType] = useState<'percent' | 'fixed'>('percent');
  const [discValue, setDiscValue] = useState('10');
  const [discLabel, setDiscLabel] = useState('');

  const notify = useCallback((msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage((prev) => (prev === msg ? null : prev)), 3600);
  }, []);

  const notifyError = useCallback((msg: string) => {
    setStatusMessage(null);
    setErrorMessage(msg);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
    });
    return () => unsub();
  }, []);

  const isFbAdmin =
    Boolean(fbUser?.emailVerified) &&
    fbUser?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  const loadAllData = useCallback(async () => {
    setDataLoading(true);
    setErrorMessage(null);
    try {
      const [prods, cats, storeCfg, ordList, alertList, discList] = await Promise.all([
        fetchPublicProducts(),
        fetchPublicCategories(),
        fetchStoreSettings(),
        adminFetchOrders(),
        adminFetchRestockAlerts(),
        adminFetchDiscounts(),
      ]);
      setProducts(prods.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)));
      setCategories(cats);
      if (storeCfg) {
        setSettings({
          ...DEFAULT_STORE_SETTINGS,
          ...storeCfg,
          featureFlags: {
            ...DEFAULT_FEATURE_FLAGS,
            ...(storeCfg.featureFlags ?? {}),
          },
        });
      }
      setOrders(ordList.sort((a, b) => b.id.localeCompare(a.id)));
      setAlerts(alertList);
      setDiscounts(discList);
    } catch {
      notifyError('بارگذاری اطلاعات از دیتابیس انجام نشد. دسترسی حساب گوگل را بررسی کنید.');
    } finally {
      setDataLoading(false);
    }
  }, [notifyError]);

  useEffect(() => {
    if (sessionToken && isFbAdmin) {
      void loadAllData();
    }
  }, [sessionToken, isFbAdmin, loadAllData]);

  // --- Layer 1 Handlers ---
  const handleServerAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (needsSetup && loginPass !== loginPassConfirm) {
      setAuthError('تکرار رمز عبور یکسان نیست.');
      return;
    }
    setAuthLoading(true);
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          username: loginUser.trim(),
          password: loginPass,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        username?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'ورود ناموفق بود.');
        return;
      }
      setSessionToken(data.token);
      setAdminUsername(data.username || loginUser.trim());
      setNeedsSetup(false);
      setLoginPass('');
      setLoginPassConfirm('');
    } catch {
      setAuthError('ارتباط با سرور برقرار نشد.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleServerLogout = async () => {
    if (sessionToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${sessionToken}` },
        });
      } catch {
        // Session will expire server-side
      }
    }
    setSessionToken(null);
    setLoginPass('');
    setProducts([]);
    setOrders([]);
    setAlerts([]);
    setDiscounts([]);
    setCategories([]);
  };

  // --- Layer 2 Handlers ---
  const handleGoogleSignIn = async () => {
    setFbError(null);
    setFbBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (
        !cred.user.emailVerified ||
        cred.user.email?.toLowerCase() !== BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()
      ) {
        await signOut(auth);
        setFbError('این حساب گوگل مجوز دسترسی مدیریتی به دیتابیس را ندارد.');
      }
    } catch {
      setFbError('ورود با حساب گوگل انجام نشد.');
    } finally {
      setFbBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await signOut(auth);
    setProducts([]);
    setOrders([]);
    setAlerts([]);
    setDiscounts([]);
    setCategories([]);
  };

  // --- Seed Action ---
  const handleSeedDatabase = async () => {
    if (!confirmSeed) {
      setConfirmSeed(true);
      return;
    }
    setSaving(true);
    try {
      await adminSeedInitialData(
        INITIAL_PRODUCTS,
        CATEGORIES,
        INITIAL_DISCOUNT_CODES,
        DEFAULT_STORE_SETTINGS
      );
      setConfirmSeed(false);
      await loadAllData();
      notify('داده‌های اولیه با موفقیت در دیتابیس مرکزی ذخیره شد.');
    } catch {
      notifyError('ذخیره داده‌های اولیه ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  // --- Product CRUD ---
  const openNewProduct = () => {
    const draft = emptyProductDraft(categories.length ? categories : CATEGORIES);
    setIsNewProduct(true);
    setEditingProduct(draft);
    setFeaturesText('');
    setNewGalleryUrl('');
    setNewGalleryLabel('');
    setNewGalleryColor('');
    setNewColorName('');
    setNewColorImg('');
  };

  const openEditProduct = (p: Product) => {
    setIsNewProduct(false);
    setEditingProduct({
      ...p,
      sizes: p.sizes?.length ? [...p.sizes] : [...ALL_SIZES],
      stock: { ...p.stock },
      colors: p.colors ? p.colors.map((c) => ({ ...c })) : [],
      gallery: p.gallery ? p.gallery.map((g) => ({ ...g })) : [],
      features: p.features ? [...p.features] : [],
    });
    setFeaturesText((p.features ?? []).join('\n'));
    setNewGalleryUrl('');
    setNewGalleryLabel('');
    setNewGalleryColor('');
    setNewColorName('');
    setNewColorImg('');
  };

  const handleImageFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingProduct) return;
    setUploadingImage(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      const item: ProductGalleryItem = {
        src: dataUrl,
        label: newGalleryLabel.trim() || 'نمای محصول',
        ...(newGalleryColor.trim() ? { colorName: newGalleryColor.trim() } : {}),
      };
      setEditingProduct((prev) => {
        if (!prev) return prev;
        const gallery = [...(prev.gallery ?? []), item];
        return {
          ...prev,
          image: prev.image || dataUrl,
          gallery,
        };
      });
      setNewGalleryLabel('');
      setNewGalleryColor('');
      notify('تصویر فشرده‌سازی و به گالری اضافه شد.');
    } catch (err) {
      notifyError(err instanceof Error ? err.message : 'خطا در بارگذاری تصویر.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddGalleryUrl = () => {
    if (!editingProduct) return;
    const safe = sanitizeImageUrl(newGalleryUrl);
    if (!safe) {
      notifyError('لینک تصویر معتبر نیست (با https:// شروع شود).');
      return;
    }
    setEditingProduct((prev) => {
      if (!prev) return prev;
      const gallery = [
        ...(prev.gallery ?? []),
        {
          src: safe,
          label: newGalleryLabel.trim() || 'تصویر محصول',
          ...(newGalleryColor.trim() ? { colorName: newGalleryColor.trim() } : {}),
        },
      ];
      return { ...prev, image: prev.image || safe, gallery };
    });
    setNewGalleryUrl('');
    setNewGalleryLabel('');
    setNewGalleryColor('');
  };

  const handleAddBundledImage = (choice: { label: string; src: string }) => {
    if (!editingProduct) return;
    setEditingProduct((prev) => {
      if (!prev) return prev;
      const gallery = [...(prev.gallery ?? []), { src: choice.src, label: choice.label }];
      return { ...prev, image: prev.image || choice.src, gallery };
    });
  };

  const handleAddColorOption = () => {
    if (!editingProduct || !newColorName.trim()) return;
    const safeImg = newColorImg.trim() ? sanitizeImageUrl(newColorImg) : '';
    const opt: ProductColorOption = {
      name: newColorName.trim(),
      hex: /^#[0-9a-fA-F]{3,8}$/.test(newColorHex.trim()) ? newColorHex.trim() : '#302722',
      ...(safeImg ? { image: safeImg } : {}),
    };
    setEditingProduct((prev) =>
      prev ? { ...prev, colors: [...(prev.colors ?? []), opt] } : prev
    );
    setNewColorName('');
    setNewColorImg('');
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.trim()) {
      notifyError('نام محصول الزامی است.');
      return;
    }
    if (!editingProduct.image.trim()) {
      notifyError('حداقل یک تصویر اصلی برای محصول انتخاب کنید.');
      return;
    }
    const catList = categories.length ? categories : CATEGORIES;
    const matchedCat = catList.find((c) => c.id === editingProduct.category);
    const totalStock = editingProduct.sizes.reduce(
      (sum, s) => sum + Math.max(0, Number(editingProduct.stock[s] ?? 0)),
      0
    );
    const normalized: Product = {
      ...editingProduct,
      slug: createSlugFromText(editingProduct.slug || '', editingProduct.id),
      categoryLabel: matchedCat?.title || editingProduct.categoryLabel || 'پوشاک',
      price: Math.max(0, Math.round(Number(editingProduct.price) || 0)),
      compareAtPrice:
        editingProduct.compareAtPrice && Number(editingProduct.compareAtPrice) > 0
          ? Math.round(Number(editingProduct.compareAtPrice))
          : undefined,
      features: featuresText
        .split(/\n|،/)
        .map((f) => f.trim())
        .filter(Boolean)
        .slice(0, 12),
      available: editingProduct.available && totalStock > 0 ? true : editingProduct.available,
    };

    setSaving(true);
    try {
      await adminSaveProduct(normalized);
      await loadAllData();
      setEditingProduct(null);
      notify(isNewProduct ? 'محصول جدید ذخیره شد.' : 'ویرایش محصول ذخیره شد.');
    } catch {
      notifyError('ذخیره محصول ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStockChange = async (product: Product, size: ProductSize, delta: number) => {
    const nextQty = Math.max(0, (product.stock[size] ?? 0) + delta);
    const nextStock = { ...product.stock, [size]: nextQty };
    const total = product.sizes.reduce((sum, s) => sum + (nextStock[s] ?? 0), 0);
    const updated: Product = { ...product, stock: nextStock, available: total > 0 };
    try {
      await adminSaveProduct(updated);
      setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
    } catch {
      notifyError('به‌روزرسانی موجودی ناموفق بود.');
    }
  };

  const handleToggleProductAvailability = async (product: Product) => {
    const updated: Product = { ...product, available: !product.available };
    try {
      await adminSaveProduct(updated);
      setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
      notify(updated.available ? 'محصول فعال شد.' : 'محصول به‌عنوان ناموجود ثبت شد.');
    } catch {
      notifyError('تغییر وضعیت محصول ناموفق بود.');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    setSaving(true);
    try {
      await adminDeleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setConfirmDeleteId(null);
      notify('محصول حذف شد.');
    } catch {
      notifyError('حذف محصول ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  // --- Categories CRUD ---
  const handleSaveCategory = async (e: FormEvent) => {
    e.preventDefault();
    const clean = createSlugFromText(catId, '');
    if (!clean || !catTitle.trim()) {
      notifyError('شناسه انگلیسی و عنوان فارسی دسته‌بندی الزامی است.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveCategory(
        { id: clean, title: catTitle.trim(), sortOrder: Number(catOrder) || 0 },
        Number(catOrder) || 0
      );
      setCatId('');
      setCatTitle('');
      setCatOrder('0');
      await loadAllData();
      notify('دسته‌بندی ذخیره شد.');
    } catch {
      notifyError('ذخیره دسته‌بندی ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setSaving(true);
    try {
      await adminDeleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setConfirmDeleteCatId(null);
      notify('دسته‌بندی حذف شد.');
    } catch {
      notifyError('حذف دسته‌بندی ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  // --- Orders & Alerts ---
  const handleOrderChange = async (
    orderId: string,
    status: OrderStatus,
    paymentStatus?: PaymentStatus
  ) => {
    try {
      await adminUpdateOrderStatus(orderId, status, paymentStatus);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status, ...(paymentStatus ? { paymentStatus } : {}) }
            : o
        )
      );
      notify('وضعیت سفارش به‌روزرسانی شد.');
    } catch {
      notifyError('تغییر وضعیت سفارش ناموفق بود.');
    }
  };

  const handleAlertToggle = async (alert: RestockAlert) => {
    const nextStatus = alert.status === 'new' ? 'notified' : 'new';
    try {
      await adminUpdateRestockAlertStatus(alert.id, nextStatus);
      setAlerts((prev) =>
        prev.map((a) => (a.id === alert.id ? { ...a, status: nextStatus } : a))
      );
    } catch {
      notifyError('تغییر وضعیت اطلاع‌رسانی ناموفق بود.');
    }
  };

  // --- Discounts ---
  const handleSaveDiscount = async (e: FormEvent) => {
    e.preventDefault();
    const code = discCode.trim().toUpperCase();
    const value = Number(discValue);
    if (!/^[A-Z0-9_-]{2,40}$/.test(code) || !Number.isFinite(value) || value <= 0) {
      notifyError('کد تخفیف (حروف انگلیسی/عدد) و مقدار معتبر وارد کنید.');
      return;
    }
    if (discType === 'percent' && value > 100) {
      notifyError('درصد تخفیف نمی‌تواند بیشتر از ۱۰۰ باشد.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveDiscount({
        code,
        type: discType,
        value,
        active: true,
        label: discLabel.trim() || (discType === 'percent' ? `${toPersianDigits(value)}٪ تخفیف` : `${formatToman(value)} تخفیف`),
      });
      setDiscCode('');
      setDiscValue('10');
      setDiscLabel('');
      await loadAllData();
      notify('کد تخفیف ذخیره شد.');
    } catch {
      notifyError('ذخیره کد تخفیف ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDiscount = async (dc: DiscountCode) => {
    try {
      await adminSaveDiscount({ ...dc, active: !dc.active });
      setDiscounts((prev) =>
        prev.map((d) => (d.code === dc.code ? { ...d, active: !d.active } : d))
      );
    } catch {
      notifyError('تغییر وضعیت کد تخفیف ناموفق بود.');
    }
  };

  const handleDeleteDiscount = async (code: string) => {
    try {
      await adminDeleteDiscount(code);
      setDiscounts((prev) => prev.filter((d) => d.code !== code));
      notify('کد تخفیف حذف شد.');
    } catch {
      notifyError('حذف کد تخفیف ناموفق بود.');
    }
  };

  // --- Settings ---
  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    const urlFields: (keyof StoreSettings)[] = [
      'phoneHref',
      'whatsappUrl',
      'telegramUrl',
      'instagramUrl',
      'eitaaUrl',
      'baleUrl',
      'pinterestUrl',
    ];
    for (const key of urlFields) {
      const val = settings[key];
      if (typeof val === 'string' && val.trim() && !sanitizeExternalUrl(val)) {
        notifyError(`لینک فیلد ${key} نامعتبر است. لینک‌ها باید با https:// یا tel: شروع شوند.`);
        return;
      }
    }
    setSaving(true);
    try {
      await adminSaveStoreSettings(settings);
      notify('تنظیمات تماس و شبکه‌های اجتماعی ذخیره شد.');
    } catch {
      notifyError('ذخیره تنظیمات ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
    );
  }, [products, productQuery]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const inputClass =
    'w-full min-h-[44px] rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-[14px] text-[#302722] outline-none placeholder:text-[#A99A8B] focus:border-[#302722]';
  const labelClass = 'mb-1.5 block text-[12px] font-medium text-[#51463F]';

  // --- Gate 1 View: Server-Side Username & Password ---
  if (!sessionToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F1E8DE] px-4 py-12 text-[#302722]">
        <div className="w-full max-w-[420px] rounded-3xl border border-[#DCCABB] bg-[#E9DED2] p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#302722] text-[#F1E8DE]">
              <Lock className="h-5 w-5" strokeWidth={1.5} />
            </span>
            <div>
              <h1 className="text-[19px] font-semibold">
                {needsSetup ? 'تنظیم اولیه رمز مدیریت' : 'ورود به پنل مدیریت'}
              </h1>
              <p className="text-[12px] text-[#51463F]">پرند استایل — دسترسی محدود</p>
            </div>
          </div>

          {needsSetup && (
            <p className="mb-4 rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] p-3 text-[12px] leading-relaxed text-[#51463F]">
              رمز عبور هنوز در سرور تنظیم نشده است. یک رمز حداقل ۱۰ کاراکتری تعیین کنید تا به‌صورت هش‌شده ذخیره شود.
            </p>
          )}

          <form onSubmit={handleServerAuthSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-user" className={labelClass}>
                نام کاربری
              </label>
              <input
                id="admin-user"
                type="text"
                dir="ltr"
                autoComplete="username"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className={labelClass}>
                رمز عبور
              </label>
              <input
                id="admin-pass"
                type="password"
                dir="ltr"
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className={inputClass}
                minLength={needsSetup ? 10 : 1}
                required
              />
            </div>

            {needsSetup && (
              <div>
                <label htmlFor="admin-pass-confirm" className={labelClass}>
                  تکرار رمز عبور
                </label>
                <input
                  id="admin-pass-confirm"
                  type="password"
                  dir="ltr"
                  autoComplete="new-password"
                  value={loginPassConfirm}
                  onChange={(e) => setLoginPassConfirm(e.target.value)}
                  className={inputClass}
                  minLength={10}
                  required
                />
              </div>
            )}

            {authError && (
              <p className="rounded-xl bg-[#302722]/10 px-3.5 py-2.5 text-[12px] font-medium text-[#302722]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#302722] text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] disabled:opacity-60"
            >
              {authLoading ? 'در حال بررسی...' : needsSetup ? 'ذخیره رمز و ورود' : 'ورود'}
            </button>
          </form>

          <button
            type="button"
            onClick={onExitToStore}
            className="mt-5 block w-full text-center text-[12px] text-[#51463F] underline underline-offset-4 hover:text-[#302722]"
          >
            بازگشت به فروشگاه
          </button>
        </div>
      </div>
    );
  }

  // --- Gate 2 View: Connect Verified Google Account for Firestore Rules ---
  if (!isFbAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F1E8DE] px-4 py-12 text-[#302722]">
        <div className="w-full max-w-[440px] rounded-3xl border border-[#DCCABB] bg-[#E9DED2] p-6 sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#302722] text-[#F1E8DE]">
              <Database className="h-5 w-5" strokeWidth={1.5} />
            </span>
            <div>
              <h1 className="text-[18px] font-semibold">تأیید دسترسی دیتابیس مرکزی</h1>
              <p className="text-[12px] text-[#51463F]">مرحله دوم احراز هویت ({adminUsername})</p>
            </div>
          </div>

          <p className="mb-5 text-[13px] leading-relaxed text-[#51463F]">
            برای خواندن سفارش‌ها و ویرایش مرکزی محصولات، با حساب گوگل مجاز فروشگاه وارد شوید.
          </p>

          {fbError && (
            <p className="mb-4 rounded-xl bg-[#302722]/10 px-3.5 py-2.5 text-[12px] font-medium text-[#302722]">
              {fbError}
            </p>
          )}

          <button
            type="button"
            disabled={fbBusy}
            onClick={handleGoogleSignIn}
            className="flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#302722] text-[14px] font-medium text-[#F1E8DE] transition-colors hover:bg-[#51463F] disabled:opacity-60"
          >
            {fbBusy ? 'در حال اتصال...' : 'اتصال حساب گوگل مدیر'}
          </button>

          <div className="mt-5 flex items-center justify-between text-[12px] text-[#51463F]">
            <button
              type="button"
              onClick={handleServerLogout}
              className="underline underline-offset-4 hover:text-[#302722]"
            >
              خروج از حساب مدیریت
            </button>
            <button
              type="button"
              onClick={onExitToStore}
              className="underline underline-offset-4 hover:text-[#302722]"
            >
              بازگشت به فروشگاه
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof Package; count?: number }[] = [
    { id: 'products', label: 'محصولات', icon: Package, count: products.length },
    { id: 'categories', label: 'دسته‌بندی‌ها', icon: FolderOpen, count: categories.length },
    { id: 'orders', label: 'سفارش‌ها', icon: ShoppingBag, count: orders.length },
    { id: 'alerts', label: 'اطلاع‌رسانی موجودی', icon: Bell, count: alerts.filter((a) => a.status === 'new').length },
    { id: 'discounts', label: 'کدهای تخفیف', icon: Tag, count: discounts.length },
    { id: 'settings', label: 'تنظیمات و تماس', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F1E8DE] text-[#302722]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#DCCABB] bg-[#E9DED2]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-10">
          <div>
            <h1 className="text-[18px] font-semibold">مدیریت فروشگاه پرند استایل</h1>
            <p className="text-[11px] text-[#51463F]">
              کاربر: {adminUsername} • متصل به دیتابیس مرکزی
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAllData()}
              disabled={dataLoading}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CDB9A8] bg-[#F1E8DE] px-3.5 text-[12px] font-medium hover:border-[#302722]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
              <span>بروزرسانی</span>
            </button>

            <button
              type="button"
              onClick={handleSeedDatabase}
              disabled={saving}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium transition-colors ${
                confirmSeed
                  ? 'bg-[#302722] text-[#F1E8DE]'
                  : 'border border-[#CDB9A8] bg-[#F1E8DE] hover:border-[#302722]'
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              <span>
                {confirmSeed ? 'تأیید بارگذاری اولیه' : 'بارگذاری داده‌های اولیه در دیتابیس'}
              </span>
            </button>

            <button
              type="button"
              onClick={onExitToStore}
              className="inline-flex min-h-[38px] items-center rounded-full border border-[#CDB9A8] px-3.5 text-[12px] hover:border-[#302722]"
            >
              مشاهده فروشگاه
            </button>

            <button
              type="button"
              onClick={async () => {
                await handleGoogleSignOut();
                await handleServerLogout();
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#302722] px-3.5 text-[12px] font-medium text-[#F1E8DE] hover:bg-[#51463F]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="mx-auto flex max-w-[1280px] gap-1.5 overflow-x-auto px-4 pb-3 sm:px-6 lg:px-10">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-[#302722] text-[#F1E8DE]'
                    : 'bg-[#F1E8DE] text-[#51463F] hover:text-[#302722]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span className="tabular-persian text-[11px] opacity-80">
                    ({toPersianDigits(tab.count)})
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-10">
        {statusMessage && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-[#CDB9A8] bg-[#E9DED2] px-4 py-3 text-[13px] font-medium">
            <Check className="h-4 w-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl bg-[#302722] px-4 py-3 text-[13px] text-[#F1E8DE]">
            <span>{errorMessage}</span>
            <button type="button" onClick={() => setErrorMessage(null)} aria-label="بستن پیام خطا">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Gateway Status Notice */}
        <div className="mb-6 rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/60 px-4 py-3 text-[12px] text-[#51463F]">
          وضعیت درگاه پرداخت آنلاین:{' '}
          <strong className="text-[#302722]">
            {bootstrap.gateways?.bank
              ? 'زرین‌پال متصل است'
              : 'در انتظار تنظیم کلید پذیرنده (سفارش‌ها با وضعیت «در انتظار پرداخت» ثبت می‌شوند)'}
          </strong>
        </div>

        {/* --- TAB: PRODUCTS --- */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-[340px]">
                <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A99A8B]" />
                <input
                  type="text"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  placeholder="جستجوی نام، دسته‌بندی یا شناسه..."
                  className={`${inputClass} pr-10`}
                />
              </div>
              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#302722] px-5 text-[13px] font-medium text-[#F1E8DE] hover:bg-[#51463F]"
              >
                <Plus className="h-4 w-4" />
                <span>افزودن محصول جدید</span>
              </button>
            </div>

            {products.length === 0 ? (
              <div className="rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/50 p-10 text-center text-[14px] text-[#51463F]">
                هنوز محصولی در دیتابیس مرکزی ثبت نشده است. می‌توانید محصول جدید اضافه کنید یا روی «بارگذاری داده‌های اولیه در دیتابیس» بزنید.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredProducts.map((p) => {
                  const totalStock = p.sizes.reduce((s, sz) => s + (p.stock[sz] ?? 0), 0);
                  return (
                    <article
                      key={p.id}
                      className="flex flex-col gap-3 rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/60 p-4"
                    >
                      <div className="flex gap-3.5">
                        <img
                          src={sanitizeImageUrl(p.image)}
                          alt={p.name}
                          className="h-24 w-20 shrink-0 rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="truncate text-[15px] font-semibold">{p.name}</h3>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                p.available && totalStock > 0
                                  ? 'bg-[#302722] text-[#F1E8DE]'
                                  : 'bg-[#CDB9A8]/70 text-[#302722]'
                              }`}
                            >
                              {p.available && totalStock > 0 ? 'موجود' : 'ناموجود'}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12px] text-[#51463F]">
                            {p.categoryLabel} • {p.colorName}
                          </p>
                          <div className="mt-1.5 flex items-center gap-2 text-[13px]">
                            <span className="tabular-persian font-semibold">
                              {formatToman(p.price)}
                            </span>
                            {p.compareAtPrice && p.compareAtPrice > p.price && (
                              <span className="tabular-persian text-[11px] text-[#A99A8B] line-through">
                                {formatToman(p.compareAtPrice)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 border-t border-[#DCCABB] pt-3">
                        {p.sizes.map((sz) => (
                          <div
                            key={sz}
                            className="inline-flex items-center gap-1 rounded-full border border-[#CDB9A8] bg-[#F1E8DE] px-2 py-1 text-[11px]"
                          >
                            <span className="font-medium">{sz}:</span>
                            <button
                              type="button"
                              onClick={() => void handleQuickStockChange(p, sz, -1)}
                              className="px-1 text-[#51463F] hover:text-[#302722]"
                              aria-label={`کاهش موجودی سایز ${sz}`}
                            >
                              -
                            </button>
                            <span className="tabular-persian min-w-[14px] text-center font-semibold">
                              {toPersianDigits(p.stock[sz] ?? 0)}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleQuickStockChange(p, sz, 1)}
                              className="px-1 text-[#51463F] hover:text-[#302722]"
                              aria-label={`افزایش موجودی سایز ${sz}`}
                            >
                              +
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#CDB9A8] bg-[#F1E8DE] px-3 py-1.5 text-[12px] font-medium hover:border-[#302722]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>ویرایش</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleProductAvailability(p)}
                          className="rounded-full border border-[#CDB9A8] bg-[#F1E8DE] px-3 py-1.5 text-[12px] hover:border-[#302722]"
                        >
                          {p.available ? 'علامت ناموجود' : 'فعال کردن'}
                        </button>
                        {confirmDeleteId === p.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDeleteProduct(p.id)}
                              className="rounded-full bg-[#302722] px-3 py-1.5 text-[12px] text-[#F1E8DE]"
                            >
                              تأیید حذف
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[12px] text-[#51463F]"
                            >
                              انصراف
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="mr-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] text-[#51463F] hover:text-[#302722]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>حذف</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* --- TAB: CATEGORIES --- */}
        {activeTab === 'categories' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleSaveCategory}
              className="space-y-4 rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/70 p-5"
            >
              <h2 className="text-[16px] font-semibold">افزودن / ویرایش دسته‌بندی</h2>
              <div>
                <label className={labelClass}>شناسه انگلیسی (مثال: scarf)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={catId}
                  onChange={(e) => setCatId(e.target.value)}
                  className={inputClass}
                  placeholder="dress"
                  required
                />
              </div>
              <div>
                <label className={labelClass}>عنوان فارسی</label>
                <input
                  type="text"
                  value={catTitle}
                  onChange={(e) => setCatTitle(e.target.value)}
                  className={inputClass}
                  placeholder="شال و روسری"
                  required
                />
              </div>
              <div>
                <label className={labelClass}>ترتیب نمایش</label>
                <input
                  type="number"
                  value={catOrder}
                  onChange={(e) => setCatOrder(e.target.value)}
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] w-full rounded-full bg-[#302722] text-[13px] font-medium text-[#F1E8DE] hover:bg-[#51463F]"
              >
                ذخیره دسته‌بندی
              </button>
            </form>

            <div className="space-y-3 lg:col-span-2">
              {categories.length === 0 ? (
                <p className="rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/50 p-6 text-[13px] text-[#51463F]">
                  دسته‌بندی‌ای در دیتابیس مرکزی وجود ندارد.
                </p>
              ) : (
                categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/60 px-4 py-3.5"
                  >
                    <div>
                      <p className="text-[14px] font-semibold">{cat.title}</p>
                      <p dir="ltr" className="text-right text-[11px] text-[#51463F]">
                        {cat.id} • ترتیب: {cat.sortOrder ?? 0}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCatId(cat.id);
                          setCatTitle(cat.title);
                          setCatOrder(String(cat.sortOrder ?? 0));
                        }}
                        className="rounded-full border border-[#CDB9A8] bg-[#F1E8DE] px-3 py-1.5 text-[12px]"
                      >
                        ویرایش
                      </button>
                      {confirmDeleteCatId === cat.id ? (
                        <button
                          type="button"
                          onClick={() => void handleDeleteCategory(cat.id)}
                          className="rounded-full bg-[#302722] px-3 py-1.5 text-[12px] text-[#F1E8DE]"
                        >
                          تأیید حذف
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCatId(cat.id)}
                          className="px-2 py-1 text-[12px] text-[#51463F] hover:text-[#302722]"
                        >
                          حذف
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* --- TAB: ORDERS --- */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(['all', 'awaiting_gateway', 'preparing', 'shipped', 'delivered', 'cancelled'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium ${
                      orderFilter === st
                        ? 'bg-[#302722] text-[#F1E8DE]'
                        : 'border border-[#CDB9A8] bg-[#F1E8DE] text-[#51463F]'
                    }`}
                  >
                    {st === 'all' ? 'همه سفارش‌ها' : ORDER_STATUS_LABELS[st]}
                  </button>
                )
              )}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/50 p-10 text-center text-[14px] text-[#51463F]">
                سفارشی با این فیلتر ثبت نشده است.
              </div>
            ) : (
              filteredOrders.map((order) => (
                <article
                  key={order.id}
                  className="space-y-3 rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/60 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DCCABB] pb-3">
                    <div>
                      <p className="text-[14px] font-semibold">
                        کد پیگیری: <span dir="ltr">{order.trackingCode}</span>
                      </p>
                      <p className="text-[12px] text-[#51463F]">
                        {order.createdAtLabel} • {PAYMENT_METHOD_LABELS[order.paymentMethod]} (
                        {PAYMENT_STATUS_LABELS[order.paymentStatus]})
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          void handleOrderChange(order.id, e.target.value as OrderStatus)
                        }
                        className="min-h-[38px] rounded-full border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[12px]"
                        aria-label="تغییر وضعیت سفارش"
                      >
                        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((k) => (
                          <option key={k} value={k}>
                            {ORDER_STATUS_LABELS[k]}
                          </option>
                        ))}
                      </select>
                      <select
                        value={order.paymentStatus}
                        onChange={(e) =>
                          void handleOrderChange(
                            order.id,
                            order.status,
                            e.target.value as PaymentStatus
                          )
                        }
                        className="min-h-[38px] rounded-full border border-[#CDB9A8] bg-[#F1E8DE] px-3 text-[12px]"
                        aria-label="تغییر وضعیت پرداخت"
                      >
                        {(Object.keys(PAYMENT_STATUS_LABELS) as PaymentStatus[]).map((k) => (
                          <option key={k} value={k}>
                            {PAYMENT_STATUS_LABELS[k]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 text-[13px] md:grid-cols-2">
                    <div className="space-y-1">
                      <p>
                        <strong className="font-medium">مشتری:</strong> {order.fullName}
                      </p>
                      <p>
                        <strong className="font-medium">تماس:</strong>{' '}
                        <span dir="ltr">{order.phone}</span>
                      </p>
                      <p>
                        <strong className="font-medium">شهر / آدرس:</strong> {order.city}،{' '}
                        {order.address}
                      </p>
                      {order.postalCode && (
                        <p>
                          <strong className="font-medium">کد پستی:</strong>{' '}
                          <span dir="ltr">{order.postalCode}</span>
                        </p>
                      )}
                    </div>
                    <div className="space-y-1">
                      {order.items.map((item, i) => (
                        <p key={`${item.productId}-${i}`} className="text-[12px] text-[#51463F]">
                          {item.name} — رنگ {item.colorName}، سایز {item.size} ×{' '}
                          {toPersianDigits(item.quantity)} ({formatToman(item.unitPrice)})
                        </p>
                      ))}
                      <p className="pt-2 text-[14px] font-semibold">
                        مبلغ نهایی: {formatToman(order.total)}
                        {order.discountCode ? ` (کد تخفیف: ${order.discountCode})` : ''}
                      </p>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* --- TAB: RESTOCK ALERTS --- */}
        {activeTab === 'alerts' && (
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <div className="rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/50 p-10 text-center text-[14px] text-[#51463F]">
                هنوز درخواست اطلاع‌رسانی موجودی ثبت نشده است.
              </div>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/60 px-4 py-3.5"
                >
                  <div>
                    <p className="text-[14px] font-semibold">
                      {alert.productName} — سایز {alert.size}
                    </p>
                    <p className="text-[12px] text-[#51463F]" dir="ltr">
                      {alert.contact}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleAlertToggle(alert)}
                    className={`rounded-full px-4 py-1.5 text-[12px] font-medium ${
                      alert.status === 'notified'
                        ? 'border border-[#CDB9A8] bg-[#F1E8DE] text-[#51463F]'
                        : 'bg-[#302722] text-[#F1E8DE]'
                    }`}
                  >
                    {alert.status === 'notified' ? 'اطلاع‌رسانی شده' : 'علامت اطلاع‌رسانی'}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* --- TAB: DISCOUNTS --- */}
        {activeTab === 'discounts' && (
          <div className="grid gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleSaveDiscount}
              className="space-y-4 rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/70 p-5"
            >
              <h2 className="text-[16px] font-semibold">ایجاد کد تخفیف</h2>
              <div>
                <label className={labelClass}>کد (مثال: SPRING15)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={discCode}
                  onChange={(e) => setDiscCode(e.target.value.toUpperCase())}
                  className={inputClass}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>نوع</label>
                  <select
                    value={discType}
                    onChange={(e) => setDiscType(e.target.value as 'percent' | 'fixed')}
                    className={inputClass}
                  >
                    <option value="percent">درصدی</option>
                    <option value="fixed">مبلغ ثابت (تومان)</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>مقدار</label>
                  <input
                    type="number"
                    dir="ltr"
                    value={discValue}
                    onChange={(e) => setDiscValue(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>توضیح کوتاه</label>
                <input
                  type="text"
                  value={discLabel}
                  onChange={(e) => setDiscLabel(e.target.value)}
                  className={inputClass}
                  placeholder="تخفیف فصل"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] w-full rounded-full bg-[#302722] text-[13px] font-medium text-[#F1E8DE] hover:bg-[#51463F]"
              >
                ذخیره کد تخفیف
              </button>
            </form>

            <div className="space-y-3 lg:col-span-2">
              {discounts.length === 0 ? (
                <p className="rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/50 p-6 text-[13px] text-[#51463F]">
                  کد تخفیفی ثبت نشده است.
                </p>
              ) : (
                discounts.map((dc) => (
                  <div
                    key={dc.code}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/60 px-4 py-3.5"
                  >
                    <div>
                      <p className="text-[14px] font-semibold">
                        <span dir="ltr">{dc.code}</span> —{' '}
                        {dc.type === 'percent'
                          ? `${toPersianDigits(dc.value)}٪`
                          : formatToman(dc.value)}
                      </p>
                      <p className="text-[12px] text-[#51463F]">{dc.label}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleDiscount(dc)}
                        className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium ${
                          dc.active
                            ? 'bg-[#302722] text-[#F1E8DE]'
                            : 'border border-[#CDB9A8] bg-[#F1E8DE] text-[#51463F]'
                        }`}
                      >
                        {dc.active ? 'فعال' : 'غیرفعال'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteDiscount(dc.code)}
                        className="px-2 py-1 text-[12px] text-[#51463F] hover:text-[#302722]"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* --- TAB: STORE SETTINGS --- */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="space-y-5 rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/70 p-6"
          >
            <h2 className="text-[16px] font-semibold">اطلاعات تماس، شبکه‌های اجتماعی و قوانین</h2>
            <p className="text-[12px] text-[#51463F]">
              فقط فیلدهایی که تکمیل شوند در فوتر و بخش پشتیبانی نمایش داده می‌شوند. لینک‌های وب باید با https:// شروع شوند.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>شماره تماس نمایشی</label>
                <input
                  type="text"
                  dir="ltr"
                  value={settings.phoneDisplay ?? ''}
                  onChange={(e) => setSettings({ ...settings, phoneDisplay: e.target.value })}
                  className={inputClass}
                  placeholder="021-..."
                />
              </div>
              <div>
                <label className={labelClass}>لینک تماس (tel:...)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={settings.phoneHref ?? ''}
                  onChange={(e) => setSettings({ ...settings, phoneHref: e.target.value })}
                  className={inputClass}
                  placeholder="tel:+9821..."
                />
              </div>
              <div>
                <label className={labelClass}>ساعات پاسخ‌گویی</label>
                <input
                  type="text"
                  value={settings.supportHours}
                  onChange={(e) => setSettings({ ...settings, supportHours: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>ایمیل پشتیبانی</label>
                <input
                  type="email"
                  dir="ltr"
                  value={settings.email ?? ''}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className={inputClass}
                  placeholder="support@example.com"
                />
              </div>
              <div>
                <label className={labelClass}>آیدی اینستاگرام</label>
                <input
                  type="text"
                  dir="ltr"
                  value={settings.instagram ?? ''}
                  onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                  className={inputClass}
                  placeholder="@parandstyle"
                />
              </div>
              <div>
                <label className={labelClass}>لینک اینستاگرام</label>
                <input
                  type="url"
                  dir="ltr"
                  value={settings.instagramUrl ?? ''}
                  onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                  className={inputClass}
                  placeholder="https://instagram.com/..."
                />
              </div>
              <div>
                <label className={labelClass}>شماره / آیدی واتساپ</label>
                <input
                  type="text"
                  dir="ltr"
                  value={settings.whatsapp ?? ''}
                  onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>لینک واتساپ</label>
                <input
                  type="url"
                  dir="ltr"
                  value={settings.whatsappUrl ?? ''}
                  onChange={(e) => setSettings({ ...settings, whatsappUrl: e.target.value })}
                  className={inputClass}
                  placeholder="https://wa.me/..."
                />
              </div>
              <div>
                <label className={labelClass}>آیدی تلگرام</label>
                <input
                  type="text"
                  dir="ltr"
                  value={settings.telegram ?? ''}
                  onChange={(e) => setSettings({ ...settings, telegram: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>لینک تلگرام</label>
                <input
                  type="url"
                  dir="ltr"
                  value={settings.telegramUrl ?? ''}
                  onChange={(e) => setSettings({ ...settings, telegramUrl: e.target.value })}
                  className={inputClass}
                  placeholder="https://t.me/..."
                />
              </div>
              <div>
                <label className={labelClass}>آیدی ایتا</label>
                <input
                  type="text"
                  dir="ltr"
                  value={settings.eitaa ?? ''}
                  onChange={(e) => setSettings({ ...settings, eitaa: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>لینک ایتا</label>
                <input
                  type="url"
                  dir="ltr"
                  value={settings.eitaaUrl ?? ''}
                  onChange={(e) => setSettings({ ...settings, eitaaUrl: e.target.value })}
                  className={inputClass}
                  placeholder="https://eitaa.com/..."
                />
              </div>
              <div>
                <label className={labelClass}>آیدی بله</label>
                <input
                  type="text"
                  dir="ltr"
                  value={settings.bale ?? ''}
                  onChange={(e) => setSettings({ ...settings, bale: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>لینک بله</label>
                <input
                  type="url"
                  dir="ltr"
                  value={settings.baleUrl ?? ''}
                  onChange={(e) => setSettings({ ...settings, baleUrl: e.target.value })}
                  className={inputClass}
                  placeholder="https://ble.ir/..."
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>لینک پینترست</label>
                <input
                  type="url"
                  dir="ltr"
                  value={settings.pinterestUrl ?? ''}
                  onChange={(e) => setSettings({ ...settings, pinterestUrl: e.target.value })}
                  className={inputClass}
                  placeholder="https://pinterest.com/..."
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>شرایط تعویض و مرجوعی</label>
                <textarea
                  rows={3}
                  value={settings.exchangePolicy}
                  onChange={(e) => setSettings({ ...settings, exchangePolicy: e.target.value })}
                  className="w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] p-3.5 text-[14px] text-[#302722] outline-none focus:border-[#302722]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>متن درباره ما</label>
                <textarea
                  rows={3}
                  value={settings.aboutText ?? ''}
                  onChange={(e) => setSettings({ ...settings, aboutText: e.target.value })}
                  className="w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] p-3.5 text-[14px] text-[#302722] outline-none focus:border-[#302722]"
                />
              </div>
            </div>

            {/* Storefront Feature Toggles */}
            <div className="border-t border-[#DCCABB] pt-5">
              <h3 className="text-[15px] font-semibold text-[#302722]">
                ویژگی‌های نمایشی فروشگاه
              </h3>
              <p className="mt-1 text-[12px] text-[#51463F]">
                هر زمان تعداد محصولات بیشتر شد می‌توانید بخش‌های اضافی مثل فیلتر رنگ یا جستجو را فعال یا غیرفعال کنید.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(
                  [
                    {
                      key: 'showColorFilter',
                      title: 'فیلتر رنگ بالای محصولات',
                      desc: 'نمایش نوار انتخاب رنگ بالای لیست لباس‌ها',
                    },
                    {
                      key: 'showSortBar',
                      title: 'نوار مرتب‌سازی',
                      desc: 'گزینه‌های جدیدترین، ارزان‌ترین و گران‌ترین',
                    },
                    {
                      key: 'showCategorySection',
                      title: 'بخش دسته‌بندی‌ها',
                      desc: 'نمایش کارت‌های دسته‌بندی در صفحه اصلی',
                    },
                    {
                      key: 'showSearchButton',
                      title: 'آیکون جستجو در هدر',
                      desc: 'امکان جستجوی متنی بین لباس‌ها',
                    },
                    {
                      key: 'showWishlist',
                      title: 'علاقه‌مندی‌ها',
                      desc: 'آیکون قلب روی محصولات و گزینه در منو',
                    },
                    {
                      key: 'showSimilarProducts',
                      title: 'محصولات مشابه',
                      desc: 'نمایش لباس‌های هم‌دسته داخل صفحه محصول',
                    },
                    {
                      key: 'showFloatingSupport',
                      title: 'دکمه شناور پشتیبانی',
                      desc: 'نمایش دوره‌ای دکمه گفتگو روی صفحه',
                    },
                    {
                      key: 'showBenefitsSection',
                      title: 'بخش خدمات فروشگاه',
                      desc: 'نوار ارسال، تعویض سایز و راهنما پایین صفحه',
                    },
                    {
                      key: 'showNewsletter',
                      title: 'فرم خبرنامه فوتر',
                      desc: 'ثبت ایمیل برای اطلاع از مدل‌های جدید',
                    },
                  ] as { key: keyof StoreFeatureFlags; title: string; desc: string }[]
                ).map((item) => {
                  const activeFlags: StoreFeatureFlags = {
                    ...DEFAULT_FEATURE_FLAGS,
                    ...(settings.featureFlags ?? {}),
                  };
                  const enabled = Boolean(activeFlags[item.key]);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      onClick={() =>
                        setSettings({
                          ...settings,
                          featureFlags: {
                            ...activeFlags,
                            [item.key]: !enabled,
                          },
                        })
                      }
                      className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-right transition-colors ${
                        enabled
                          ? 'border-[#302722] bg-[#F1E8DE]'
                          : 'border-[#CDB9A8] bg-[#E9DED2]/55 opacity-85 hover:border-[#51463F]'
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block text-[13px] font-medium text-[#302722]">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-[#51463F]">
                          {item.desc}
                        </span>
                      </span>
                      <span
                        className={`mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                          enabled ? 'justify-start bg-[#302722]' : 'justify-end bg-[#B9A596]'
                        }`}
                        aria-hidden="true"
                      >
                        <span className="h-5 w-5 rounded-full bg-[#F1E8DE]" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="min-h-[46px] rounded-full bg-[#302722] px-8 text-[13px] font-medium text-[#F1E8DE] hover:bg-[#51463F] disabled:opacity-60"
            >
              {saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات فروشگاه'}
            </button>
          </form>
        )}
      </main>

      {/* --- PRODUCT EDITOR MODAL --- */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302722]/55 p-3 backdrop-blur-[2px] sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={isNewProduct ? 'افزودن محصول جدید' : 'ویرایش محصول'}
        >
          <div className="max-h-[92vh] w-full max-w-[780px] overflow-y-auto rounded-3xl border border-[#DCCABB] bg-[#F1E8DE] p-5 sm:p-7">
            <div className="mb-5 flex items-center justify-between border-b border-[#DCCABB] pb-3.5">
              <h2 className="text-[18px] font-semibold">
                {isNewProduct ? 'افزودن محصول جدید' : `ویرایش: ${editingProduct.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="بستن فرم محصول"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#CDB9A8] hover:bg-[#E9DED2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>نام محصول</label>
                  <input
                    type="text"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>نامک URL (انگلیسی)</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editingProduct.slug ?? ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, slug: e.target.value })}
                    className={inputClass}
                    placeholder="midi-dress-ava"
                  />
                </div>
                <div>
                  <label className={labelClass}>دسته‌بندی</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      const cat = (categories.length ? categories : CATEGORIES).find(
                        (c) => c.id === nextId
                      );
                      setEditingProduct({
                        ...editingProduct,
                        category: nextId,
                        categoryLabel: cat?.title || nextId,
                      });
                    }}
                    className={inputClass}
                  >
                    {(categories.length ? categories : CATEGORIES).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>رنگ اصلی</label>
                  <input
                    type="text"
                    value={editingProduct.colorName}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, colorName: e.target.value })
                    }
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>قیمت فروش (تومان)</label>
                  <input
                    type="number"
                    dir="ltr"
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price: Number(e.target.value) })
                    }
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>قیمت قبل از تخفیف (اختیاری)</label>
                  <input
                    type="number"
                    dir="ltr"
                    value={editingProduct.compareAtPrice ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>قد لباس</label>
                  <input
                    type="text"
                    value={editingProduct.lengthInfo}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, lengthInfo: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>فرم و تن‌خور</label>
                  <input
                    type="text"
                    value={editingProduct.fitInfo}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, fitInfo: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>جنس پارچه</label>
                  <input
                    type="text"
                    value={editingProduct.fabric ?? ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, fabric: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>توضیحات محصول</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] p-3 text-[14px] outline-none focus:border-[#302722]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>ویژگی‌ها (هر مورد در یک خط)</label>
                  <textarea
                    rows={3}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] p-3 text-[13px] outline-none focus:border-[#302722]"
                    placeholder={'یقه انگلیسی\nکمربند هم‌رنگ'}
                  />
                </div>
                <div>
                  <label className={labelClass}>توضیح اختصاصی تعویض (اختیاری)</label>
                  <textarea
                    rows={3}
                    value={editingProduct.exchangeNote ?? ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, exchangeNote: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] p-3 text-[13px] outline-none focus:border-[#302722]"
                  />
                </div>
              </div>

              {/* Sizes & Stock */}
              <div className="rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/60 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold">سایزبندی و موجودی</span>
                  <label className="inline-flex items-center gap-2 text-[12px]">
                    <input
                      type="checkbox"
                      checked={editingProduct.available}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, available: e.target.checked })
                      }
                    />
                    <span>محصول در فروشگاه فعال/موجود است</span>
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {ALL_SIZES.map((sz) => (
                    <div key={sz} className="rounded-xl border border-[#CDB9A8] bg-[#F1E8DE] p-2.5">
                      <span className="mb-1 block text-[12px] font-medium">سایز {sz}</span>
                      <input
                        type="number"
                        min={0}
                        value={editingProduct.stock[sz] ?? 0}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            stock: {
                              ...editingProduct.stock,
                              [sz]: Math.max(0, Number(e.target.value) || 0),
                            },
                          })
                        }
                        className="w-full rounded-lg border border-[#CDB9A8] bg-[#E9DED2]/50 px-2 py-1 text-center text-[13px]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-3 rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/60 p-4">
                <span className="block text-[13px] font-semibold">رنگ‌بندی محصول</span>
                <div className="flex flex-wrap gap-2">
                  {(editingProduct.colors ?? []).map((c, idx) => (
                    <span
                      key={`${c.name}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#CDB9A8] bg-[#F1E8DE] px-3 py-1 text-[12px]"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-[#302722]/20"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            colors: (editingProduct.colors ?? []).filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={`حذف رنگ ${c.name}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="grid gap-2 sm:grid-cols-4">
                  <input
                    type="text"
                    placeholder="نام رنگ"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="#302722"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="لینک عکس رنگ (اختیاری)"
                    value={newColorImg}
                    onChange={(e) => setNewColorImg(e.target.value)}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={handleAddColorOption}
                    className="min-h-[44px] rounded-xl bg-[#302722] px-3 text-[12px] font-medium text-[#F1E8DE]"
                  >
                    افزودن رنگ
                  </button>
                </div>
              </div>

              {/* Gallery Images */}
              <div className="space-y-3 rounded-2xl border border-[#DCCABB] bg-[#E9DED2]/60 p-4">
                <span className="block text-[13px] font-semibold">گالری تصاویر</span>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                  {(editingProduct.gallery ?? []).map((g, idx) => (
                    <div
                      key={idx}
                      className="relative overflow-hidden rounded-xl border border-[#CDB9A8] bg-[#F1E8DE]"
                    >
                      <img
                        src={sanitizeImageUrl(g.src)}
                        alt={g.label}
                        className="aspect-[3/4] w-full object-cover"
                      />
                      <div className="p-1 text-[10px] text-[#51463F]">
                        <p className="truncate">{g.label}</p>
                        <div className="mt-1 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProduct({ ...editingProduct, image: g.src })
                            }
                            className={`underline ${
                              editingProduct.image === g.src ? 'font-bold text-[#302722]' : ''
                            }`}
                          >
                            {editingProduct.image === g.src ? 'اصلی' : 'انتخاب'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingProduct({
                                ...editingProduct,
                                gallery: (editingProduct.gallery ?? []).filter((_, i) => i !== idx),
                              })
                            }
                            aria-label="حذف تصویر"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="برچسب (مثلاً نمای پشت)"
                    value={newGalleryLabel}
                    onChange={(e) => setNewGalleryLabel(e.target.value)}
                    className={inputClass}
                  />
                  <input
                    type="text"
                    placeholder="رنگ مرتبط (اختیاری)"
                    value={newGalleryColor}
                    onChange={(e) => setNewGalleryColor(e.target.value)}
                    className={inputClass}
                  />
                  <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#302722] bg-[#F1E8DE] px-3 text-[12px] font-medium hover:bg-[#302722] hover:text-[#F1E8DE]">
                    <ImagePlus className="h-4 w-4" />
                    <span>{uploadingImage ? 'در حال فشرده‌سازی...' : 'آپلود تصویر'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleImageFileUpload}
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    dir="ltr"
                    placeholder="یا افزودن از لینک تصویر https://..."
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="min-h-[44px] shrink-0 rounded-xl border border-[#302722] px-4 text-[12px] font-medium"
                  >
                    افزودن لینک
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {ADMIN_IMAGE_CHOICES.slice(0, 6).map((choice) => (
                    <button
                      key={choice.label}
                      type="button"
                      onClick={() => handleAddBundledImage(choice)}
                      className="rounded-full border border-[#CDB9A8] bg-[#F1E8DE] px-2.5 py-1 text-[11px] hover:border-[#302722]"
                    >
                      + {choice.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#DCCABB] pt-4">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="min-h-[44px] rounded-full border border-[#CDB9A8] px-6 text-[13px]"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] rounded-full bg-[#302722] px-8 text-[13px] font-medium text-[#F1E8DE] hover:bg-[#51463F] disabled:opacity-60"
                >
                  {saving ? 'در حال ذخیره...' : 'ذخیره محصول'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
