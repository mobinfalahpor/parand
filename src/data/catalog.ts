import type {
  CategoryItem,
  DiscountCode,
  HeroSlide,
  Product,
  ShippingMethodId,
} from '../types';
import heroSilk from '../assets/images/hero_silk_ivory_1797880655151.jpg';
import editorialLinen from '../assets/images/editorial_linen_sand_1797880655483.jpg';
import dressChampagne from '../assets/images/prod_dress_champagne_1797880655279.jpg';
import dressEspresso from '../assets/images/prod_dress_espresso_1797883837850.jpg';
import blouseIvory from '../assets/images/prod_blouse_ivory_1797880655987.jpg';
import blouseChampagne from '../assets/images/prod_blouse_champagne_1797883841426.jpg';
import shirtGreige from '../assets/images/prod_shirt_greige_1797883840055.jpg';
import trousersTaupe from '../assets/images/prod_trousers_taupe_1797880656782.jpg';
import trousersEspresso from '../assets/images/prod_trousers_espresso_1797883839621.jpg';
import coatEspresso from '../assets/images/prod_coat_espresso_1797880656605.jpg';
import blazerSand from '../assets/images/prod_blazer_sand_1797883839560.jpg';
import manteauTaupe from '../assets/images/prod_manteau_taupe_1797883840495.jpg';

export const ASSETS = {
  heroSilk,
  editorialLinen,
  dressChampagne,
  dressEspresso,
  blouseIvory,
  blouseChampagne,
  shirtGreige,
  trousersTaupe,
  trousersEspresso,
  coatEspresso,
  blazerSand,
  manteauTaupe,
} as const;

export const ADMIN_IMAGE_CHOICES: { label: string; src: string }[] = [
  { label: 'پیراهن شامپاینی', src: ASSETS.dressChampagne },
  { label: 'پیراهن اسپرسو', src: ASSETS.dressEspresso },
  { label: 'شومیز عاجی', src: ASSETS.blouseIvory },
  { label: 'بلوز شامپاینی', src: ASSETS.blouseChampagne },
  { label: 'شومیز گریژ', src: ASSETS.shirtGreige },
  { label: 'شلوار شنی', src: ASSETS.trousersTaupe },
  { label: 'شلوار اسپرسو', src: ASSETS.trousersEspresso },
  { label: 'مانتو اسپرسو', src: ASSETS.coatEspresso },
  { label: 'کت شنی', src: ASSETS.blazerSand },
  { label: 'مانتو تاپ', src: ASSETS.manteauTaupe },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    headline: 'کالکشن جدید',
    ctaLabel: 'مشاهده محصولات',
    targetCategory: 'all',
    image: ASSETS.heroSilk,
    imageClass: 'object-center scale-100',
  },
  {
    id: 'slide-2',
    headline: 'کالکشن جدید',
    ctaLabel: 'پیراهن و بلوز',
    targetCategory: 'dress',
    image: ASSETS.editorialLinen,
    imageClass: 'object-center scale-[1.03]',
  },
  {
    id: 'slide-3',
    headline: 'کالکشن جدید',
    ctaLabel: 'کت و مانتو',
    targetCategory: 'coat',
    image: ASSETS.heroSilk,
    imageClass: 'object-[70%_35%] scale-[1.12]',
  },
];

export const CATEGORIES: CategoryItem[] = [
  { id: 'dress', title: 'پیراهن' },
  { id: 'blouse', title: 'بلوز و شومیز' },
  { id: 'trousers', title: 'شلوار' },
  { id: 'coat', title: 'کت و مانتو' },
];

export const SHIPPING_ZONES: {
  id: ShippingMethodId;
  label: string;
  eta: string;
  cost: number;
  payOnDelivery?: boolean;
}[] = [
  { id: 'tehran', label: 'پیک تهران', eta: '۱ تا ۲ روز کاری', cost: 85000 },
  { id: 'karaj', label: 'کرج و حومه', eta: '۲ تا ۳ روز کاری', cost: 115000 },
  { id: 'other', label: 'پست پیشتاز سایر شهرها', eta: '۳ تا ۵ روز کاری', cost: 135000 },
  {
    id: 'tipax',
    label: 'تیپاکس (پس‌کرایه)',
    eta: '۲ تا ۴ روز کاری',
    cost: 0,
    payOnDelivery: true,
  },
];

