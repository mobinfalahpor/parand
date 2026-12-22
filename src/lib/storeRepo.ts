import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  CategoryItem,
  DiscountCode,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  Product,
  RestockAlert,
  StoreSettings,
} from '../types';

function cleanId(raw: string): string {
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 100);
}

function serializeProduct(product: Product) {
  const payload: Record<string, unknown> = {
    id: cleanId(product.id),
    slug: cleanId(product.slug || product.id),
    name: product.name.trim().slice(0, 120),
    category: cleanId(product.category),
    categoryLabel: product.categoryLabel.trim().slice(0, 64),
    price: Math.max(0, Math.round(Number(product.price) || 0)),
    image: product.image.slice(0, 350000),
    colorName: product.colorName.trim().slice(0, 64),
    lengthInfo: product.lengthInfo.trim().slice(0, 64),
    fitInfo: product.fitInfo.trim().slice(0, 64),
    description: product.description.trim().slice(0, 1500),
    sizes: product.sizes.slice(0, 10),
    stock: product.stock,
    available: Boolean(product.available),
    updatedAt: serverTimestamp(),
  };

  if (typeof product.compareAtPrice === 'number' && product.compareAtPrice > 0) {
    payload.compareAtPrice = Math.round(product.compareAtPrice);
  }
  if (product.gallery && product.gallery.length > 0) {
    payload.gallery = product.gallery.slice(0, 10).map((g) => ({
      src: g.src.slice(0, 350000),
      label: g.label.trim().slice(0, 80),
      ...(g.focusClass ? { focusClass: g.focusClass.slice(0, 120) } : {}),
      ...(g.colorName ? { colorName: g.colorName.slice(0, 64) } : {}),
    }));
  }
  if (product.imageFocusClass) {
    payload.imageFocusClass = product.imageFocusClass.slice(0, 120);
  }
  if (product.colors && product.colors.length > 0) {
    payload.colors = product.colors.slice(0, 12).map((c) => ({
      name: c.name.trim().slice(0, 64),
      hex: c.hex.trim().slice(0, 20),
      ...(c.image ? { image: c.image.slice(0, 350000) } : {}),
    }));
  }
  if (product.fabric) payload.fabric = product.fabric.trim().slice(0, 120);
  if (product.features && product.features.length > 0) {
    payload.features = product.features.slice(0, 12).map((f) => f.trim().slice(0, 140));
  }
  if (product.exchangeNote) payload.exchangeNote = product.exchangeNote.trim().slice(0, 300);
  if (typeof product.sortOrder === 'number') payload.sortOrder = product.sortOrder;

  return payload;
}

// --- Public Catalog Reads ---
export async function fetchPublicProducts(): Promise<Product[]> {
  try {
    const snap = await getDocs(query(collection(db, 'products'), limit(100)));
    return snap.docs.map((d) => d.data() as Product);
  } catch (error) {
    console.warn('Firestore products unavailable, using fallback catalog:', error);
    return [];
  }
}

export async function fetchPublicCategories(): Promise<CategoryItem[]> {
  try {
    const snap = await getDocs(query(collection(db, 'categories'), limit(50)));
    const list = snap.docs.map((d) => d.data() as CategoryItem);
    return list.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  } catch (error) {
    console.warn('Firestore categories unavailable, using fallback:', error);
    return [];
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    return snap.exists() ? (snap.data() as StoreSettings) : null;
  } catch (error) {
    console.warn('Firestore settings unavailable, using fallback:', error);
    return null;
  }
}

// Exact uppercase code lookup (no public list enumeration)
export async function lookupDiscountCode(rawCode: string): Promise<DiscountCode | null> {
  const code = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{2,40}$/.test(code)) return null;
  try {
    const snap = await getDoc(doc(db, 'discounts', code));
    if (!snap.exists()) return null;
    const data = snap.data() as DiscountCode;
    return data.active ? data : null;
  } catch {
    return null;
  }
}

