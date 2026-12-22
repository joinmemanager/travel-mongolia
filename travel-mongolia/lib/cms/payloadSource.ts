import { getPayload, type Where } from 'payload';

import config from '@payload-config';
import { CF_SCHEMA, type CfField } from '@/payload/cfSchema';

import { PROVINCE_EN } from '@/lib/i18n/provinceEn';
import { RLW_COLLECTIONS } from '@/lib/readListenWatch';

import { lexicalToCf } from './richText';

// Payload-ийн өгөгдлийг Contentful-ийн CDA хариуны хэлбэрт (withoutLinkResolution: items + includes) буулгана.
// lib/contentful.ts энэ хариуг одоогийнхоо адил resolveResponse-оор холбоно, тиймээс lib/*.ts, хуудсууд,
// rich text рендерерүүд өөрчлөгдөхгүй. Дэмждэг query (кодонд ашиглагддаг бүгд, 2026-11-12):
//   content_type, sys.id, sys.id[in], fields.X, fields.X[in|nin|ne|exists], fields.X.sys.id,
//   order ('-sys.createdAt', 'fields.title', массив), select, include, limit, skip, locale.
// sys.id = Contentful-ийн хуучин ID (contentfulId), шинэ doc-д Payload-ийн id. Ингэснээр entry ID-тай
// хаягууд (/destination/<id>, /recommendation/<id>) болон кодонд бичигдсэн asset ID-ууд хэвээр.

type Query = Record<string, any>;
type Link = { sys: { type: 'Link'; linkType: 'Entry' | 'Asset'; id: string } };

const link = (linkType: 'Entry' | 'Asset', id: string): Link => ({ sys: { type: 'Link', linkType, id } });
const entryId = (doc: any) => doc?.contentfulId || String(doc?.id);
const assetId = (doc: any) => doc?.contentfulId || `payload-media-${doc?.id}`;

// Payload-ийн date (UTC ISO) → Contentful-ийн 'YYYY-MM-DD' (Улаанбаатарын цагаар, +08:00)
const ubDate = (v: string) => new Date(new Date(v).getTime() + 8 * 3600_000).toISOString().slice(0, 10);

// Contentful-ийн include-тэй ижил: items = түвшин 0; include=N бол N түвшин хүртэлх холбоосын entry/asset-ийг includes-д
// оруулна. Payload-аас нэг түвшин гүн (depth = include + 1) уншдаг тул сүүлийн түвшний холбоос ч зөв sys.id-тай
// (Contentful-ийн ID) буцна — include: 0 үед ч (Contentful ч мөн ID-г өгдөг).
class Collector {
  entries = new Map<string, any>();
  assets = new Map<string, any>();
  locale: string;
  include: number;
  constructor(locale: string, include: number) {
    this.locale = locale;
    this.include = include;
  }

  asset(m: any, level: number): Link | null {
    if (m == null) return null;
    if (typeof m !== 'object') return link('Asset', `payload-media-${m}`);
    const id = assetId(m);
    if (level <= this.include && !this.assets.has(id)) {
      this.assets.set(id, {
        sys: { id, type: 'Asset', createdAt: m.cfCreatedAt || m.createdAt, updatedAt: m.updatedAt, locale: this.locale },
        fields: {
          ...(m.title ? { title: m.title } : {}),
          ...(m.description ? { description: m.description } : {}),
          file: {
            url: m.url,
            fileName: m.filename,
            contentType: m.mimeType,
            details: { size: m.filesize, ...(m.width ? { image: { width: m.width, height: m.height } } : {}) },
          },
        },
      });
    }
    return link('Asset', id);
  }

  entry(collection: string, doc: any, level: number): Link | null {
    if (doc == null) return null;
    if (typeof doc !== 'object') return link('Entry', String(doc));
    const id = entryId(doc);
    if (level <= this.include && !this.entries.has(id)) {
      this.entries.set(id, null); // тойрог холбоосоос хамгаална
      this.entries.set(id, this.toEntry(collection, doc, level));
    }
    return link('Entry', id);
  }

  relation(f: CfField, v: any, level: number): Link | null {
    // Олон төрөлтэй (polymorphic) холбоос: { relationTo, value }
    if (v && typeof v === 'object' && 'relationTo' in v && 'value' in v) return this.entry(v.relationTo, v.value, level);
    return this.entry(f.relationTo![0], v, level);
  }