export const INITIAL_DISCOUNT_CODES: DiscountCode[] = [
  {
    code: 'PARAND10',
    type: 'percent',
    value: 10,
    active: true,
    label: '۱۰٪ تخفیف خرید اول',
  },
  {
    code: 'OFF300',
    type: 'fixed',
    value: 300000,
    active: true,
    label: '۳۰۰,۰۰۰ تومان تخفیف',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p-dress-ava',
    name: 'پیراهن میدی آوا',
    category: 'dress',
    categoryLabel: 'پیراهن',
    price: 6450000,
    image: ASSETS.dressChampagne,
    gallery: [ASSETS.dressChampagne, ASSETS.dressEspresso],
    colorName: 'بژ شامپاینی',
    colors: [
      { name: 'بژ شامپاینی', hex: '#DCCABB' },
      { name: 'اسپرسو', hex: '#302722' },
    ],
    lengthInfo: '۱۲۲ سانتی‌متر',
    fitInfo: 'آزاد',
    description: 'پیراهن بدون آستین با یقه هلالی و قد میدی. شست‌وشو با خشکشویی.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 2, '۳۸': 5, '۴۰': 0, '۴۲': 3 },
    available: true,
  },
  {
    id: 'p-coat-noura',
    name: 'مانتو بلند نورا',
    category: 'coat',
    categoryLabel: 'کت و مانتو',
    price: 8900000,
    image: ASSETS.coatEspresso,
    gallery: [ASSETS.coatEspresso, ASSETS.manteauTaupe],
    colorName: 'اسپرسو',
    colors: [
      { name: 'اسپرسو', hex: '#302722' },
      { name: 'تاپ روشن', hex: '#B9A596' },
    ],
    lengthInfo: '۱۲۵ سانتی‌متر',
    fitInfo: 'استاندارد',
    description: 'مانتو بلند تک‌ردیف دکمه، یقه انگلیسی، همراه با کمربند هم‌رنگ و دو جیب دردار در جلو.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 1, '۳۸': 4, '۴۰': 2, '۴۲': 0 },
    available: true,
  },
  {
    id: 'p-blouse-sepideh',
    name: 'شومیز دکمه‌مخفی سپیده',
    category: 'blouse',
    categoryLabel: 'بلوز و شومیز',
    price: 3780000,
    image: ASSETS.blouseIvory,
    gallery: [ASSETS.blouseIvory, ASSETS.blouseChampagne],
    colorName: 'عاجی',
    colors: [
      { name: 'عاجی', hex: '#F1E8DE' },
      { name: 'شامپاینی', hex: '#DCCABB' },
    ],
    lengthInfo: '۶۸ سانتی‌متر',
    fitInfo: 'استاندارد',
    description: 'شومیز آستین‌بلند با یقه کلاسیک، نوار دکمه مخفی و مچ دکمه‌دار. قابل شست‌وشو با آب سرد.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 4, '۳۸': 6, '۴۰': 3, '۴۲': 2 },
    available: true,
  },
  {
    id: 'p-trousers-shen',
    name: 'شلوار پلیسه شن',
    category: 'trousers',
    categoryLabel: 'شلوار',
    price: 4650000,
    image: ASSETS.trousersTaupe,
    gallery: [ASSETS.trousersTaupe, ASSETS.trousersEspresso],
    colorName: 'شنی مات',
    colors: [
      { name: 'شنی مات', hex: '#B9A596' },
      { name: 'اسپرسو', hex: '#302722' },
    ],
    lengthInfo: '۱۰۸ سانتی‌متر',
    fitInfo: 'دمپاگشاد فاق‌بلند',
    description: 'شلوار با پیلی در جلو، پل کمربند، دو جیب کناری و زیپ و قزن مخفی.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 3, '۳۸': 4, '۴۰': 1, '۴۲': 2 },
    available: true,
  },
  {
    id: 'p-dress-baran',
    name: 'پیراهن آستین‌بلند باران',
    category: 'dress',
    categoryLabel: 'پیراهن',
    price: 5890000,
    image: ASSETS.dressEspresso,
    gallery: [ASSETS.dressEspresso, ASSETS.dressChampagne],
    colorName: 'اسپرسو',
    colors: [
      { name: 'اسپرسو', hex: '#302722' },
      { name: 'بژ شامپاینی', hex: '#DCCABB' },
    ],
    lengthInfo: '۱۲۶ سانتی‌متر',
    fitInfo: 'کمری دراپه‌دار',
    description: 'پیراهن یقه گرد آستین‌بلند با برش دراپه در قسمت کمر، زیپ مخفی پشت و سرآستین دکمه‌دار.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 2, '۳۸': 3, '۴۰': 4, '۴۲': 1 },
    available: true,
  },
  {
    id: 'p-blazer-nazanin',
    name: 'کت تک‌بند نازنین',
    category: 'coat',
    categoryLabel: 'کت و مانتو',
    price: 6950000,
    image: ASSETS.blazerSand,
    gallery: [ASSETS.blazerSand, ASSETS.coatEspresso],
    colorName: 'شنی',
    colors: [
      { name: 'شنی', hex: '#CDB9A8' },
      { name: 'اسپرسو', hex: '#302722' },
    ],
    lengthInfo: '۷۴ سانتی‌متر',
    fitInfo: 'جذب متعادل',
    description: 'کت تک‌ردیف دو دکمه، یقه بلیزر، دو جیب دردار در پایین و جیب روی سینه.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 0, '۳۸': 2, '۴۰': 3, '۴۲': 1 },
    available: true,
  },
  {
    id: 'p-blouse-bahar',
    name: 'بلوز کراواتی بهار',
    category: 'blouse',
    categoryLabel: 'بلوز و شومیز',
    price: 3490000,
    image: ASSETS.blouseChampagne,
    gallery: [ASSETS.blouseChampagne, ASSETS.blouseIvory],
    colorName: 'شامپاینی',
    colors: [
      { name: 'شامپاینی', hex: '#DCCABB' },
      { name: 'عاجی', hex: '#F1E8DE' },
    ],
    lengthInfo: '۶۶ سانتی‌متر',
    fitInfo: 'آزاد',
    description: 'بلوز آستین‌بلند با بند گره‌خور روی یقه، سرآستین پهن و لبه پایین هلالی.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 5, '۳۸': 3, '۴۰': 2, '۴۲': 0 },
    available: true,
  },
  {
    id: 'p-trousers-raha',
    name: 'شلوار راسته رها',
    category: 'trousers',
    categoryLabel: 'شلوار',
    price: 4290000,
    image: ASSETS.trousersEspresso,
    gallery: [ASSETS.trousersEspresso, ASSETS.trousersTaupe],
    colorName: 'اسپرسو',
    colors: [
      { name: 'اسپرسو', hex: '#302722' },
      { name: 'شنی مات', hex: '#B9A596' },
    ],
    lengthInfo: '۱۰۴ سانتی‌متر',
    fitInfo: 'راسته فاق‌بلند',
    description: 'شلوار راسته با خط اتوی جلو، پل کمربند و قزن مخفی. مناسب استفاده روزمره و اداری.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 4, '۳۸': 4, '۴۰': 4, '۴۲': 3 },
    available: true,
  },
  {
    id: 'p-manteau-mahsa',
    name: 'مانتو ترنچ مهسا',
    category: 'coat',
    categoryLabel: 'کت و مانتو',
    price: 7600000,
    image: ASSETS.manteauTaupe,
    gallery: [ASSETS.manteauTaupe, ASSETS.blazerSand],
    colorName: 'تاپ روشن',
    colors: [
      { name: 'تاپ روشن', hex: '#B9A596' },
      { name: 'شنی', hex: '#CDB9A8' },
    ],
    lengthInfo: '۱۲۰ سانتی‌متر',
    fitInfo: 'آزاد کمربنددار',
    description: 'مانتو جلوباز با یقه برگردان پهن، کمربند سگک‌دار و بند روی مچ آستین.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 2, '۳۸': 1, '۴۰': 3, '۴۲': 2 },
    available: true,
  },
  {
    id: 'p-shirt-saba',
    name: 'شومیز کلاسیک صبا',
    category: 'blouse',
    categoryLabel: 'بلوز و شومیز',
    price: 2980000,
    image: ASSETS.shirtGreige,
    gallery: [ASSETS.shirtGreige, ASSETS.blouseIvory],
    colorName: 'گریژ',
    colors: [
      { name: 'گریژ', hex: '#A99A8B' },
      { name: 'عاجی', hex: '#F1E8DE' },
    ],
    lengthInfo: '۷۱ سانتی‌متر',
    fitInfo: 'آزاد',
    description: 'شومیز دکمه‌دار کلاسیک با یقه تیز، سرآستین بلند و قد مناسب پوشیدن روی شلوار.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 3, '۳۸': 5, '۴۰': 2, '۴۲': 4 },
    available: true,
  },
  {
    id: 'p-dress-laleh',
    name: 'پیراهن میدی لاله',
    category: 'dress',
    categoryLabel: 'پیراهن',
    price: 5650000,
    image: ASSETS.dressChampagne,
    gallery: [ASSETS.dressChampagne, ASSETS.dressEspresso],
    imageFocusClass: 'scale-[1.34] object-[50%_24%]',
    colorName: 'بژ روشن',
    colors: [{ name: 'بژ روشن', hex: '#E9DED2' }],
    lengthInfo: '۱۱۸ سانتی‌متر',
    fitInfo: 'استاندارد',
    description: 'پیراهن بندپهن با یقه گرد باز و قد میدی. قابل ست شدن با کت یا شومیز زیر کار.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 0, '۳۸': 0, '۴۰': 0, '۴۲': 0 },
    available: false,
  },
  {
    id: 'p-trousers-darya',
    name: 'شلوار فاق‌بلند دریا',
    category: 'trousers',
    categoryLabel: 'شلوار',
    price: 4480000,
    image: ASSETS.trousersTaupe,
    gallery: [ASSETS.trousersTaupe, ASSETS.trousersEspresso],
    imageFocusClass: 'scale-[1.36] object-[50%_14%]',
    colorName: 'تاپ روشن',
    colors: [
      { name: 'تاپ روشن', hex: '#B9A596' },
      { name: 'اسپرسو', hex: '#302722' },
    ],
    lengthInfo: '۱۰۷ سانتی‌متر',
    fitInfo: 'گشاد پیلی‌دار',
    description: 'شلوار کمر پهن با پیلی دوقلو، مناسب استفاده روزانه.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 2, '۳۸': 3, '۴۰': 1, '۴۲': 3 },
    available: true,
  },
];

export const FREE_SHIPPING_THRESHOLD = 5000000;
export const SHIPPING_COST = 85000;

export const SIZE_GUIDE_ROWS = [
  { size: '۳۶ (XS-S)', bust: '۸۴–۸۸', waist: '۶۶–۷۰', hip: '۹۰–۹۴' },
  { size: '۳۸ (S-M)', bust: '۸۸–۹۲', waist: '۷۰–۷۴', hip: '۹۴–۹۸' },
  { size: '۴۰ (M-L)', bust: '۹۲–۹۶', waist: '۷۴–۷۸', hip: '۹۸–۱۰۲' },
  { size: '۴۲ (L-XL)', bust: '۹۶–۱۰۱', waist: '۷۸–۸۳', hip: '۱۰۲–۱۰۷' },
];