// --- Guest Checkout & Restock Alert Writes ---
export async function submitOrderToFirestore(order: OrderRecord): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    const payload: Record<string, unknown> = {
      id: order.id,
      idempotencyKey: order.idempotencyKey,
      createdAtLabel: order.createdAtLabel.slice(0, 40),
      createdAt: serverTimestamp(),
      fullName: order.fullName.trim().slice(0, 120),
      phone: order.phone.trim().slice(0, 24),
      city: order.city.trim().slice(0, 64),
      address: order.address.trim().slice(0, 500),
      shippingZone: order.shippingZone,
      shippingLabel: order.shippingLabel.trim().slice(0, 80),
      shippingCost: Math.max(0, Math.round(order.shippingCost)),
      paymentMethod: order.paymentMethod,
      paymentStatus: 'awaiting_gateway',
      subtotal: Math.max(0, Math.round(order.subtotal)),
      discountAmount: Math.max(0, Math.round(order.discountAmount)),
      total: Math.max(0, Math.round(order.total)),
      status: 'awaiting_gateway',
      trackingCode: order.trackingCode.slice(0, 64),
      items: order.items.slice(0, 30),
    };
    if (order.postalCode) payload.postalCode = order.postalCode.trim().slice(0, 20);
    if (order.discountCode) payload.discountCode = order.discountCode.trim().slice(0, 40);
    await setDoc(doc(db, 'orders', order.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitRestockAlert(alert: Omit<RestockAlert, 'status'>): Promise<void> {
  const id = cleanId(alert.id);
  const path = `restockAlerts/${id}`;
  try {
    await setDoc(doc(db, 'restockAlerts', id), {
      id,
      productId: cleanId(alert.productId),
      productName: alert.productName.trim().slice(0, 120),
      size: alert.size.slice(0, 16),
      contact: alert.contact.trim().slice(0, 120),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Admin-Only Central Mutations & Reads ---
export async function adminSaveProduct(product: Product): Promise<void> {
  const id = cleanId(product.id);
  const path = `products/${id}`;
  try {
    await setDoc(doc(db, 'products', id), serializeProduct({ ...product, id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSaveCategory(category: CategoryItem, sortOrder = 10): Promise<void> {
  const id = cleanId(category.id);
  const path = `categories/${id}`;
  try {
    await setDoc(doc(db, 'categories', id), {
      id,
      title: category.title.trim().slice(0, 64),
      sortOrder: typeof category.sortOrder === 'number' ? category.sortOrder : sortOrder,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteCategory(categoryId: string): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminFetchOrders(): Promise<OrderRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'orders'), limit(100)));
    return snap.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function adminUpdateOrderStatus(
  orderId: string,
  status: OrderStatus,
  paymentStatus?: PaymentStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const patch: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (paymentStatus) patch.paymentStatus = paymentStatus;
    await updateDoc(doc(db, 'orders', orderId), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminFetchDiscounts(): Promise<DiscountCode[]> {
  try {
    const snap = await getDocs(query(collection(db, 'discounts'), limit(50)));
    return snap.docs.map((d) => d.data() as DiscountCode);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'discounts');
  }
}

export async function adminSaveDiscount(discount: DiscountCode): Promise<void> {
  const code = discount.code.trim().toUpperCase();
  const path = `discounts/${code}`;
  try {
    await setDoc(doc(db, 'discounts', code), {
      code,
      type: discount.type,
      value: Math.round(discount.value),
      active: Boolean(discount.active),
      label: discount.label.trim().slice(0, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteDiscount(code: string): Promise<void> {
  const clean = code.trim().toUpperCase();
  const path = `discounts/${clean}`;
  try {
    await deleteDoc(doc(db, 'discounts', clean));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminFetchRestockAlerts(): Promise<RestockAlert[]> {
  try {
    const snap = await getDocs(query(collection(db, 'restockAlerts'), limit(100)));
    return snap.docs.map((d) => d.data() as RestockAlert);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'restockAlerts');
  }
}

export async function adminUpdateRestockAlertStatus(
  alertId: string,
  status: 'new' | 'notified'
): Promise<void> {
  const path = `restockAlerts/${alertId}`;
  try {
    await updateDoc(doc(db, 'restockAlerts', alertId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminSaveStoreSettings(settings: StoreSettings): Promise<void> {
  const path = 'settings/store';
  try {
    const flags = settings.featureFlags ?? {};
    await setDoc(doc(db, 'settings', 'store'), {
      phoneDisplay: (settings.phoneDisplay ?? '').trim().slice(0, 32),
      phoneHref: (settings.phoneHref ?? '').trim().slice(0, 48),
      supportHours: settings.supportHours.trim().slice(0, 120),
      email: (settings.email ?? '').trim().slice(0, 120),
      whatsapp: (settings.whatsapp ?? '').trim().slice(0, 64),
      whatsappUrl: (settings.whatsappUrl ?? '').trim().slice(0, 240),
      telegram: (settings.telegram ?? '').trim().slice(0, 64),
      telegramUrl: (settings.telegramUrl ?? '').trim().slice(0, 240),
      instagram: (settings.instagram ?? '').trim().slice(0, 64),
      instagramUrl: (settings.instagramUrl ?? '').trim().slice(0, 240),
      eitaa: (settings.eitaa ?? '').trim().slice(0, 64),
      eitaaUrl: (settings.eitaaUrl ?? '').trim().slice(0, 240),
      bale: (settings.bale ?? '').trim().slice(0, 64),
      baleUrl: (settings.baleUrl ?? '').trim().slice(0, 240),
      pinterestUrl: (settings.pinterestUrl ?? '').trim().slice(0, 240),
      exchangePolicy: settings.exchangePolicy.trim().slice(0, 600),
      aboutText: (settings.aboutText ?? '').trim().slice(0, 1000),
      featureFlags: {
        showColorFilter: Boolean(flags.showColorFilter),
        showSortBar: flags.showSortBar ?? true,
        showCategorySection: flags.showCategorySection ?? true,
        showSearchButton: flags.showSearchButton ?? true,
        showWishlist: flags.showWishlist ?? true,
        showFloatingSupport: flags.showFloatingSupport ?? true,
        showBenefitsSection: flags.showBenefitsSection ?? true,
        showNewsletter: flags.showNewsletter ?? true,
        showSimilarProducts: flags.showSimilarProducts ?? true,
      },
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// One-time explicit admin action to seed initial storefront data into Firestore
export async function adminSeedInitialData(
  products: Product[],
  categories: CategoryItem[],
  discounts: DiscountCode[],
  settings: StoreSettings
): Promise<void> {
  try {
    const batch = writeBatch(db);
    categories.forEach((cat, idx) => {
      batch.set(doc(db, 'categories', cleanId(cat.id)), {
        id: cleanId(cat.id),
        title: cat.title.trim().slice(0, 64),
        sortOrder: idx,
        updatedAt: serverTimestamp(),
      });
    });
    products.forEach((p, idx) => {
      const id = cleanId(p.id);
      batch.set(doc(db, 'products', id), serializeProduct({ ...p, id, sortOrder: idx }));
    });
    discounts.forEach((dc) => {
      const code = dc.code.trim().toUpperCase();
      batch.set(doc(db, 'discounts', code), {
        code,
        type: dc.type,
        value: Math.round(dc.value),
        active: Boolean(dc.active),
        label: dc.label.trim().slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    });
    batch.set(doc(db, 'settings', 'store'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_batch');
  }
}