  // level = энэ талбарыг агуулж буй entry-ийн түвшин; түүний холбоосууд level + 1
  value(f: CfField, v: any, level: number): any {
    if (v == null) return undefined;
    switch (f.kind) {
      case 'richText':
        return (
          lexicalToCf(v, {
            assetId: (m: any) => this.asset(m, level + 1)?.sys.id,
          }) ?? undefined
        );
      case 'upload':
        if (f.hasMany) return (v as any[]).map((m) => this.asset(m, level + 1)).filter(Boolean);
        return this.asset(v, level + 1) ?? undefined;
      case 'relationship':
        if (f.hasMany) return (v as any[]).map((r) => this.relation(f, r, level + 1)).filter(Boolean);
        // Payload олон төрөлтэй ганц холбоосыг заримдаа 1 элементтэй массиваар буцаадаг
        return this.relation(f, Array.isArray(v) ? v[0] : v, level + 1) ?? undefined;
      case 'location':
        return v.lat != null && v.lon != null ? { lat: v.lat, lon: v.lon } : undefined;
      case 'date':
        return ubDate(v);
      default:
        return v;
    }
  }

  toEntry(collection: string, doc: any, level = 0) {
    const type = CF_SCHEMA[collection];
    const fields: Record<string, any> = {};
    for (const f of type?.fields || []) {
      const v = this.value(f, doc[f.id], level);
      if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) continue;
      fields[f.id] = v;
    }
    if (doc.publishedLocales?.length) fields.publishedLocales = doc.publishedLocales;
    // «Унших / Сонсох / Үзэх» (Contentful-д байгаагүй, payload/collections.ts rlwFields → lib/readListenWatch.ts).
    // Аудиог Asset холбоос биш энгийн объектоор (include-ийн түвшнээс хамаарахгүй)
    if (RLW_COLLECTIONS.includes(collection)) {
      if (typeof doc.youtubeUrl === 'string' && doc.youtubeUrl.trim()) fields.youtubeUrl = doc.youtubeUrl.trim();
      if (typeof doc.youtubeDuration === 'number') fields.youtubeDuration = doc.youtubeDuration;
      if (typeof doc.youtubeAspect === 'string') fields.youtubeAspect = doc.youtubeAspect;
      const a = doc.audioFile;
      if (a && typeof a === 'object' && a.url) fields.audioFile = { url: a.url, mimeType: a.mimeType, filesize: a.filesize };
      if (typeof doc.audioDuration === 'number') fields.audioDuration = doc.audioDuration;
      if (Array.isArray(doc.audioChapters) && doc.audioChapters.length)
        fields.audioChapters = doc.audioChapters.map((c: any) => ({ start: c?.start, title: c?.title || undefined }));
    }
    // Аймгийн нэр en-д орчуулагдаагүй (mn fallback, кирилл) бол толийн англи нэр (/en/... хуудас, lib/i18n/provinceEn.ts)
    if (collection === 'province' && this.locale === 'en' && /[Ѐ-ӿ]/.test(String(fields.title || '')) && PROVINCE_EN[doc.slug])
      fields.title = PROVINCE_EN[doc.slug];
    return {
      metadata: { tags: [] },
      sys: {
        id: entryId(doc),
        type: 'Entry',
        createdAt: doc.cfCreatedAt || doc.createdAt,
        updatedAt: doc.updatedAt,
        locale: this.locale,
        contentType: { sys: { type: 'Link', linkType: 'ContentType', id: collection } },
      },
      fields,
    };
  }
}

// Payload олон төрөлтэй ганц холбоосыг (visitorGuidance.place г.м.) depth-тэй ч populate хийлгүй { relationTo, value: id }
// хэлбэрээр буцаадаг. Тийм утгуудын doc-ийг collection тус бүрээр НЭГ query-гээр татаж орлуулна (Contentful-ийн ID хэрэгтэй).
async function hydrateBareRelations(payload: any, collection: string, docs: any[]) {
  const want = new Map<string, Set<number | string>>();
  const fields = (CF_SCHEMA[collection]?.fields || []).filter((f) => f.kind === 'relationship');
  const visit = (cb: (rel: any) => void) => {
    for (const d of docs)
      for (const f of fields) {
        const v = d[f.id];
        for (const r of Array.isArray(v) ? v : [v]) if (r && typeof r === 'object' && 'relationTo' in r && r.value != null && typeof r.value !== 'object') cb(r);
      }
  };
  visit((r) => {
    if (!want.has(r.relationTo)) want.set(r.relationTo, new Set());
    want.get(r.relationTo)!.add(r.value);
  });
  if (!want.size) return;
  const found = new Map<string, any>();
  for (const [rel, ids] of want) {
    const res = await payload.find({ collection: rel, where: { id: { in: [...ids] } }, limit: ids.size, depth: 0, draft: true, overrideAccess: true });
    for (const d of res.docs) found.set(`${rel}:${d.id}`, d);
  }
  visit((r) => {
    const d = found.get(`${r.relationTo}:${r.value}`);
    if (d) r.value = d;
  });
}

