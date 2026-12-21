export type CategoryId = 'all' | 'dress' | 'blouse' | 'trousers' | 'coat';

export type ProductSize = '۳۶' | '۳۸' | '۴۰' | '۴۲';

export type SortOption = 'newest' | 'price-asc' | 'price-desc';

export type PaymentMethod = 'bank' | 'torobpay' | 'digipay';

export type OrderStatus = 'preparing' | 'shipped' | 'delivered';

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
  id: Exclude<CategoryId, 'all'>;
  title: string;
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
  name: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  price: number;
  image: string;
  gallery?: ProductGalleryItem[];
  imageFocusClass?: string;
  colorName: string;
  colors?: ProductColorOption[];
  lengthInfo: string;
  fitInfo: string;
  description: string;
  sizes: ProductSize[];
  stock: Record<ProductSize, number>;
  available: boolean;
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

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  city: string;
  shippingZone: ShippingMethodId;
  address: string;
  postalCode: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  fullName: string;
  phone: string;
  city: string;
  address: string;
  postalCode: string;
  shippingZone: ShippingMethodId;
  shippingLabel: string;
  shippingCost: number;
  paymentMethod: PaymentMethod;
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
  createdAt: string;
}

export interface UserAccount {
  phone: string;
  fullName: string;
  isLoggedIn: boolean;
}
