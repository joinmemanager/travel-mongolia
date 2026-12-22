// docs/plan/watch-matches.md-ийн «өндөр» итгэлтэй мөрүүдийн youtubeUrl-ийг ЗӨВХӨН mn хэлэнд оруулж, зөвхөн mn-ээр нийтэлнэ
// (publishSpecificLocale 'mn'). «Дунд», эргэлзээтэй мөрүүдэд хүрэхгүй.
//   node scripts/payload/cli.mjs run scripts/rlw/apply-watch-matches.ts <watch-matches.md> [--dry]
// Хамгаалалт (бичвэрт хүрэхгүйн тулд):
//  - mn-ийн нийтлээгүй ноорог байвал (сүүлийн ноорогийн mn ≠ нийтлэгдсэн mn) АЛГАСНА — эс бөгөөс ноорог хамт гарна;
//  - хэлгүй (бүх хэлд нэг) талбар ноорогт өөрчлөгдсөн бол АЛГАСНА; хэзээ ч нийтлэгдээгүй doc-ийг АЛГАСНА;
//  - mn-д youtubeUrl аль хэдийн байвал дарж бичихгүй (АЛГАСНА);
//  - дараа нь нийтлэгдсэн mn/en агуулга (youtube-ээс бусад) өөрчлөгдөөгүйг hash-аар шалгана.
import crypto from 'node:crypto';
import fs from 'node:fs';

import { getPayload } from 'payload';

import config from '@payload-config';
import { CF_SCHEMA } from '@/payload/cfSchema';
import { youtubeIdOf } from '@/lib/readListenWatch';

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const mdPath = args.find((a) => !a.startsWith('--'));
if (!mdPath) throw new Error('watch-matches.md-ийн зам');

// Соёлын нийтлэлийн section хаягаас (ижил slug өөр section-д давхардаж болно)
const CULTURE_SECTION: [string, string][] = [
  ['/about/culture/ethnic-groups/', 'ethnic-groups'],
  ['/about/culture/religion/', 'religion'],
  ['/about/traditions/', 'traditions'],
  ['/about/history/people/', 'people'],
];

const TYPE_TO_COLLECTION: Record<string, string> = {
  'Газар/музей': 'place',
  'Дурсгалт газар': 'heritagePlace',
  'Соёлын нийтлэл': 'cultureArticle',
};

// Хүснэгтийн мөр: | # | өндөр | [Хуудас](url) | Төрөл | [Бичлэг](yt) ... |
const rows = fs
  .readFileSync(mdPath, 'utf8')
  .split(/\r?\n/)
  .filter((l) => /^\| \d+ \| өндөр \|/.test(l))
  .map((l) => {
    const c = l.split('|').map((s) => s.trim());
    const page = c[3].match(/\((https?:[^)]+)\)/)?.[1] || '';
    const yt = c[5].match(/\((https?:[^)]+)\)/)?.[1] || '';
    return { n: c[1], title: c[3].replace(/^\[|\]\(.*$/g, ''), type: c[4], path: new URL(page || 'https://x/').pathname, slug: page.split('/').pop() || '', yt };
  });
console.log(`«өндөр» мөр: ${rows.length}${dry ? ' (dry run)' : ''}`);

const SKIP = new Set(['id', 'createdAt', 'updatedAt', '_status', 'publishedLocales', 'youtubeUrl', 'youtubeDuration', 'youtubeAspect', 'audioFile', 'audioDuration', 'audioChapters']);
const hash = (v: unknown) => crypto.createHash('md5').update(JSON.stringify(v ?? null)).digest('hex');
function parts(collection: string, doc: any) {
  const localized = new Set(CF_SCHEMA[collection].fields.filter((f) => f.localized).map((f) => f.id));
  const shared: Record<string, unknown> = {};
  const mn: Record<string, unknown> = {};
  const en: Record<string, unknown> = {};
  for (const k of Object.keys(doc).sort()) {
    if (SKIP.has(k)) continue;
    if (localized.has(k)) {
      mn[k] = doc[k]?.mn ?? null;
      en[k] = doc[k]?.en ?? null;
    } else shared[k] = doc[k];
  }
  return { shared: hash(shared), mn: hash(mn), en: hash(en), pl: hash(doc.publishedLocales || []) };
}