// ----------------------------------------------------------------- query → Payload where

async function payloadIdsFor(payload: any, collections: string[], cfIds: string[]): Promise<(number | string)[]> {
  const ids: (number | string)[] = [];
  for (const collection of collections) {
    const res = await payload.find({
      collection,
      where: { contentfulId: { in: cfIds } },
      limit: cfIds.length,
      depth: 0,
      draft: true,
      overrideAccess: true,
      select: { contentfulId: true },
    });
    ids.push(...res.docs.map((d: any) => d.id));
  }
  // Payload-д шинээр үүссэн doc-ийн sys.id нь өөрийн id
  ids.push(...cfIds.filter((x) => /^\d+$/.test(x)).map(Number));
  return ids;
}

// fields.X.sys.id / fields.X.sys.id[in] (X нь олон төрөлтэй холбоос) → { X.relationTo = c AND X.value IN ids_c } -ийн OR
async function polymorphicLinkWhere(payload: any, name: string, collections: string[], cfIds: string[]): Promise<Where> {
  const or: Where[] = [];
  const cf = cfIds.filter((x) => !/^\d+$/.test(x));
  for (const collection of cf.length ? collections : []) {
    const ids = await payloadIdsFor(payload, [collection], cf);
    if (ids.length) or.push({ and: [{ [`${name}.relationTo`]: { equals: collection } }, { [`${name}.value`]: { in: ids } }] });
  }
  // Payload-д шинээр үүссэн doc-ийн sys.id (тоо): collection нь тодорхойгүй тул value-аар
  const numeric = cfIds.filter((x) => /^\d+$/.test(x)).map(Number);
  if (numeric.length) or.push({ [`${name}.value`]: { in: numeric } });
  return or.length ? { or } : { id: { equals: -1 } };
}

const listOf = (v: any): string[] => (Array.isArray(v) ? v : String(v).split(',')).map((x) => String(x).trim()).filter(Boolean);

function sysIdWhere(values: string[]): Where {
  const numeric = values.filter((x) => /^\d+$/.test(x)).map(Number);
  return { or: [{ contentfulId: { in: values } }, ...(numeric.length ? [{ id: { in: numeric } }] : [])] };
}

async function buildWhere(payload: any, collection: string, query: Query, draft: boolean): Promise<Where> {
  const and: Where[] = [];
  if (!draft) and.push({ _status: { equals: 'published' } });
  const schema = CF_SCHEMA[collection];
  for (const [key, raw] of Object.entries(query)) {
    if (key === 'sys.id') and.push(sysIdWhere([String(raw)]));
    else if (key === 'sys.id[in]') and.push(sysIdWhere(listOf(raw)));
    else {
      const m = key.match(/^fields\.([A-Za-z0-9_]+)(\.sys\.id)?(?:\[(in|nin|ne|exists)\])?$/);
      if (!m) continue;
      const [, name, isLink, op] = m;
      // publishedLocales: Contentful-д байхгүй, Payload-ийн системийн талбар (payload/collections.ts) — sitemaps/[file]
      const f = name === 'publishedLocales' ? ({ id: name, kind: 'select' } as any) : schema?.fields.find((x) => x.id === name);
      if (!f) {
        // Схемд байхгүй талбар: Contentful 400 буцаадаг байсан → хоосон үр дүн
        and.push({ id: { equals: -1 } });
        continue;
      }
      let values: any[] = op === 'in' || op === 'nin' ? listOf(raw) : [raw];
      const path = f.kind === 'relationship' && (f.relationTo?.length || 0) > 1 ? `${name}.value` : name;
      // Олон төрөлтэй холбоос: id нь collection бүрт тусдаа дугаарлагддаг тул relationTo-гоор хамт шүүнэ. Өмнө нь
      // зөвхөн value-аар шүүдэг байсан тул өөр collection-ий ижил id-тай doc таарч, жишээ нь Орхоны хөндийн
      // (heritagePlace) хуудсанд Хөвсгөл нуурын (destination) visitorGuidance гарч байв (2026-11-24, compare-urls).
      if (isLink && path !== name && (op === 'in' || !op)) {
        and.push(await polymorphicLinkWhere(payload, name, f.relationTo || [], values.map(String)));
        continue;
      }
      if (isLink) values =await payloadIdsFor(payload, f.relationTo || ['media'], values.map(String));
      if (f.kind === 'number') values = values.map(Number);
      if (f.kind === 'checkbox') values = values.map((v) => v === true || v === 'true');
      if (op === 'exists') and.push({ [path]: { exists: raw === true || raw === 'true' } });
      else if (op === 'in') and.push({ [path]: { in: values } });
      else if (op === 'nin') and.push({ or: [{ [path]: { not_in: values } }, { [path]: { exists: false } }] });
      // Contentful-ийн [ne] нь талбаргүй entry-г ч оруулдаг (SQL-ийн != нь NULL-ийг хасдаг)
      else if (op === 'ne') and.push({ or: [{ [path]: { not_equals: values[0] } }, { [path]: { exists: false } }] });
      else if (isLink && !values.length) and.push({ id: { equals: -1 } });
      else and.push(isLink ? { [path]: { in: values } } : { [path]: { equals: values[0] } });
    }
  }
  return and.length ? { and } : {};
}

