import type { CategoryItem, HeroSlide, Product } from '../types';
import heroSilk from '../assets/images/hero_silk_ivory_1797880655151.jpg';
import editorialLinen from '../assets/images/editorial_linen_sand_1797880655483.jpg';
import dressChampagne from '../assets/images/prod_dress_champagne_1797880655279.jpg';
import blouseIvory from '../assets/images/prod_blouse_ivory_1797880655987.jpg';
import trousersTaupe from '../assets/images/prod_trousers_taupe_1797880656782.jpg';
import coatEspresso from '../assets/images/prod_coat_espresso_1797880656605.jpg';

export const ASSETS = {
  heroSilk,
  editorialLinen,
  dressChampagne,
  blouseIvory,
  trousersTaupe,
  coatEspresso,
} as const;

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    headline: 'زیبایی در سادگی است.',
    subtitle: 'کلکسیون جدید پرند استایل',
    ctaLabel: 'مشاهده محصولات',
    targetSection: 'new-arrivals',
    image: ASSETS.heroSilk,
    imageClass: 'object-center scale-100',
  },
  {
    id: 'slide-2',
    headline: 'لطافت الیاف طبیعی.',
    subtitle: 'ابریشم و لینن برگزیده فصل',
    ctaLabel: 'کشف استایل',
    targetSection: 'editorial',
    image: ASSETS.editorialLinen,
    imageClass: 'object-center scale-[1.03]',
  },
  {
    id: 'slide-3',
    headline: 'برش‌های ماندگار زنانه.',
    subtitle: 'طراحی مینیمال، دوخت دقیق',
    ctaLabel: 'محبوب‌ترین‌ها',
    targetSection: 'best-sellers',
    image: ASSETS.heroSilk,
    imageClass: 'object-[70%_35%] scale-[1.12]',
  },
];

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'dress',
    title: 'پیراهن',
    subtitle: 'ابریشم و ساتن',
  },
  {
    id: 'blouse',
    title: 'بلوز و شومیز',
    subtitle: 'لینن و کتان ظریف',
  },
  {
    id: 'trousers',
    title: 'شلوار',
    subtitle: 'پارچه‌ای و پلیسه',
  },
  {
    id: 'coat',
    title: 'کت و مانتو',
    subtitle: 'برش کلاسیک و پشمی',
  },
];

