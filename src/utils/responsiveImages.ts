import { ASSETS } from '../data/catalog';
import heroWinter640 from '../assets/images/webp/hero_winter_640.webp';
import heroWinter960 from '../assets/images/webp/hero_winter_960.webp';
import heroWinter1376 from '../assets/images/webp/hero_winter_1376.webp';

import prodBlazerSand480 from '../assets/images/webp/prod_blazer_sand_1797883839560_480.webp';
import prodBlazerSand896 from '../assets/images/webp/prod_blazer_sand_1797883839560_896.webp';
import prodBlouseChampagne480 from '../assets/images/webp/prod_blouse_champagne_1797883841426_480.webp';
import prodBlouseChampagne896 from '../assets/images/webp/prod_blouse_champagne_1797883841426_896.webp';
import prodBlouseIvory480 from '../assets/images/webp/prod_blouse_ivory_1797880655987_480.webp';
import prodBlouseIvory896 from '../assets/images/webp/prod_blouse_ivory_1797880655987_896.webp';
import prodCoatEspresso480 from '../assets/images/webp/prod_coat_espresso_1797880656605_480.webp';
import prodCoatEspresso896 from '../assets/images/webp/prod_coat_espresso_1797880656605_896.webp';
import prodDressChampagne480 from '../assets/images/webp/prod_dress_champagne_1797880655279_480.webp';
import prodDressChampagne896 from '../assets/images/webp/prod_dress_champagne_1797880655279_896.webp';
import prodDressEspresso480 from '../assets/images/webp/prod_dress_espresso_1797883837850_480.webp';
import prodDressEspresso896 from '../assets/images/webp/prod_dress_espresso_1797883837850_896.webp';
import prodManteauTaupe480 from '../assets/images/webp/prod_manteau_taupe_1797883840495_480.webp';
import prodManteauTaupe896 from '../assets/images/webp/prod_manteau_taupe_1797883840495_896.webp';
import prodShirtGreige480 from '../assets/images/webp/prod_shirt_greige_1797883840055_480.webp';
import prodShirtGreige896 from '../assets/images/webp/prod_shirt_greige_1797883840055_896.webp';
import prodTrousersEspresso480 from '../assets/images/webp/prod_trousers_espresso_1797883839621_480.webp';
import prodTrousersEspresso896 from '../assets/images/webp/prod_trousers_espresso_1797883839621_896.webp';
import prodTrousersTaupe480 from '../assets/images/webp/prod_trousers_taupe_1797880656782_480.webp';
import prodTrousersTaupe896 from '../assets/images/webp/prod_trousers_taupe_1797880656782_896.webp';

export interface ResponsiveImageMeta {
  webpSrcSet: string;
  width: number;
  height: number;
}

export const HERO_WINTER_WEBP: ResponsiveImageMeta = {
  webpSrcSet: `${heroWinter640} 640w, ${heroWinter960} 960w, ${heroWinter1376} 1376w`,
  width: 1376,
  height: 768,
};

const PRODUCT_WEBP_MAP: Record<string, ResponsiveImageMeta> = {
  [ASSETS.blazerSand]: {
    webpSrcSet: `${prodBlazerSand480} 480w, ${prodBlazerSand896} 896w`,
    width: 896,
    height: 1200,
  },
  [ASSETS.blouseChampagne]: {
    webpSrcSet: `${prodBlouseChampagne480} 480w, ${prodBlouseChampagne896} 896w`,
    width: 896,
    height: 1200,
  },
  [ASSETS.blouseIvory]: {
    webpSrcSet: `${prodBlouseIvory480} 480w, ${prodBlouseIvory896} 896w`,
    width: 896,
    height: 1200,
  },
  [ASSETS.coatEspresso]: {
    webpSrcSet: `${prodCoatEspresso480} 480w, ${prodCoatEspresso896} 896w`,
    width: 896,
    height: 1200,
  },
  [ASSETS.dressChampagne]: {
    webpSrcSet: `${prodDressChampagne480} 480w, ${prodDressChampagne896} 896w`,
    width: 896,
    height: 1200,
  },
  [ASSETS.dressEspresso]: {
    webpSrcSet: `${prodDressEspresso480} 480w, ${prodDressEspresso896} 896w`,
    width: 896,
    height: 1200,
  },
  [ASSETS.manteauTaupe]: {
    webpSrcSet: `${prodManteauTaupe480} 480w, ${prodManteauTaupe896} 896w`,
    width: 896,
    height: 1200,
  },
  [ASSETS.shirtGreige]: {
    webpSrcSet: `${prodShirtGreige480} 480w, ${prodShirtGreige896} 896w`,
    width: 896,
    height: 1200,
  },
  [ASSETS.trousersEspresso]: {
    webpSrcSet: `${prodTrousersEspresso480} 480w, ${prodTrousersEspresso896} 896w`,
    width: 896,
    height: 1200,
  },
  [ASSETS.trousersTaupe]: {
    webpSrcSet: `${prodTrousersTaupe480} 480w, ${prodTrousersTaupe896} 896w`,
    width: 896,
    height: 1200,
  },
};

export function getResponsiveWebp(src: string): ResponsiveImageMeta | null {
  return PRODUCT_WEBP_MAP[src] ?? null;
}
