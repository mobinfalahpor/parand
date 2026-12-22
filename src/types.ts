export type CategoryId = string;

export type ProductSize = '۳۶' | '۳۸' | '۴۰' | '۴۲';

export type SortOption = 'newest' | 'price-asc' | 'price-desc';

export type PaymentMethod = 'bank' | 'torobpay' | 'digipay';

export type PaymentStatus =
  | 'awaiting_gateway'
  | 'pending_verification'
  | 'paid'
  | 'failed'
  | 'cancelled';

export type OrderStatus =
  | 'awaiting_gateway'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type ShippingMethodId = 'tehran' | 'karaj' | 'other' | 'tipax';

export type InfoModalType =
  | 'about'
  | 'faq'
  | 'terms'
  | 'contact'
  | 'size-guide'
  | 'badge-enamad'
  | 'badge-torobpay'
  | 'badge-digipay'
  | null;

export interface CategoryItem {
  id: string;
  title: string;
  sortOrder?: number;
}

export interface ProductColorOption {
  name: string;
  hex: string;
  image?: string;
}

export interface ProductGalleryItem {
  src: string;
  label: string;
  focusClass?: string;
  colorName?: string;
}

export interface Product {
  id: string;
  slug?: string;
  name: string;
  category: string;
  categoryLabel: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  gallery?: ProductGalleryItem[];
  imageFocusClass?: string;
  colorName: string;
  colors?: ProductColorOption[];
  lengthInfo: string;
  fitInfo: string;
  fabric?: string;
  features?: string[];
  exchangeNote?: string;
  description: string;
  sizes: ProductSize[];
  stock: Record<string, number>;
  available: boolean;
  sortOrder?: number;
}

export interface HeroSlide {
  id: string;
  headline: string;
  ctaLabel: string;
  targetCategory: CategoryId;
  image: string;
  imageClass: string;
}

export interface CartItem {
  productId: string;
  size: ProductSize;
  colorName: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  idempotencyKey: string;
  createdAtLabel: string;
  fullName: string;
  phone: string;
  city: string;
  address: string;
  postalCode?: string;
  shippingZone: ShippingMethodId;
  shippingLabel: string;
  shippingCost: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  gatewayRef?: string;
  subtotal: number;
  discountCode?: string;
  discountAmount: number;
  total: number;
  status: OrderStatus;
  trackingCode: string;
  items: {
    productId: string;
    name: string;
    size: ProductSize;
    colorName: string;
    quantity: number;
    unitPrice: number;
    image: string;
  }[];
}

export interface DiscountCode {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  active: boolean;
  label: string;
}

export interface RestockAlert {
  id: string;
  productId: string;
  productName: string;
  size: ProductSize;
  contact: string;
  status: 'new' | 'notified';
  createdAtLabel?: string;
}

export interface StoreFeatureFlags {
  showColorFilter: boolean;
  showSortBar: boolean;
  showCategorySection: boolean;
  showSearchButton: boolean;
  showWishlist: boolean;
  showFloatingSupport: boolean;
  showBenefitsSection: boolean;
  showNewsletter: boolean;
  showSimilarProducts: boolean;
}

export interface StoreSettings {
  phoneDisplay?: string;
  phoneHref?: string;
  supportHours: string;
  email?: string;
  whatsapp?: string;
  whatsappUrl?: string;
  telegram?: string;
  telegramUrl?: string;
  instagram?: string;
  instagramUrl?: string;
  eitaa?: string;
  eitaaUrl?: string;
  bale?: string;
  baleUrl?: string;
  pinterestUrl?: string;
  exchangePolicy: string;
  aboutText?: string;
  featureFlags?: Partial<StoreFeatureFlags>;
}
