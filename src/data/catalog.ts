import type {
  CategoryItem,
  DiscountCode,
  HeroSlide,
  Product,
  ShippingMethodId,
  StoreFeatureFlags,
  StoreSettings,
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
import coatNouraBack from '../assets/images/angle_coat_noura_back_1797885491342.jpg';
import coatNouraSand from '../assets/images/angle_coat_noura_sand_1797885492385.jpg';
import dressAvaBack from '../assets/images/angle_dress_ava_back_1797885492176.jpg';
import dressBaranBack from '../assets/images/angle_dress_baran_back_1797885493775.jpg';
import blazerSand from '../assets/images/prod_blazer_sand_1797883839560.jpg';
import blazerNazaninBack from '../assets/images/angle_blazer_nazanin_back_1797885494428.jpg';
import manteauTaupe from '../assets/images/prod_manteau_taupe_1797883840495.jpg';
import manteauMahsaBack from '../assets/images/angle_manteau_mahsa_back_1797885493791.jpg';
import modelCoatNoura from '../assets/images/coat_noura_espresso_open_1797886846865.jpg';
import modelDressAva from '../assets/images/model_dress_ava_1797885934944.jpg';
import modelDressBaran from '../assets/images/model_dress_baran_1797885934968.jpg';
import modelBlazerNazanin from '../assets/images/model_blazer_nazanin_1797885937119.jpg';
import modelManteauMahsa from '../assets/images/manteau_mahsa_taupe_open_1797886848448.jpg';
import modelBlouseSepideh from '../assets/images/model_blouse_sepideh_1797885936539.jpg';
import modelBlouseBahar from '../assets/images/model_blouse_bahar_1797886021106.jpg';
import modelShirtSaba from '../assets/images/model_shirt_saba_1797886020153.jpg';
import modelTrousersShen from '../assets/images/model_trousers_shen_1797886020062.jpg';
import modelTrousersRaha from '../assets/images/model_trousers_raha_1797886022087.jpg';
import modelCoatNouraSand from '../assets/images/coat_noura_sand_open_1797886845862.jpg';
import modelDressAvaEspresso from '../assets/images/model_dress_ava_espresso_1797886022845.jpg';
import heroWinterCollection from '../assets/images/hero_winter_collection_1797886134293.jpg';
import modelBlouseSepidehChampagne from '../assets/images/model_blouse_sepideh_champagne_1797886134219.jpg';
import modelDressBaranSand from '../assets/images/model_dress_baran_sand_1797886133883.jpg';
import modelBlazerNazaninEspresso from '../assets/images/model_blazer_nazanin_espresso_1797886136357.jpg';
import modelManteauMahsaEspresso from '../assets/images/manteau_mahsa_espresso_open_1797886848327.jpg';
import modelBlouseBaharIvory from '../assets/images/model_blouse_bahar_ivory_1797886134204.jpg';
import modelTrousersShenEspresso from '../assets/images/model_trousers_shen_espresso_1797886188022.jpg';
import modelTrousersRahaTaupe from '../assets/images/model_trousers_raha_taupe_1797886191119.jpg';
import modelShirtSabaIvory from '../assets/images/model_shirt_saba_ivory_1797886190934.jpg';

export const COLLECTION_TITLE = 'کالکشن زمستانه';
export const HERO_BANNER_IMAGE = heroWinterCollection;

export const ASSETS = {
  heroSilk,
  heroWinterCollection,
  editorialLinen,
  dressChampagne,
  dressAvaBack,
  modelDressAva,
  modelDressAvaEspresso,
  dressEspresso,
  dressBaranBack,
  modelDressBaran,
  modelDressBaranSand,
  blouseIvory,
  modelBlouseSepideh,
  modelBlouseSepidehChampagne,
  blouseChampagne,
  modelBlouseBahar,
  modelBlouseBaharIvory,
  shirtGreige,
  modelShirtSaba,
  modelShirtSabaIvory,
  trousersTaupe,
  modelTrousersShen,
  modelTrousersShenEspresso,
  trousersEspresso,
  modelTrousersRaha,
  modelTrousersRahaTaupe,
  coatEspresso,
  coatNouraBack,
  coatNouraSand,
  modelCoatNoura,
  modelCoatNouraSand,
  blazerSand,
  blazerNazaninBack,
  modelBlazerNazanin,
  modelBlazerNazaninEspresso,
  manteauTaupe,
  manteauMahsaBack,
  modelManteauMahsa,
  modelManteauMahsaEspresso,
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
  { label: 'مانتو شنی', src: ASSETS.coatNouraSand },
  { label: 'کت شنی', src: ASSETS.blazerSand },
  { label: 'مانتو تاپ', src: ASSETS.manteauTaupe },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    headline: COLLECTION_TITLE,
    ctaLabel: 'مشاهده محصولات',
    targetCategory: 'all',
    image: ASSETS.heroSilk,
    imageClass: 'object-center scale-100',
  },
];

