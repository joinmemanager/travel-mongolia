import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';

import { DEFAULT_LOCALE, localeByPrefix, localizedHref } from './locales';
import { getRequestLocale, setRequestLocale } from './requestLocale';
import { localeAlternates, withLocale } from './seo';
import { ui } from './ui';

// Агуулгын хуудсыг (app/(site)/...) хоёр хэлээр render хийх туслах (2026-12-01, /en/ хуудсууд).
// app/(i18n)/[lang]/... wrapper нь setRequestLocale('en') дуудаад (site)-ийн хуудсыг дууддаг; энд тэр хэлийг уншина.
export function pageLang() {
  const locale = getRequestLocale();
  return {
    locale,
    isMn: locale === DEFAULT_LOCALE,
    t: ui(locale),
    // Орчуулгатай route (LOCALIZED_ROUTES) руу тухайн хэлээр, бусад руу монгол хувилбар руу
    lp: (path: string) => localizedHref(path, locale),
  };
}

// app/(i18n)/[lang]/... wrapper: URL-ын хэлийг тавиад (танихгүй угтвар 404) [lang]-гүй params буцаана
export async function enterLocale<P extends { lang: string }>(params: Promise<P>): Promise<Omit<P, 'lang'>> {
  const { lang, ...rest } = await params;
  const l = localeByPrefix(lang);
  if (!l) notFound();
  setRequestLocale(l.code);
  return rest;
}

const CYRILLIC = /[Ѐ-ӿ]/;

// Орчуулгын хуудасны «Бусад/ойролцоох газрууд» жагсаалт: орчуулагдаагүй (нэр нь кирилл, mn fallback) газрыг хасаж,
// кирилл туслах бичвэрийг (аймаг/бүс) нуух. mn хуудсанд жагсаалт хэвээр.
export function translatedItems<T extends { title: string }>(items: T[], strip: (keyof T)[] = []): T[] {
  if (getRequestLocale() === DEFAULT_LOCALE) return items;
  return items
    .filter((x) => !CYRILLIC.test(x.title))
    .map((x) => {
      const out = { ...x };
      for (const k of strip) if (typeof out[k] === 'string' && CYRILLIC.test(out[k] as string)) out[k] = undefined as T[keyof T];
      return out;
    });
}

export const publishedLocalesOf = (entry: any): string[] =>
  Array.isArray(entry?.fields?.publishedLocales) ? entry.fields.publishedLocales : [];

// Орчуулга нь НИЙТЛЭГДЭЭГҮЙ хуудас (/en/... г.м.): монгол хувилбар руу түр (307) шилжүүлнэ.
// 404-ийн оронд redirect: англи хуудаснаас орчуулагдаагүй хуудас руу холбоос (ойролцоох газар г.м.) эвдрэхгүй,
// sitemap/hreflang-д ороогүй тул Google ийм хаягийг index-лэхгүй; 308 биш — орчуулга нийтлэгдмэгц хаяг ажиллана.
export function requireTranslation(publishedLocales: string[], mnPath: string) {
  const locale = getRequestLocale();
  if (locale !== DEFAULT_LOCALE && !publishedLocales.includes(locale)) redirect(mnPath);
}

// Хэлний metadata: mn хуудсанд зөвхөн hreflang (орчуулга нийтлэгдсэн үед) нэмэгдэнэ — canonical, title,
// description, og хэвээр. Орчуулгын хуудсанд өөрийн хэлний canonical, hreflang, og:locale/url.
export function localizeMeta(meta: Metadata, path: string, publishedLocales: string[]): Metadata {
  const locale = getRequestLocale();
  if (locale === DEFAULT_LOCALE) {
    const languages = localeAlternates(path, locale, publishedLocales)?.languages;
    return languages ? { ...meta, alternates: { ...meta.alternates, languages } } : meta;
  }
  return withLocale(meta, path, locale, publishedLocales);
}
