// Сурталчилгааны баннерын тогтмол утга, төрөл, хуудасны шүүлтүүр. React-гүй: Payload config (payload/ads.ts),
// сервер (lib/ads.ts), client (components/ads/AdSlot.tsx) гурвуулаа хэрэглэнэ.

import { splitLocalePath } from '@/lib/i18n/locales';

export const AD_PLACEMENTS = ['header-below', 'in-content', 'sidebar', 'footer-above'] as const;
export type AdPlacement = (typeof AD_PLACEMENTS)[number];

// Кэшийн tag: баннер / тохиргоо хадгалахад (payload/ads.ts)
export const ADS_TAG = 'payload:ads';

// Анхдагч хэмжээ [өргөн, өндөр]. mobile: null → утсанд гарахгүй. key = Payload global-ийн group-ийн нэр.
// wide: баннер бичвэрийн баганын бүтэн өргөнийг эзэлнэ, [өргөн, өндөр] нь зөвхөн харьцаа (3×1 = 3:1).
export const AD_PLACEMENT_DEFAULTS: Record<
  AdPlacement,
  { key: string; enabled: boolean; desktop: [number, number]; mobile: [number, number] | null; wide?: boolean }
> = {
  'header-below': { key: 'headerBelow', enabled: true, desktop: [728, 90], mobile: [320, 100] },
  // 2026-12-08: 300×250-аас бүтэн өргөн рүү (компьютер 3:1, утас 8:5). Migration 20261208_*_ad_wide нь хуучин
  // хадгалсан 300×250-ийг шинэ харьцаагаар солино.
  'in-content': { key: 'inContent', enabled: true, desktop: [3, 1], mobile: [8, 5], wide: true },
  sidebar: { key: 'sidebar', enabled: false, desktop: [300, 600], mobile: null },
  'footer-above': { key: 'footerAbove', enabled: false, desktop: [970, 250], mobile: [320, 100] },
};

// «Текстийн дунд» (wide) зургийн санал болгох хэмжээ: бичвэрийн баганын хэмжсэн өргөн × 2 (retina), анхдагч харьцаагаар.
// Хэмжилт, тайлбар: docs/admin/banner.md. Админы талбарын тайлбарт (payload/ads.ts) гарна.
// Компьютер: хамгийн өргөн багана 816 px (сумын хуудас) × 2 = 1632 → 1632×544. Утас: 360–430 px дэлгэцэнд багана
// 295–382 px × 2 ≈ 800 → 800×500 (таблет 600–767 px-д 1200×750 илүү тод).
export const WIDE_IMAGE_HINT = {
  desktop: '«Текстийн дунд» байрлалд: 1632×544 (3:1, хамгийн багадаа 1600 өргөн).',
  mobile: '«Текстийн дунд» байрлалд: 800×500 (8:5; таблетад тод харагдуулах бол 1200×750).',
};
export const WIDE_SETTINGS_HINT =
  'Баннер бичвэрийн баганын БҮТЭН өргөнийг эзэлнэ (хажуугийн багана ороогүй). Энд пиксел биш, зөвхөн харьцааг өгнө: ' +
  'компьютер 3 ба 1 = 3:1, утас 8 ба 5 = 8:5. Зураг: компьютер 1632×544, утас 800×500 (харьцаа солибол түүнд тааруулна; ' +
  'зураг баганыг бүтэн дүүргэж, харьцаа зөрвөл ирмэгээс тасарна).';

export interface AdSlotSettings {
  enabled: boolean;
  desktop: [number, number];
  mobile: [number, number] | null;
  // Бүтэн өргөн (desktop/mobile нь харьцаа) — AD_PLACEMENT_DEFAULTS.wide
  wide: boolean;
}

export interface AdImage {
  src: string;
  // srcset (Payload-ийн w480/w960/w1600 webp) — байхгүй бол зөвхөн src
  srcSet?: string;
}

export interface AdItem {
  id: string;
  name: string;
  placement: AdPlacement;
  href: string;
  // { mn, en, ... } — хуудасны хэлээр, байхгүй бол mn
  alt: Record<string, string>;
  desktop: AdImage;
  mobile?: AdImage;
  scope: 'all' | 'sections' | 'pages';
  // Хэлний угтваргүй, төгсгөлийн /-гүй хаягууд
  sections: string[];
  paths: string[];
  startsAt?: number;
  endsAt?: number;
  order: number;
  // «Сурталчилгаа» шошго харуулах (ads.showLabel, анхдагч false)
  showLabel: boolean;
}

export interface AdsData {
  settings: Record<AdPlacement, AdSlotSettings>;
  ads: AdItem[];
}

// Админы оруулсан хаягийг жигд болгоно: бүтэн URL → pathname, ?/# хасах, хэлний угтвар (/en) хасах, төгсгөлийн / хасах
export function normalizeAdPath(raw: string): string | null {
  let s = raw.trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) {
    try {
      s = new URL(s).pathname;
    } catch {
      return null;
    }
  }
  s = s.replace(/[?#].*$/, '');
  if (!s.startsWith('/')) s = `/${s}`;
  try {
    s = decodeURI(s);
  } catch {
    // эвдэрсэн %-код: хэвээр
  }
  s = splitLocalePath(s).path;
  return s.length > 1 ? s.replace(/\/+$/, '') : '/';
}

export const splitPathList = (text: unknown): string[] =>
  String(text || '')
    .split(/[\n,]+/)
    .map((x) => normalizeAdPath(x))
    .filter((x): x is string => !!x);

export function adMatchesPath(ad: AdItem, pathname: string): boolean {
  if (ad.scope === 'all') return true;
  const path = normalizeAdPath(pathname) || '/';
  if (ad.scope === 'pages') return ad.paths.includes(path);
  return ad.sections.some((s) => s === '/' || path === s || path.startsWith(`${s}/`));
}

export const adLive = (ad: AdItem, now: number) => (!ad.startsAt || ad.startsAt <= now) && (!ad.endsAt || ad.endsAt > now);

// Тухайн байрлал, хуудас, цагт гарах нэг баннер (хамгийн бага order; тэнцвэл жагсаалтын дарааллаар — lib/ads.ts эрэмбэлсэн)
export function pickAd(data: AdsData | null, placement: AdPlacement, pathname: string, now: number): AdItem | null {
  if (!data || !data.settings[placement]?.enabled) return null;
  return data.ads.find((a) => a.placement === placement && adLive(a, now) && adMatchesPath(a, pathname)) || null;
}
