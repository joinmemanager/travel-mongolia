import { CMS_SOURCE } from '@/lib/contentful';
import { sitemapEntries } from '@/lib/contentfulAll';
import { entryKey } from '@/lib/entries';
import { isUnpublishedPage, REDIRECTED_PATHS } from '@/lib/navigation';
import { isThinContent } from '@/lib/seo';
import { CATEGORY_INFO, type PlaceCategory } from '@/lib/tourismPlaces';

// Орчуулга НИЙТЛЭГДСЭН (publishedLocales) хуудсуудын монгол зам + хэлүүд: /sitemap.xml-ийн /en/... мөрүүд ба
// /sitemaps/<хэл>.xml (app/sitemaps/[file]/route.ts). [lang] хувилбартай route бүр (lib/i18n/locales.ts
// LOCALIZED_ROUTES) энд байна; шинэ route нэмэхэд энд нэмнэ. app/sitemap.ts-ийн монгол мөрүүдтэй ижил шүүлтүүр
// (богино/noindex, ownPage, нийтлэгдээгүй хэсэг). sitemapEntries нь sitemap.ts-тэй ижил query тул нэмэлт
// хүсэлтгүй (Data Cache).
export interface LocalizedUrl {
  path: string;
  locales: string[];
  lastmod?: string;
}

const localesOf = (e: any): string[] => (Array.isArray(e.fields?.publishedLocales) ? e.fields.publishedLocales : []);

export async function localizedUrls(): Promise<LocalizedUrl[]> {
  // Contentful горимд publishedLocales байхгүй — хүсэлт явуулахгүй
  if (CMS_SOURCE === 'contentful') return [];
  const [soums, heritage, places, destinations] = await Promise.all([
    sitemapEntries('soum'),
    sitemapEntries('heritagePlace'),
    sitemapEntries('place'),
    sitemapEntries('destination'),
  ]);
  const out: { path: string; e: any }[] = [
    ...soums
      .filter((e) => e.fields.ownPage === true && e.fields.province?.fields?.slug)
      .map((e) => ({ path: `/province/${e.fields.province.fields.slug}/${e.fields.slug}`, e })),
    ...heritage
      .filter((e) => !isThinContent(e.fields.description))
      .map((e) => ({ path: `/destination/heritage/place/${entryKey(e)}`, e })),
    ...places
      .filter((e) => !isThinContent(e.fields.body) && CATEGORY_INFO[e.fields.category as PlaceCategory])
      .map((e) => ({ path: `${CATEGORY_INFO[e.fields.category as PlaceCategory].base}/${entryKey(e)}`, e })),
    ...destinations.map((e) => ({ path: `/destination/${entryKey(e)}`, e })),
  ];
  return out
    // REDIRECTED_PATHS: /destination/darkhan-uul г.м. өөр хуудас руу 308
    .filter(({ path, e }) => localesOf(e).length > 0 && !isUnpublishedPage(path) && !REDIRECTED_PATHS[path])
    .map(({ path, e }) => ({ path, locales: localesOf(e), lastmod: e.sys.updatedAt }));
}