function sortOf(order: any): string[] | undefined {
  if (!order) return undefined;
  // Тэнцүү утгатай (жишээ нь startDate хоосон) doc-ийн дараалал тогтмол байхаар sys.id-аар төгсгөнө (snapshotSource-тэй ижил)
  const keys = listOf(order);
  if (!keys.some((k) => k.replace(/^-/, '') === 'sys.id')) keys.push('sys.id');
  return keys.map((o) => {
    const desc = o.startsWith('-');
    const k = o.replace(/^-/, '');
    const field = k === 'sys.createdAt' ? 'cfCreatedAt' : k === 'sys.updatedAt' ? 'updatedAt' : k === 'sys.id' ? 'contentfulId' : k.replace(/^fields\./, '');
    return `${desc ? '-' : ''}${field}`;
  });
}

function selectOf(select: any): Record<string, true> | undefined {
  if (!select) return undefined;
  const out: Record<string, true> = { contentfulId: true, cfCreatedAt: true, publishedLocales: true, _status: true, updatedAt: true, createdAt: true };
  for (const s of listOf(select)) if (s.startsWith('fields.')) out[s.slice(7).split('.')[0]] = true;
  return out;
}

export interface PayloadQueryOptions {
  locale: string;
  draft: boolean;
  // Rich text талбарууд: бүтэн Lexical JSON-ийн оронд Postgres дээр гаргасан эхний текстийг (EXCERPT_CHARS) буцаана.
  // lib/contentful.ts `_excerpt` (sitemap-ийн isThinContent). Зөвхөн нийтлэгдсэн (draft: false) үед.
  excerpt?: string[];
}

// ----------------------------------------------------------------- rich text-ийн товч текст (Postgres талд)
// Sitemap/siteStats-ийн жагсаалтад body зөвхөн «80-аас олон үгтэй юу» (lib/seo.ts isThinContent)-д хэрэгтэй. Lexical
// JSON бүтнээрээ story 6 MB, place 5 MB г.м. болж Neon-оос татагддаг байв (2026-12-07). Энд текстийн зангилаануудыг
// DB дээр нийлүүлж эхний EXCERPT_CHARS тэмдэгтийг л авна: 80 монгол үг ≈ 700 тэмдэгт тул 2 дахин илүү нөөцтэй.
// Нийтлэгдсэн doc-ийн контент үндсэн хүснэгтэд (<collection>_locales) байна (draft нь зөвхөн _v хүснэгтэд).
const EXCERPT_CHARS = 1500;
const snake = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

async function richTextExcerpts(payload: any, collection: string, field: string, ids: (number | string)[], locale: string) {
  const table = `${snake(collection)}_locales`;
  const column = snake(field);
  if (!/^[a-z_]+$/.test(table) || !/^[a-z_]+$/.test(column)) throw new Error(`excerpt: буруу нэр ${collection}.${field}`);
  const { rows } = await payload.db.pool.query(
    `select _parent_id as id, _locale as locale,
       left((select string_agg(x #>> '{}', ' ') from jsonb_path_query("${column}", 'strict $.**.text') x), ${EXCERPT_CHARS}) as text
     from "${table}" where _parent_id = any($1) and _locale = any($2)`,
    [ids, [...new Set([locale, 'mn'])]]
  );
  // Тухайн хэлээр хоосон бол mn (Payload-ийн fallbackLocale-тэй ижил)
  const out = new Map<string, string>();
  for (const r of rows) if (r.text && (r.locale === locale || !out.has(String(r.id)))) out.set(String(r.id), r.text);
  return out;
}

