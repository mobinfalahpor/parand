export type CategoryId = 'all' | 'dress' | 'blouse' | 'trousers' | 'coat';

export type ProductSize = '۳۶' | '۳۸' | '۴۰' | '۴۲';

export type SortOption = 'newest' | 'price-asc' | 'price-desc';

export type PaymentMethod = 'bank' | 'torobpay' | 'digipay';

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

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  price: number;
  image: string;
  imageFocusClass?: string;
  colorName: string;
  lengthInfo: string;
  fitInfo: string;
  description: string;
  sizes: ProductSize[];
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
  quantity: number;
}