export const CATEGORIES: CategoryItem[] = [
  { id: 'dress', title: 'پیراهن', sortOrder: 0 },
  { id: 'blouse', title: 'بلوز و شومیز', sortOrder: 1 },
  { id: 'trousers', title: 'شلوار', sortOrder: 2 },
  { id: 'coat', title: 'کت و مانتو', sortOrder: 3 },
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

export const DEFAULT_FEATURE_FLAGS: StoreFeatureFlags = {
  showColorFilter: false,
  showSortBar: true,
  showCategorySection: true,
  showSearchButton: true,
  showWishlist: true,
  showFloatingSupport: true,
  showBenefitsSection: true,
  showNewsletter: true,
  showSimilarProducts: true,
};

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  phoneDisplay: '',
  phoneHref: '',
  supportHours: 'شنبه تا پنج‌شنبه، ۱۰ تا ۱۹',
  email: '',
  whatsapp: '',
  whatsappUrl: '',
  telegram: '',
  telegramUrl: '',
  instagram: '',
  instagramUrl: '',
  eitaa: '',
  eitaaUrl: '',
  bale: '',
  baleUrl: '',
  pinterestUrl: '',
  exchangePolicy:
    'تا ۷ روز پس از دریافت سفارش، در صورت عدم استفاده و حفظ تگ اصلی، امکان تعویض سایز یا مرجوعی وجود دارد.',
  aboutText:
    'پرند استایل فروشگاه آنلاین پوشاک زنانه در تهران است. مجموعه شامل پیراهن، بلوز و شومیز، شلوار، کت و مانتو با سایزبندی ۳۶ تا ۴۲ است.',
  featureFlags: DEFAULT_FEATURE_FLAGS,
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p-dress-ava',
    slug: 'midi-dress-ava',
    name: 'پیراهن میدی آوا',
    category: 'dress',
    categoryLabel: 'پیراهن',
    price: 6450000,
    image: ASSETS.dressChampagne,
    gallery: [
      { src: ASSETS.dressChampagne, label: 'نمای روبه‌رو', focusClass: 'object-center', colorName: 'بژ شامپاینی' },
      { src: ASSETS.modelDressAva, label: 'تن‌خور بژ شامپاینی', focusClass: 'object-top', colorName: 'بژ شامپاینی' },
      { src: ASSETS.modelDressAvaEspresso, label: 'تن‌خور اسپرسو', focusClass: 'object-top', colorName: 'اسپرسو' },
      { src: ASSETS.dressAvaBack, label: 'نمای پشت', focusClass: 'object-center', colorName: 'بژ شامپاینی' },
    ],
    colorName: 'بژ شامپاینی',
    colors: [
      { name: 'بژ شامپاینی', hex: '#DCCABB', image: ASSETS.modelDressAva },
      { name: 'اسپرسو', hex: '#302722', image: ASSETS.modelDressAvaEspresso },
    ],
    lengthInfo: '۱۲۲ سانتی‌متر',
    fitInfo: 'آزاد',
    fabric: 'کرپ ساتن مات',
    features: ['یقه هلالی', 'زیپ مخفی پشت', 'بدون آستین', 'شست‌وشو با خشکشویی'],
    description: 'پیراهن بدون آستین با یقه هلالی و قد میدی. شست‌وشو با خشکشویی.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 2, '۳۸': 5, '۴۰': 0, '۴۲': 3 },
    available: true,
  },
  {
    id: 'p-coat-noura',
    slug: 'long-coat-noura',
    name: 'مانتو بلند نورا',
    category: 'coat',
    categoryLabel: 'کت و مانتو',
    price: 8900000,
    image: ASSETS.coatEspresso,
    gallery: [
      { src: ASSETS.coatEspresso, label: 'نمای روبه‌رو', focusClass: 'object-center', colorName: 'اسپرسو' },
      { src: ASSETS.modelCoatNoura, label: 'تن‌خور اسپرسو', focusClass: 'object-top', colorName: 'اسپرسو' },
      { src: ASSETS.modelCoatNouraSand, label: 'تن‌خور شنی', focusClass: 'object-top', colorName: 'شنی' },
      { src: ASSETS.coatNouraBack, label: 'نمای پشت', focusClass: 'object-center', colorName: 'اسپرسو' },
    ],
    colorName: 'اسپرسو',
    colors: [
      { name: 'اسپرسو', hex: '#302722', image: ASSETS.modelCoatNoura },
      { name: 'شنی', hex: '#CDB9A8', image: ASSETS.modelCoatNouraSand },
    ],
    lengthInfo: '۱۲۵ سانتی‌متر',
    fitInfo: 'استاندارد',
    fabric: 'گاباردین کتی',
    features: ['یقه انگلیسی', 'کمربند هم‌رنگ', 'دو جیب دردار جلو', 'آستردار'],
    description: 'مانتو بلند تک‌ردیف دکمه، یقه انگلیسی، همراه با کمربند هم‌رنگ و دو جیب دردار در جلو.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 1, '۳۸': 4, '۴۰': 2, '۴۲': 0 },
    available: true,
  },
  {
    id: 'p-blouse-sepideh',
    slug: 'hidden-button-blouse-sepideh',
    name: 'شومیز دکمه‌مخفی سپیده',
    category: 'blouse',
    categoryLabel: 'بلوز و شومیز',
    price: 3780000,
    image: ASSETS.blouseIvory,
    gallery: [
      { src: ASSETS.blouseIvory, label: 'نمای روبه‌رو', focusClass: 'object-center', colorName: 'عاجی' },
      { src: ASSETS.modelBlouseSepideh, label: 'تن‌خور عاجی', focusClass: 'object-top', colorName: 'عاجی' },
      { src: ASSETS.modelBlouseSepidehChampagne, label: 'تن‌خور شامپاینی', focusClass: 'object-top', colorName: 'شامپاینی' },
      { src: ASSETS.blouseIvory, label: 'جزئیات یقه و دکمه', focusClass: 'scale-[1.58] object-[50%_22%]', colorName: 'عاجی' },
    ],
    colorName: 'عاجی',
    colors: [
      { name: 'عاجی', hex: '#F1E8DE', image: ASSETS.modelBlouseSepideh },
      { name: 'شامپاینی', hex: '#DCCABB', image: ASSETS.modelBlouseSepidehChampagne },
    ],
    lengthInfo: '۶۸ سانتی‌متر',
    fitInfo: 'استاندارد',
    fabric: 'پوپلیـن پنبه‌ای',
    features: ['نوار دکمه مخفی', 'یقه کلاسیک', 'مچ دکمه‌دار', 'شست‌وشو با آب سرد'],
    description: 'شومیز آستین‌بلند با یقه کلاسیک، نوار دکمه مخفی و مچ دکمه‌دار. قابل شست‌وشو با آب سرد.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 4, '۳۸': 6, '۴۰': 3, '۴۲': 2 },
    available: true,
  },
  {
    id: 'p-trousers-shen',
    slug: 'pleated-trousers-shen',
    name: 'شلوار پلیسه شن',
    category: 'trousers',
    categoryLabel: 'شلوار',
    price: 4650000,
    image: ASSETS.trousersTaupe,
    gallery: [
      { src: ASSETS.trousersTaupe, label: 'نمای روبه‌رو', focusClass: 'object-center', colorName: 'شنی مات' },
      { src: ASSETS.modelTrousersShen, label: 'تن‌خور شنی مات', focusClass: 'object-top', colorName: 'شنی مات' },
      { src: ASSETS.modelTrousersShenEspresso, label: 'تن‌خور اسپرسو', focusClass: 'object-top', colorName: 'اسپرسو' },
      { src: ASSETS.trousersTaupe, label: 'جزئیات کمر و پیلی', focusClass: 'scale-[1.58] object-[50%_18%]', colorName: 'شنی مات' },
    ],
    colorName: 'شنی مات',
    colors: [
      { name: 'شنی مات', hex: '#B9A596', image: ASSETS.modelTrousersShen },
      { name: 'اسپرسو', hex: '#302722', image: ASSETS.modelTrousersShenEspresso },
    ],
    lengthInfo: '۱۰۸ سانتی‌متر',
    fitInfo: 'دمپاگشاد فاق‌بلند',
    fabric: 'کرپ مازراتی',
    features: ['پیلی جلو', 'دو جیب کناری', 'پل کمربند', 'زیپ و قزن مخفی'],
    description: 'شلوار با پیلی در جلو، پل کمربند، دو جیب کناری و زیپ و قزن مخفی.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 3, '۳۸': 4, '۴۰': 1, '۴۲': 2 },
    available: true,
  },
  {
    id: 'p-dress-baran',
    slug: 'long-sleeve-dress-baran',
    name: 'پیراهن آستین‌بلند باران',
    category: 'dress',
    categoryLabel: 'پیراهن',
    price: 5890000,
    image: ASSETS.dressEspresso,
    gallery: [
      { src: ASSETS.dressEspresso, label: 'نمای روبه‌رو', focusClass: 'object-center', colorName: 'اسپرسو' },
      { src: ASSETS.modelDressBaran, label: 'تن‌خور اسپرسو', focusClass: 'object-top', colorName: 'اسپرسو' },
      { src: ASSETS.modelDressBaranSand, label: 'تن‌خور شنی', focusClass: 'object-top', colorName: 'شنی' },
      { src: ASSETS.dressBaranBack, label: 'نمای پشت', focusClass: 'object-center', colorName: 'اسپرسو' },
    ],
    colorName: 'اسپرسو',
    colors: [
      { name: 'اسپرسو', hex: '#302722', image: ASSETS.modelDressBaran },
      { name: 'شنی', hex: '#CDB9A8', image: ASSETS.modelDressBaranSand },
    ],
    lengthInfo: '۱۲۶ سانتی‌متر',
    fitInfo: 'کمری دراپه‌دار',
    fabric: 'کرپ ویسکوز',
    features: ['برش دراپه کمر', 'یقه گرد', 'سرآستین دکمه‌دار', 'زیپ مخفی پشت'],
    description: 'پیراهن یقه گرد آستین‌بلند با برش دراپه در قسمت کمر، زیپ مخفی پشت و سرآستین دکمه‌دار.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 2, '۳۸': 3, '۴۰': 4, '۴۲': 1 },
    available: true,
  },
  {
    id: 'p-blazer-nazanin',
    slug: 'single-breasted-blazer-nazanin',
    name: 'کت تک‌بند نازنین',
    category: 'coat',
    categoryLabel: 'کت و مانتو',
    price: 6950000,
    image: ASSETS.blazerSand,
    gallery: [
      { src: ASSETS.blazerSand, label: 'نمای روبه‌رو', focusClass: 'object-center', colorName: 'شنی' },
      { src: ASSETS.modelBlazerNazanin, label: 'تن‌خور شنی', focusClass: 'object-top', colorName: 'شنی' },
      { src: ASSETS.modelBlazerNazaninEspresso, label: 'تن‌خور اسپرسو', focusClass: 'object-top', colorName: 'اسپرسو' },
      { src: ASSETS.blazerNazaninBack, label: 'نمای پشت', focusClass: 'object-center', colorName: 'شنی' },
    ],
    colorName: 'شنی',
    colors: [
      { name: 'شنی', hex: '#CDB9A8', image: ASSETS.modelBlazerNazanin },
      { name: 'اسپرسو', hex: '#302722', image: ASSETS.modelBlazerNazaninEspresso },
    ],
    lengthInfo: '۷۴ سانتی‌متر',
    fitInfo: 'جذب متعادل',
    fabric: 'کتی فاستونی سبک',
    features: ['تک‌ردیف دو دکمه', 'یقه بلیزر', 'دو جیب دردار', 'جیب سینه'],
    description: 'کت تک‌ردیف دو دکمه، یقه بلیزر، دو جیب دردار در پایین و جیب روی سینه.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 0, '۳۸': 2, '۴۰': 3, '۴۲': 1 },
    available: true,
  },
  {
    id: 'p-blouse-bahar',
    slug: 'tie-neck-blouse-bahar',
    name: 'بلوز کراواتی بهار',
    category: 'blouse',
    categoryLabel: 'بلوز و شومیز',
    price: 3490000,
    image: ASSETS.blouseChampagne,
    gallery: [
      { src: ASSETS.blouseChampagne, label: 'نمای روبه‌رو', focusClass: 'object-center', colorName: 'شامپاینی' },
      { src: ASSETS.modelBlouseBahar, label: 'تن‌خور شامپاینی', focusClass: 'object-top', colorName: 'شامپاینی' },
      { src: ASSETS.modelBlouseBaharIvory, label: 'تن‌خور عاجی', focusClass: 'object-top', colorName: 'عاجی' },
      { src: ASSETS.blouseChampagne, label: 'جزئیات یقه و کراوات', focusClass: 'scale-[1.58] object-[50%_22%]', colorName: 'شامپاینی' },
    ],
    colorName: 'شامپاینی',
    colors: [
      { name: 'شامپاینی', hex: '#DCCABB', image: ASSETS.modelBlouseBahar },
      { name: 'عاجی', hex: '#F1E8DE', image: ASSETS.modelBlouseBaharIvory },
    ],
    lengthInfo: '۶۶ سانتی‌متر',
    fitInfo: 'آزاد',
    fabric: 'ساتن ابریشمی مات',
    features: ['بند گره‌خور یقه', 'سرآستین پهن', 'لبه پایین هلالی'],
    description: 'بلوز آستین‌بلند با بند گره‌خور روی یقه، سرآستین پهن و لبه پایین هلالی.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 5, '۳۸': 3, '۴۰': 2, '۴۲': 0 },
    available: true,
  },
  {
    id: 'p-trousers-raha',
    slug: 'straight-trousers-raha',
    name: 'شلوار راسته رها',
    category: 'trousers',
    categoryLabel: 'شلوار',
    price: 4290000,
    image: ASSETS.trousersEspresso,
    gallery: [
      { src: ASSETS.trousersEspresso, label: 'نمای روبه‌رو', focusClass: 'object-center', colorName: 'اسپرسو' },
      { src: ASSETS.modelTrousersRaha, label: 'تن‌خور اسپرسو', focusClass: 'object-top', colorName: 'اسپرسو' },
      { src: ASSETS.modelTrousersRahaTaupe, label: 'تن‌خور شنی مات', focusClass: 'object-top', colorName: 'شنی مات' },
      { src: ASSETS.trousersEspresso, label: 'جزئیات کمر و قزن', focusClass: 'scale-[1.56] object-[50%_18%]', colorName: 'اسپرسو' },
    ],
    colorName: 'اسپرسو',
    colors: [
      { name: 'اسپرسو', hex: '#302722', image: ASSETS.modelTrousersRaha },
      { name: 'شنی مات', hex: '#B9A596', image: ASSETS.modelTrousersRahaTaupe },
    ],
    lengthInfo: '۱۰۴ سانتی‌متر',
    fitInfo: 'راسته فاق‌بلند',
    fabric: 'کرپ دیور کشی',
    features: ['خط اتوی جلو', 'پل کمربند', 'قزن مخفی', 'مناسب اداری و روزمره'],
    description: 'شلوار راسته با خط اتوی جلو، پل کمربند و قزن مخفی. مناسب استفاده روزمره و اداری.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 4, '۳۸': 4, '۴۰': 4, '۴۲': 3 },
    available: true,
  },
  {
    id: 'p-manteau-mahsa',
    slug: 'trench-manteau-mahsa',
    name: 'مانتو ترنچ مهسا',
    category: 'coat',
    categoryLabel: 'کت و مانتو',
    price: 7600000,
    image: ASSETS.manteauTaupe,
    gallery: [
      { src: ASSETS.manteauTaupe, label: 'نمای روبه‌رو', focusClass: 'object-center', colorName: 'تاپ روشن' },
      { src: ASSETS.modelManteauMahsa, label: 'تن‌خور تاپ روشن', focusClass: 'object-top', colorName: 'تاپ روشن' },
      { src: ASSETS.modelManteauMahsaEspresso, label: 'تن‌خور اسپرسو', focusClass: 'object-top', colorName: 'اسپرسو' },
      { src: ASSETS.manteauMahsaBack, label: 'نمای پشت', focusClass: 'object-center', colorName: 'تاپ روشن' },
    ],
    colorName: 'تاپ روشن',
    colors: [
      { name: 'تاپ روشن', hex: '#B9A596', image: ASSETS.modelManteauMahsa },
      { name: 'اسپرسو', hex: '#302722', image: ASSETS.modelManteauMahsaEspresso },
    ],
    lengthInfo: '۱۲۰ سانتی‌متر',
    fitInfo: 'آزاد کمربنددار',
    fabric: 'کتان گاباردین',
    features: ['جلوباز', 'یقه برگردان پهن', 'کمربند سگک‌دار', 'بند مچ آستین'],
    description: 'مانتو جلوباز با یقه برگردان پهن، کمربند سگک‌دار و بند روی مچ آستین.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 2, '۳۸': 1, '۴۰': 3, '۴۲': 2 },
    available: true,
  },
  {
    id: 'p-shirt-saba',
    slug: 'classic-shirt-saba',
    name: 'شومیز کلاسیک صبا',
    category: 'blouse',
    categoryLabel: 'بلوز و شومیز',
    price: 2980000,
    image: ASSETS.shirtGreige,
    gallery: [
      { src: ASSETS.shirtGreige, label: 'نمای روبه‌رو', focusClass: 'object-center', colorName: 'گریژ' },
      { src: ASSETS.modelShirtSaba, label: 'تن‌خور گریژ', focusClass: 'object-top', colorName: 'گریژ' },
      { src: ASSETS.modelShirtSabaIvory, label: 'تن‌خور عاجی', focusClass: 'object-top', colorName: 'عاجی' },
      { src: ASSETS.shirtGreige, label: 'جزئیات یقه و دکمه‌ها', focusClass: 'scale-[1.58] object-[50%_22%]', colorName: 'گریژ' },
    ],
    colorName: 'گریژ',
    colors: [
      { name: 'گریژ', hex: '#A99A8B', image: ASSETS.modelShirtSaba },
      { name: 'عاجی', hex: '#F1E8DE', image: ASSETS.modelShirtSabaIvory },
    ],
    lengthInfo: '۷۱ سانتی‌متر',
    fitInfo: 'آزاد',
    fabric: 'لنین پنبه‌ای',
    features: ['یقه تیز کلاسیک', 'دکمه‌دار', 'سرآستین بلند'],
    description: 'شومیز دکمه‌دار کلاسیک با یقه تیز، سرآستین بلند و قد مناسب پوشیدن روی شلوار.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 3, '۳۸': 5, '۴۰': 2, '۴۲': 4 },
    available: true,
  },
  {
    id: 'p-dress-laleh',
    slug: 'midi-dress-laleh',
    name: 'پیراهن میدی لاله',
    category: 'dress',
    categoryLabel: 'پیراهن',
    price: 5650000,
    image: ASSETS.dressChampagne,
    imageFocusClass: 'scale-[1.34] object-[50%_24%]',
    gallery: [
      { src: ASSETS.dressChampagne, label: 'نمای روبه‌رو', focusClass: 'scale-[1.34] object-[50%_24%]', colorName: 'بژ روشن' },
      { src: ASSETS.modelDressAva, label: 'تن‌خور بژ روشن', focusClass: 'scale-[1.22] object-[50%_26%]', colorName: 'بژ روشن' },
      { src: ASSETS.modelDressAvaEspresso, label: 'تن‌خور اسپرسو', focusClass: 'scale-[1.22] object-[50%_26%]', colorName: 'اسپرسو' },
      { src: ASSETS.dressAvaBack, label: 'نمای پشت', focusClass: 'scale-[1.34] object-[50%_24%]', colorName: 'بژ روشن' },
    ],
    colorName: 'بژ روشن',
    colors: [
      { name: 'بژ روشن', hex: '#E9DED2', image: ASSETS.modelDressAva },
      { name: 'اسپرسو', hex: '#302722', image: ASSETS.modelDressAvaEspresso },
    ],
    lengthInfo: '۱۱۸ سانتی‌متر',
    fitInfo: 'استاندارد',
    fabric: 'کرپ مات',
    features: ['بند پهن', 'یقه گرد باز', 'قد میدی'],
    description: 'پیراهن بندپهن با یقه گرد باز و قد میدی. قابل ست شدن با کت یا شومیز زیر کار.',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    stock: { '۳۶': 0, '۳۸': 0, '۴۰': 0, '۴۲': 0 },
    available: false,
  },
  {
    id: 'p-trousers-darya',
    slug: 'high-waist-trousers-darya',
    name: 'شلوار فاق‌بلند دریا',
    category: 'trousers',
    categoryLabel: 'شلوار',
    price: 4480000,
    image: ASSETS.trousersTaupe,
    imageFocusClass: 'scale-[1.36] object-[50%_14%]',
    gallery: [
      { src: ASSETS.trousersTaupe, label: 'نمای روبه‌رو', focusClass: 'scale-[1.36] object-[50%_14%]', colorName: 'تاپ روشن' },
      { src: ASSETS.modelTrousersShen, label: 'تن‌خور تاپ روشن', focusClass: 'scale-[1.26] object-[50%_62%]', colorName: 'تاپ روشن' },
      { src: ASSETS.modelTrousersShenEspresso, label: 'تن‌خور اسپرسو', focusClass: 'scale-[1.26] object-[50%_62%]', colorName: 'اسپرسو' },
      { src: ASSETS.trousersTaupe, label: 'جزئیات کمر و پیلی', focusClass: 'scale-[1.66] object-[50%_15%]', colorName: 'تاپ روشن' },
    ],
    colorName: 'تاپ روشن',
    colors: [
      { name: 'تاپ روشن', hex: '#B9A596', image: ASSETS.modelTrousersShen },
      { name: 'اسپرسو', hex: '#302722', image: ASSETS.modelTrousersShenEspresso },
    ],
    lengthInfo: '۱۰۷ سانتی‌متر',
    fitInfo: 'گشاد پیلی‌دار',
    fabric: 'کرپ لخت',
    features: ['کمر پهن', 'پیلی دوقلو', 'دو جیب کناری'],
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