export const PRODUCTS: Product[] = [
  // New Arrivals (جدیدترین‌ها) — full isolated studio shots
  {
    id: 'nr-dress-ava',
    name: 'پیراهن ابریشمی آوا',
    category: 'dress',
    categoryLabel: 'پیراهن',
    price: 6450000,
    image: ASSETS.dressChampagne,
    fabric: 'ابریشم خالص ۲۲ موم',
    colorName: 'بژ شامپاینی',
    description:
      'پیراهن میدی بدون آستین با برش اریب و ریزش نرم ابریشم. مناسب استایل رسمی و مینیمال روزانه با دوخت داخلی ظریف.',
    detailNote: 'ریزش اریب · یقه هلالی',
    collection: 'new',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    available: true,
  },
  {
    id: 'nr-blouse-sepideh',
    name: 'شومیز لینن سپیده',
    category: 'blouse',
    categoryLabel: 'بلوز و شومیز',
    price: 3780000,
    image: ASSETS.blouseIvory,
    fabric: 'ترکیب لینن اروپایی و ابریشم',
    colorName: 'عاجی گرم',
    description:
      'شومیز یقه‌برگردان با نوار دکمه مخفی و سرآستین ساختارمند. تن‌خور متعادل و تنفس‌پذیر با درخشش بسیار ملایم پارچه.',
    detailNote: 'دکمه مخفی · سرآستین کلاسیک',
    collection: 'new',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    available: true,
  },
  {
    id: 'nr-trousers-shen',
    name: 'شلوار پلیسه شن',
    category: 'trousers',
    categoryLabel: 'شلوار',
    price: 4650000,
    image: ASSETS.trousersTaupe,
    fabric: 'کرپ پشمی چهارفصل',
    colorName: 'شنی مات',
    description:
      'شلوار دمپاگشاد فاق‌بلند با پیلی‌های ظریف و خط اتوی ماندگار. طراحی‌شده برای ایجاد کشیدگی طبیعی در سیلوئت.',
    detailNote: 'فاق بلند · پیلی کلاسیک',
    collection: 'new',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    available: true,
  },
  {
    id: 'nr-coat-noura',
    name: 'کت پشمی نورا',
    category: 'coat',
    categoryLabel: 'کت و مانتو',
    price: 8900000,
    image: ASSETS.coatEspresso,
    fabric: 'پشم مرینوس شانه‌شده',
    colorName: 'اسپرسو عمیق',
    description:
      'مانتو و کت بلند تک‌ردیف دکمه با یقه انگلیسی خوش‌فرم و کمربند هم‌رنگ پارچه. آسترکشی کامل ابریشمی برای فرم‌دهی ماندگار.',
    detailNote: 'یقه انگلیسی · کمربنددار',
    collection: 'new',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    available: true,
  },

  // Best Sellers (محبوب‌ترین‌ها) — curated editorial tailoring detail framing
  {
    id: 'bs-coat-espresso-detail',
    name: 'مانتو کلاسیک کمربنددار مهسا',
    category: 'coat',
    categoryLabel: 'کت و مانتو',
    price: 8450000,
    image: ASSETS.coatEspresso,
    imageFocusClass: 'scale-[1.38] object-[50%_22%]',
    fabric: 'پشم سبک ایتالیایی',
    colorName: 'قهوه‌ای اسپرسو',
    description:
      'انتخاب اول مشتریان پرند استایل در فصل جاری؛ برش معماری شانه و یقه به همراه سگک پارچه‌ای دست‌دوز و جیب‌های دردار.',
    detailNote: 'نمای برش یقه و کمربند',
    collection: 'bestseller',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    available: true,
  },
  {
    id: 'bs-dress-champagne-detail',
    name: 'پیراهن ساتن دراپه لاله',
    category: 'dress',
    categoryLabel: 'پیراهن',
    price: 5980000,
    image: ASSETS.dressChampagne,
    imageFocusClass: 'scale-[1.42] object-[50%_26%]',
    fabric: 'ساتن ابریشم طبیعی',
    colorName: 'شامپاینی روشن',
    description:
      'طراحی ظریف و بدون زرق‌وبرق با تکیه بر حرکت سیال پارچه روی بدن. گزینه‌ای ماندگار برای مراسم‌های عصر و مهمانی‌های خاص.',
    detailNote: 'نمای یقه و بافت ابریشم',
    collection: 'bestseller',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    available: true,
  },
  {
    id: 'bs-blouse-ivory-detail',
    name: 'بلوز یقه رسمی صبا',
    category: 'blouse',
    categoryLabel: 'بلوز و شومیز',
    price: 3590000,
    image: ASSETS.blouseIvory,
    imageFocusClass: 'scale-[1.4] object-[50%_22%]',
    fabric: 'لینن شسته‌شده طبیعی',
    colorName: 'عاجی روشن',
    description:
      'همنشینی اصالت دوخت خیاطی با راحتی پوشش روزمره. به آسانی با شلوارهای فاق‌بلند یا زیر کت‌های تیره ست می‌شود.',
    detailNote: 'نمای بافت و یقه دست‌دوز',
    collection: 'bestseller',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    available: true,
  },
  {
    id: 'bs-trousers-taupe-detail',
    name: 'شلوار کرپ فاق‌بلند دریا',
    category: 'trousers',
    categoryLabel: 'شلوار',
    price: 4480000,
    image: ASSETS.trousersTaupe,
    imageFocusClass: 'scale-[1.42] object-[50%_14%]',
    fabric: 'کرپ ویسکوز و پشم سبک',
    colorName: 'تاپ روشن',
    description:
      'کمر ساختارمند بدون چروک با پیلی دوگانه ظریف که وقار و راحتی را در تمام طول روز تضمین می‌کند.',
    detailNote: 'نمای کمر و پیلی دوقلو',
    collection: 'bestseller',
    sizes: ['۳۶', '۳۸', '۴۰', '۴۲'],
    available: true,
  },
];

export const FREE_SHIPPING_THRESHOLD = 5000000;
export const SHIPPING_COST = 120000;

export const SIZE_GUIDE_ROWS = [
  { size: '۳۶ (XS-S)', bust: '۸۴–۸۸', waist: '۶۶–۷۰', hip: '۹۰–۹۴' },
  { size: '۳۸ (S-M)', bust: '۸۸–۹۲', waist: '۷۰–۷۴', hip: '۹۴–۹۸' },
  { size: '۴۰ (M-L)', bust: '۹۲–۹۶', waist: '۷۴–۷۸', hip: '۹۸–۱۰۲' },
  { size: '۴۲ (L-XL)', bust: '۹۶–۱۰۱', waist: '۷۸–۸۳', hip: '۱۰۲–۱۰۷' },
];
