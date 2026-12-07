// Сурталчилгааны баннерын тогтмол утга, төрөл, хуудасны шүүлтүүр. React-гүй: Payload config (payload/ads.ts),
// сервер (lib/ads.ts), client (components/ads/AdSlot.tsx) гурвуулаа хэрэглэнэ.

import { splitLocalePath } from '@/lib/i18n/locales';

export const AD_PLACEMENTS = ['header-below', 'in-content', 'sidebar', 'footer-above'] as const;
export type AdPlacement = (typeof AD_PLACEMENTS)[number];

// Кэшийн tag: баннер / тохиргоо хадгалахад (payload/ads.ts)
export const ADS_TAG = 'payload:ads';

// Анхдагч хэмжээ [өргөн, өндөр]. mobile: null → утсанд гарахгүй. key = Payload global-ийн group-ийн нэр.
export const AD_PLACEMENT_DEFAULTS: Record<
  AdPlacement,
  { key: string; enabled: boolean; desktop: [number, number]; mobile: [number, number] | null }
> = {
  'header-below': { key: 'headerBelow', enabled: true, desktop: [728, 90], mobile: [320, 100] },
  'in-content': { key: 'inContent', enabled: true, desktop: [300, 250], mobile: [300, 250] },
  sidebar: { key: 'sidebar', enabled: false, desktop: [300, 600], mobile: null },
  'footer-above': { key: 'footerAbove', enabled: false, desktop: [970, 250], mobile: [320, 100] },
};

export interface AdSlotSettings {
  enabled: boolean;
  desktop: [number, number];
  mobile: [number, number] | null;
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