// Процесс бүрт зэрэгцээ query-ийн хязгаар (payload.config.ts-ийн pool max 5-аас бага). Footer-ийн статистик
// (lib/siteStats.ts) build-ийн worker бүрт 13 төрлийн бүх entry-г sitemap-тэй зэрэг татдаг тул хязгааргүй үед pool
// дүүрч «timeout exceeded when trying to connect» (connectionTimeoutMillis 10 сек) гарч build унаж байв
// (2026-11-24, main-ийг merge хийсний дараа). Дараалал pg pool-д биш энд хүлээнэ.
const MAX_CONCURRENT = 3;
let active = 0;
const waiters: (() => void)[] = [];
async function limited<T>(fn: () => Promise<T>): Promise<T> {
  while (active >= MAX_CONCURRENT) await new Promise<void>((r) => waiters.push(r));
  active++;
  try {
    return await fn();
  } finally {
    active--;
    waiters.shift()?.();
  }
}

export function payloadGetEntries(query: Query, options: PayloadQueryOptions) {
  return limited(() => getEntriesNow(query, options));
}

async function getEntriesNow(query: Query, { locale, draft, excerpt: excerptFields = [] }: PayloadQueryOptions) {
  const collection = query.content_type as string;
  const limit = Math.min(Number(query.limit ?? 100), 1000);
  const skip = Number(query.skip ?? 0);
  const empty = { sys: { type: 'Array' }, total: 0, skip, limit, items: [], includes: {} };
  if (!collection || !CF_SCHEMA[collection]) return empty;

  // Contentful-ийн анхдагч include = 1, дээд хязгаар 10 (энд 3)
  const include = Math.min(Number(query.include ?? 1), 3);
  const payload = await getPayload({ config });
  const where = await buildWhere(payload, collection, query, draft);
  const aligned = skip % limit === 0;
  const queryLocale = (query.locale as string) || locale;
  // Товч текстийг DB дээр гаргах талбарууд: select-тэй, нийтлэгдсэн, rich text үед л (бусад үед ердийнхөөрөө)
  const select = selectOf(query.select);
  const sqlExcerpt =
    select && !draft
      ? excerptFields.filter((f) => select[f] && CF_SCHEMA[collection].fields.some((x) => x.id === f && x.kind === 'richText' && x.localized))
      : [];
  for (const f of sqlExcerpt) delete select![f];
  const res = await payload.find({
    collection: collection as any,
    where,
    // order-гүй query: Contentful-ийн дараалал тодорхойгүй тул тогтмол — шинэ нь эхэндээ (snapshotSource-тэй ижил)
    sort: sortOf(query.order || '-sys.createdAt,sys.id') as any,
    limit: aligned ? limit : skip + limit,
    page: aligned ? Math.floor(skip / limit) + 1 : 1,
    depth: include + 1,
    locale: queryLocale as any,
    fallbackLocale: 'mn',
    draft,
    overrideAccess: true,
    select: select as any,
  });
  const docs = aligned ? res.docs : res.docs.slice(skip);
  await hydrateBareRelations(payload, collection, docs);

  const c = new Collector(locale, include);
  const items = docs.map((d: any) => c.toEntry(collection, d));
  for (const f of sqlExcerpt) {
    const texts = await richTextExcerpts(payload, collection, f, docs.map((d: any) => d.id), queryLocale);
    docs.forEach((d: any, i: number) => {
      const t = texts.get(String(d.id));
      if (t) items[i].fields[f] = t;
    });
  }
  const itemIds = new Set(items.map((i: any) => i.sys.id));
  return {
    sys: { type: 'Array' },
    total: res.totalDocs,
    skip,
    limit,
    items,
    includes: {
      Entry: [...c.entries.values()].filter((e) => e && !itemIds.has(e.sys.id)),
      Asset: [...c.assets.values()],
    },
  };
}

// Сайтын зургийн тоо (footer-ийн статистик, lib/siteStats.ts): media-д зөвхөн зураг орно (payload/collections.ts
// mimeTypes image/*). COUNT query — өмнө нь 13 төрлийн бүх entry-г бүх талбартай нь татаж холбогдсон asset-уудыг
// тоолдог байв (~40 MB, 2026-12-07).
export function payloadImageCount(): Promise<number> {
  return limited(async () => {
    const payload = await getPayload({ config });
    return (await payload.count({ collection: 'media', overrideAccess: true })).totalDocs;
  });
}

// Хуудас тухайн хэлээр нийтлэгдсэн эсэх (/en/... хуудас, хэлний sitemap)
export const isPublishedIn = (entry: any, locale: string) =>
  locale === 'mn' || (Array.isArray(entry?.fields?.publishedLocales) && entry.fields.publishedLocales.includes(locale));