const payload = await getPayload({ config });
const get = (collection: string, id: number | string, draft: boolean) =>
  payload.findByID({ collection: collection as any, id, locale: 'all', draft, depth: 0, overrideAccess: true }) as Promise<any>;

const done: string[] = [];
const skipped: string[] = [];
for (const r of rows) {
  const key = `#${r.n} ${r.title}`;
  const collection = TYPE_TO_COLLECTION[r.type];
  if (!collection || !r.slug || !youtubeIdOf(r.yt)) {
    skipped.push(`${key} (мөрийг уншиж чадсангүй: ${r.type} / ${r.slug} / ${r.yt})`);
    continue;
  }
  const section = collection === 'cultureArticle' ? CULTURE_SECTION.find(([p]) => r.path.startsWith(p))?.[1] : undefined;
  if (collection === 'cultureArticle' && !section) {
    skipped.push(`${key} (соёлын нийтлэлийн хэсэг танигдсангүй: ${r.path})`);
    continue;
  }
  const where: any = section ? { and: [{ slug: { equals: r.slug } }, { section: { equals: section } }] } : { slug: { equals: r.slug } };
  const found = await payload.find({ collection: collection as any, where, draft: true, depth: 0, limit: 2, overrideAccess: true, select: { slug: true } as any });
  if (found.docs.length !== 1) {
    skipped.push(`${key} (${collection}/${r.slug}: ${found.docs.length} doc)`);
    continue;
  }
  const id = (found.docs[0] as any).id;
  const pub = await get(collection, id, false);
  const lat = await get(collection, id, true);
  if (pub._status !== 'published') {
    skipped.push(`${key} (нийтлэгдээгүй doc)`);
    continue;
  }
  const p = parts(collection, pub);
  const l = parts(collection, lat);
  if (p.mn !== l.mn || p.shared !== l.shared) {
    skipped.push(`${key} (mn-ийн нийтлээгүй ноорог байна — хамт гарах тул)`);
    continue;
  }
  if (pub.youtubeUrl?.mn || lat.youtubeUrl?.mn) {
    skipped.push(`${key} (mn youtubeUrl аль хэдийн бий: ${pub.youtubeUrl?.mn || lat.youtubeUrl?.mn})`);
    continue;
  }
  if (!dry) {
    await payload.update({
      collection: collection as any,
      id,
      locale: 'mn',
      draft: false,
      data: { youtubeUrl: r.yt, _status: 'published' } as any,
      publishSpecificLocale: 'mn',
      overrideAccess: true,
      // CLI-аас revalidateTag ажиллахгүй; production-ий deploy шинэчилнэ
      context: { skipRevalidate: true },
    } as any);
    const after = await get(collection, id, false);
    const a = parts(collection, after);
    if (after.youtubeUrl?.mn !== r.yt) throw new Error(`${key}: youtubeUrl орсонгүй`);
    if (a.mn !== p.mn || a.en !== p.en || a.shared !== p.shared || a.pl !== p.pl || after._status !== 'published')
      throw new Error(`${key}: youtube-ээс бусад агуулга өөрчлөгдсөн! Зогслоо.`);
  }
  done.push(`${key} → ${collection}/${r.slug}`);
}
console.log(`${dry ? '(dry) ' : ''}Оруулсан: ${done.length}\n  ${done.join('\n  ')}`);
console.log(`Алгассан: ${skipped.length}${skipped.length ? '\n  ' + skipped.join('\n  ') : ''}`);
process.exit(0);
