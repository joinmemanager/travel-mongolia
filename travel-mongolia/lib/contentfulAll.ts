import { client, contentfulPreview, rethrowOutage } from '@/lib/contentful';

// Нэг төрлийн бүх entry-г хуудаслан татна: TIC-ийн мэдээ (body-тэй 600+) нэг хариунд багтахгүй
// (Contentful-ийн хариуны хэмжээний хязгаар). app/sitemap.ts болон lib/siteStats.ts хоёулаа ашиглана:
// query нь ижил тул lib/contentful.ts-ийн Data Cache-ийг хуваалцаж, Contentful руу нэмэлт хүсэлт явахгүй.
// Алдаа гарвал хоосон жагсаалт (Contentful унасан бол ContentfulOutageError-ийг дамжуулна).
// Яг ижил query-ийн зэрэгцээ дуудлагууд нэг хүсэлтийг хуваалцана (жишээ нь siteStats нь sitemap()-тэй зэрэг
// ижил төрлүүдийг татдаг). Preview API (Vercel Preview, локал build) Data Cache-гүй тул энэ нь хүсэлтийг
// хоёр дахин багасгаж, 429 (хүсэлтийн хязгаар) гарах эрсдэлийг бууруулна.
//
// Процесс тутмын санах ой (2026-12-07, Neon-ий network transfer): build-ийн worker бүр layout-ийн siteStats болон
// sitemap-аар эдгээр жагсаалтыг хуудас бүрт дахин асуудаг байв. Build үед (NEXT_PHASE) процессын туршид, Data
// Cache-гүй preview-д 10 минут санана. Production runtime-д санахгүй: Data Cache нь нийтлэх үеийн revalidateTag-ийг
// дагадаг, процессын санах ой дагахгүй.
const inFlight = new Map<string, Promise<any[]>>();
const memo = new Map<string, { until: number; promise: Promise<any[]> }>();
const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
const MEMO_MS = isBuild ? Infinity : contentfulPreview ? 10 * 60 * 1000 : 0;

export function contentfulEntries(contentType: string, query: Record<string, unknown> = {}): Promise<any[]> {
  const key = JSON.stringify([contentType, query]);
  const kept = memo.get(key);
  if (kept && Date.now() < kept.until) return kept.promise;
  const running = inFlight.get(key);
  if (running) return running;
  const promise = fetchAllEntries(contentType, query).finally(() => inFlight.delete(key));
  inFlight.set(key, promise);
  if (MEMO_MS > 0)
    promise.then((items) => {
      // Алдаа (хоосон жагсаалт) санахгүй
      if (items.length) memo.set(key, { until: Date.now() + MEMO_MS, promise });
    });
  return promise;
}

async function fetchAllEntries(contentType: string, query: Record<string, unknown>) {
  const page = Number(query.limit ?? 250);
  try {
    const items: any[] = [];
    for (let skip = 0; ; skip += page) {
      const res = await client.getEntries({ content_type: contentType, limit: page, skip, ...query } as any);
      items.push(...res.items);
      if (skip + page >= res.total) break;
    }
    return items;
  } catch (err) {
    rethrowOutage(err);
    console.error(`Contentful: ${contentType} татахад алдаа гарлаа`, err);
    return [];
  }
}

// ----------------------------------------------------------------- sitemap / siteStats / localizedUrls-ийн жагсаалт
// Гурвуулаа ЯГ ИЖИЛ query-г ашиглана (кэшийн түлхүүр = query). Өмнө нь select-гүй (бүх талбар, include 1 = Payload
// depth 2) татдаг байсан тул 13 жагсаалт ~40 MB болж, 2 MB-аас том нь Data Cache-д хадгалагдахгүй дуудлага бүрт DB-ээс
// дахин татагддаг байв (2026-12-07 хэмжилт, docs/plan/neon-transfer.md). Одоо зөвхөн хаяг, шүүлтүүрт хэрэгтэй
// талбар; body/description-ийг isThinContent-д хүрэлцэх хэмжээгээр товчилно (lib/contentful.ts `_excerpt`).
// sys.id, sys.updatedAt, publishedLocales үргэлж ирнэ (lib/cms/payloadSource.ts selectOf).
// Шинэ талбар хэрэгтэй бол энд нэмнэ — sitemap.ts, siteStats.ts, localizedUrls.ts-ийг хамт шалгана.
const lean = (fields: string[], extra: Record<string, unknown> = {}, excerpt: string[] = []) => ({
  select: ['sys.id', ...fields.map((f) => `fields.${f}`)],
  include: 0,
  limit: 1000,
  ...(excerpt.length ? { _excerpt: excerpt } : {}),
  ...extra,
});

export const SITEMAP_QUERIES = {
  heritagePlace: lean(['slug', 'description'], {}, ['description']),
  heritageCategory: lean(['slug']),
  province: lean(['slug']),
  recommendation: lean(['slug']),
  destination: lean(['slug']),
  story: lean(['slug', 'title', 'topic', 'consentObtained', 'body'], {}, ['body']),
  // Аймгийн slug хэрэгтэй (хаяг /province/<аймаг>/<сум>) тул include 1
  soum: lean(['slug', 'ownPage', 'province'], { include: 1 }),
  historyArticle: lean(['slug']),
  place: lean(['slug', 'category', 'body'], {}, ['body']),
  species: lean(['slug', 'ownPage', 'group', 'body'], {}, ['body']),
  // title: «[ЖИШЭЭ]» (SAMPLE_PREFIX) entry-г production дээр 404 тул sitemap-аас хасна (app/sitemap.ts)
  event: lean(['slug', 'title']),
  cultureArticle: lean(['slug', 'section', 'body'], {}, ['body']),
  localProvider: lean(['slug', 'providerType', 'sourceUrl', 'story'], { 'fields.providerType': 'accommodation' }, ['story']),
} as const;

export type SitemapType = keyof typeof SITEMAP_QUERIES;
export const SITEMAP_TYPES = Object.keys(SITEMAP_QUERIES) as SitemapType[];

export const sitemapEntries = (type: SitemapType): Promise<any[]> =>
  contentfulEntries(type, SITEMAP_QUERIES[type] as Record<string, unknown>);
