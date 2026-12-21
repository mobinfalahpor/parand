export type CategoryId = 'all' | 'dress' | 'blouse' | 'trousers' | 'coat';

export type ProductSize = '۳۶' | '۳۸' | '۴۰' | '۴۲';

export type CollectionTag = 'new' | 'bestseller';

export type InfoModalType = 'about' | 'faq' | 'terms' | 'contact' | 'size-guide' | null;

export interface CategoryItem {
  id: Exclude<CategoryId, 'all'>;
  title: string;
  subtitle: string;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  price: number;
  image: string;
  imageFocusClass?: string;
  fabric: string;
  colorName: string;
  description: string;
  detailNote: string;
  collection: CollectionTag;
  sizes: ProductSize[];
  available: boolean;
}

export interface HeroSlide {
  id: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  targetSection: 'new-arrivals' | 'best-sellers' | 'editorial';
  image: string;
  imageClass: string;
}

export interface CartItem {
  productId: string;
  size: ProductSize;
  quantity: number;
}
