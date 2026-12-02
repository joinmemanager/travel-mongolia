// Орчуулгыг ЗӨВХӨН тухайн locale-аар нийтэлнэ (admin-д «Орчуулга нийтлэгдсэн хэлүүд»-д хэлийг сонгоод нийтлэхтэй ижил),
// монгол ноорог/нийтлэгдсэн хувилбарт хүрэхгүй.
//   node scripts/payload/cli.mjs run scripts/payload/publish-translation.ts <collection> <contentfulId,...> [--locale en] [--dry]
//   node scripts/payload/cli.mjs run scripts/payload/publish-translation.ts --all-drafts [--limit N] [--locale en] [--dry]
//   node scripts/payload/cli.mjs run scripts/payload/publish-translation.ts <collection> <contentfulId,...> --unpublish
// --all-drafts: бүх агуулгын collection-оос тухайн хэлний НИЙТЛЭГДЭЭГҮЙ ноорогтой (сүүлийн ноорогийн en ≠ нийтлэгдсэн en)
// doc-уудыг олно.
//
// Яагаад publishSpecificLocale (2026-12-01, payload-report.md §18): Payload-ийн ердийн нийтлэлт сүүлийн ноорог дээр
// суурилж БҮХ locale-ийг нийтэлдэг → нийтлээгүй mn засвар хамт гарна. publishSpecificLocale нь хэлтэй талбарт зөвхөн
// тухайн locale-ийг ноорогоос авч, бусад locale-ийг нийтлэгдсэн хувилбараас үлдээнэ; ноорог нь snapshot болж хадгалагдана.
// Хэлгүй (бүх хэлд нэг) талбар ноорогоос авагддаг тул тэдгээр нь ноорог ба нийтлэгдсэн хувилбарт ялгаатай doc-ийг
// АЛГАСНА. Хэзээ ч нийтлэгдээгүй doc-ийг ч алгасна (нийтлэгдсэн mn байхгүй тул mn ноорог гарна).
import crypto from 'node:crypto';

import { getPayload } from 'payload';

import config from '@payload-config';
import { CF_SCHEMA } from '@/payload/cfSchema';

const args = process.argv.slice(2);
const opt = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const locale = opt('--locale') || 'en';
const unpublish = args.includes('--unpublish');
const dry = args.includes('--dry');
const allDrafts = args.includes('--all-drafts');
const limit = Number(opt('--limit') || Infinity);
const [collectionArg, idsArg] = args.filter((a, i) => !a.startsWith('--') && !['--locale', '--limit'].includes(args[i - 1]));
if (locale === 'mn') throw new Error('mn-ийг энэ скриптээр нийтлэхгүй');
if (!allDrafts && (!collectionArg || !idsArg)) throw new Error('collection ба contentfulId-ууд, эсвэл --all-drafts');

const SKIP = new Set(['id', 'createdAt', 'updatedAt', '_status', 'publishedLocales']);
const hash = (v: unknown) => crypto.createHash('md5').update(JSON.stringify(v ?? null)).digest('hex');
function parts(collection: string, doc: any) {
  const localized = new Set(CF_SCHEMA[collection].fields.filter((f) => f.localized).map((f) => f.id));
  const shared: Record<string, unknown> = {};
  const loc: Record<string, unknown> = {};
  for (const k of Object.keys(doc).sort()) {
    if (SKIP.has(k)) continue;
    if (localized.has(k)) loc[k] = doc[k]?.[locale] ?? null;
    else shared[k] = doc[k];
  }
  const empty = Object.values(loc).every((v) => v == null || v === '' || (Array.isArray(v) && !v.length));
  return { shared: hash(shared), loc: hash(loc), empty };
}

const payload = await getPayload({ config });

async function pair(collection: string, id: number | string) {
  const pub: any = await payload.findByID({ collection: collection as any, id, locale: 'all', draft: false, depth: 0, overrideAccess: true });
  const lat: any = await payload.findByID({ collection: collection as any, id, locale: 'all', draft: true, depth: 0, overrideAccess: true });
  return { pub, lat };
}

// Нийтлэх doc-ууд
const targets: { collection: string; id: number | string; cf: string }[] = [];
if (allDrafts) {
  for (const collection of Object.keys(CF_SCHEMA)) {
    for (let page = 1; ; page++) {
      const r = await payload.find({ collection: collection as any, locale: 'all', draft: true, depth: 0, limit: 200, page, sort: 'id', overrideAccess: true });
      for (const lat of r.docs as any[]) {
        const pub: any = await payload.findByID({ collection: collection as any, id: lat.id, locale: 'all', draft: false, depth: 0, overrideAccess: true });
        const a = parts(collection, lat);
        if (!a.empty && a.loc !== parts(collection, pub).loc) targets.push({ collection, id: lat.id, cf: lat.contentfulId });
      }
      if (!r.hasNextPage) break;
    }
  }
} else {
  for (const cf of idsArg.split(',')) {
    const doc = (await payload.find({ collection: collectionArg as any, where: { contentfulId: { equals: cf } }, draft: true, depth: 0, limit: 1, overrideAccess: true })).docs[0] as any;
    if (doc) targets.push({ collection: collectionArg, id: doc.id, cf });
    else console.log(`${cf}: олдсонгүй`);
  }
}
console.log(`Нийтлэх: ${Math.min(targets.length, limit)} / олдсон ${targets.length} (${locale}${unpublish ? ', буулгах' : ''}${dry ? ', dry run' : ''})`);

const done: string[] = [];
const skipped: string[] = [];
for (const t of targets.slice(0, limit)) {
  const key = `${t.collection}/${t.cf}`;
  const { pub, lat } = await pair(t.collection, t.id);
  if (pub._status !== 'published') {
    skipped.push(`${key} (хэзээ ч нийтлэгдээгүй — mn ноорог гарах тул)`);
    continue;
  }
  const p = parts(t.collection, pub);
  const l = parts(t.collection, lat);
  if (!unpublish && p.shared !== l.shared) {
    skipped.push(`${key} (хэлгүй талбар ноорогт өөрчлөгдсөн — хамт нийтлэгдэх тул)`);
    continue;
  }
  if (!unpublish && l.empty) {
    skipped.push(`${key} (${locale} хоосон)`);
    continue;
  }
  const set = new Set<string>(pub.publishedLocales || []);
  if (unpublish) set.delete(locale);
  else set.add(locale);
  if (!dry) {
    await payload.update({
      collection: t.collection as any,
      id: t.id,
      locale: locale as any,
      draft: false,
      // unpublish: зөвхөн publishedLocales-аас хасна (en агуулга нийтлэгдсэн хэвээр, хуудас 404 болно)
      data: { publishedLocales: [...set], _status: 'published' } as any,
      publishSpecificLocale: locale,
      overrideAccess: true,
      // CLI-аас revalidateTag ажиллахгүй; сайтын кэшийг deploy/revalidate шинэчилнэ
      context: { skipRevalidate: true },
    } as any);
  }
  done.push(key);
  if (done.length % 50 === 0) console.log(`  … ${done.length}`);
}
console.log(`${dry ? '(dry) ' : ''}Нийтэлсэн: ${done.length}${done.length <= 10 ? ' — ' + done.join(', ') : ''}`);
console.log(`Алгассан: ${skipped.length}${skipped.length ? '\n  ' + skipped.join('\n  ') : ''}`);
process.exit(0);
