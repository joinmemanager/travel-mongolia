// Сурталчилгааны баннерууд + «Баннерын тохиргоо»-г Payload-аас (Local API) уншина. Зөвхөн серверт (layout-ууд).
// CMS_SOURCE=payload биш үед, эсвэл хүснэгт үүсээгүй (migration ороогүй) / DB алдаатай үед null → баннер огт
// гарахгүй, хуудас эвдрэхгүй. Кэш: Data Cache, tag ADS_TAG (баннер хадгалахад payload/ads.ts шинэчилнэ).

import { unstable_cache } from 'next/cache';

import {
  AD_PLACEMENTS,
  AD_PLACEMENT_DEFAULTS,
  ADS_TAG,
  type AdImage,
  type AdItem,
  type AdPlacement,
  type AdsData,
  type AdSlotSettings,
  splitPathList,
} from '@/lib/adsConfig';
import { CMS_SOURCE } from '@/lib/contentful';

// Харьцаа (бүтэн өргөнтэй байрлал) 1.91 г.м. бутархай байж болно: 2 оронгоор
const num = (v: unknown, fallback: number) => (typeof v === 'number' && v > 0 ? Math.round(v * 100) / 100 : fallback);

function image(m: any): AdImage | undefined {
  if (!m || typeof m !== 'object' || !m.url) return undefined;
  const sizes = ['w480', 'w960', 'w1600']
    .map((k) => m.sizes?.[k])
    .filter((s: any) => s?.url && s?.width)
    // withoutEnlargement: жижиг эх зургийн хэмжээнүүд ижил өргөнтэй байж болно — давхардлыг хасна
    .filter((s: any, i: number, all: any[]) => all.findIndex((x) => x.width === s.width) === i);
  return { src: m.url, srcSet: sizes.length ? sizes.map((s: any) => `${s.url} ${s.width}w`).join(', ') : undefined };
}

function localized(v: unknown): Record<string, string> {
  if (v && typeof v === 'object') {
    const out: Record<string, string> = {};
    for (const [k, s] of Object.entries(v as Record<string, unknown>)) if (typeof s === 'string' && s.trim()) out[k] = s.trim();
    return out;
  }
  return typeof v === 'string' ? { mn: v } : {};
}

const time = (v: unknown) => (v ? new Date(String(v)).getTime() || undefined : undefined);

async function load(): Promise<AdsData | null> {
  const [{ getPayload }, { default: config }] = await Promise.all([import('payload'), import('@payload-config')]);
  const payload = await getPayload({ config });
  const [g, res] = await Promise.all([
    payload.findGlobal({ slug: 'ad-settings' as any, depth: 0, overrideAccess: true }),
    payload.find({
      collection: 'ads' as any,
      where: { active: { equals: true } },
      sort: 'order',
      limit: 200,
      depth: 1,
      locale: 'all' as any,
      overrideAccess: true,
    }),
  ]);

  const settings = {} as Record<AdPlacement, AdSlotSettings>;
  for (const p of AD_PLACEMENTS) {
    const d = AD_PLACEMENT_DEFAULTS[p];
    const s = (g as any)?.[d.key] || {};
    settings[p] = {
      enabled: typeof s.enabled === 'boolean' ? s.enabled : d.enabled,
      desktop: [num(s.desktopWidth, d.desktop[0]), num(s.desktopHeight, d.desktop[1])],
      mobile: d.mobile ? [num(s.mobileWidth, d.mobile[0]), num(s.mobileHeight, d.mobile[1])] : null,
      wide: !!d.wide,
    };
  }

  const now = Date.now();
  const ads: AdItem[] = [];
  for (const d of res.docs as any[]) {
    const desktop = image(d.imageDesktop);
    const endsAt = time(d.endsAt);
    // Хугацаа нь дууссан, зураггүй баннерыг хуудсанд огт оруулахгүй
    if (!desktop || !d.href || (endsAt && endsAt <= now) || !AD_PLACEMENTS.includes(d.placement)) continue;
    ads.push({
      id: String(d.id),
      name: String(d.name || d.id),
      placement: d.placement,
      href: String(d.href).trim(),
      alt: localized(d.alt),
      desktop,
      mobile: image(d.imageMobile),
      scope: d.pageScope === 'sections' || d.pageScope === 'pages' ? d.pageScope : 'all',
      sections: splitPathList(d.sections),
      paths: splitPathList(d.paths),
      startsAt: time(d.startsAt),
      endsAt,
      order: Number(d.order ?? 100),
      showLabel: d.showLabel === true,
    });
  }
  return { settings, ads };
}

// v2: showLabel, wide (2026-12-08) — хуучин кэшийн бүтэц холилдохгүй
const cached = unstable_cache(load, ['payload-ads', 'v2'], { tags: [ADS_TAG], revalidate: 7 * 24 * 60 * 60 });

export async function getAdsData(): Promise<AdsData | null> {
  if (CMS_SOURCE !== 'payload') return null;
  try {
    const data = await cached();
    return data && data.ads.length ? data : null;
  } catch (err) {
    console.error('Сурталчилгаа: Payload-аас уншиж чадсангүй (баннергүй үргэлжилнэ)', err);
    return null;
  }
}
