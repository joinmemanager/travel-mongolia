// Дахин бичсэн mn текстийг (docs/rewrite/mn/mn-NNN.md) Payload-ийн ЗӨВХӨН mn locale-д НООРОГ болгон хадгална.
//   node scripts/payload/cli.mjs run scripts/payload/import-rewrite.ts docs/rewrite/mn/mn-003.md [--only id1,id2] [--dry]
// Дүрэм:
// - locale: 'mn' тогтмол (өөр locale-д бичих сонголт байхгүй). draft: true → нийтлэгдсэн хувилбар өөрчлөгдөхгүй.
// - publishedLocales, _status-д хүрэхгүй. Нийтлэх нь тусдаа алхам (publish-rewrite.ts, publishSpecificLocale: 'mn').
// - Бичихийн өмнө en-ийн сүүлийн утгыг авч, бичсэний дараа тулгана: зөрвөл АЛДАА гэж хэвлэнэ.
// - Файлд parse алдаа байвал, эсвэл зургийн asset Payload-д олдохгүй бол юу ч бичихгүй.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { getPayload } from 'payload';

import config from '@payload-config';

import { cfToLexical } from '../../lib/cms/richText';
import { CF_SCHEMA } from '../../payload/cfSchema';

const require = createRequire(import.meta.url);
const REPO = path.resolve(process.cwd(), '..');
const { parseBatch } = require(path.join(REPO, 'scripts/translation/lib/batch.js'));
const { mdToCf } = require(path.join(REPO, 'scripts/translation/lib/md.js'));

const args = process.argv.slice(2);
const file = path.resolve(REPO, args.find((a) => a.endsWith('.md')) || '');
const dry = args.includes('--dry');
const only = args.includes('--only') ? new Set(args[args.indexOf('--only') + 1].split(',')) : null;
const LOCALE = 'mn';

const { entries, errors } = parseBatch(fs.readFileSync(file, 'utf8'));
if (errors.length) throw new Error(`Файлын бүтцийн алдаа:\n${errors.join('\n')}`);

const payload = await getPayload({ config });

const mediaCache = new Map<string, number | string | undefined>();
async function mediaIds(ids: string[]) {
  const need = ids.filter((i) => !mediaCache.has(i));
  if (!need.length) return;
  const res = await payload.find({ collection: 'media', where: { contentfulId: { in: need } }, limit: need.length, depth: 0, select: { contentfulId: true } as any, overrideAccess: true });
  for (const id of need) mediaCache.set(id, res.docs.find((d: any) => d.contentfulId === id)?.id);
}

// 1) Бүгдийг урьдчилан бэлдэж шалгана — нэг ч алдаа байвал юу ч бичихгүй
const plan: { e: any; doc: any; data: Record<string, any> }[] = [];
const problems: string[] = [];
for (const e of entries) {
  if (only && !only.has(e.id)) continue;
  const schema = CF_SCHEMA[e.type];
  if (!schema) { problems.push(`${e.id}: collection алга (${e.type})`); continue; }
  const doc = (await payload.find({ collection: e.type as any, where: { contentfulId: { equals: e.id } }, limit: 1, depth: 0, draft: true, select: { contentfulId: true } as any, overrideAccess: true })).docs[0];
  if (!doc) { problems.push(`${e.type}/${e.id}: Payload-д олдсонгүй`); continue; }
  const data: Record<string, any> = {};
  for (const f of e.fields) {
    const def = schema.fields.find((x) => x.id === f.id);
    if (!def || !def.localized) { problems.push(`${e.id}.${f.id}: localized талбар биш (mn-д тусгаарлан бичих боломжгүй)`); continue; }
    if (f.kind === 'richText') {
      const cf = mdToCf(f.value);
      const assetIds: string[] = [];
      JSON.stringify(cf, (k, v) => (k === 'id' && typeof v === 'string' ? (assetIds.push(v), v) : v));
      await mediaIds(assetIds);
      const miss = assetIds.filter((a) => mediaCache.get(a) == null);
      if (miss.length) problems.push(`${e.id}: зураг Payload-д алга: ${miss.join(', ')}`);
      data[f.id] = cfToLexical(cf, { mediaId: (id) => mediaCache.get(id) });
    } else data[f.id] = f.value;
  }
  plan.push({ e, doc, data });
}
if (problems.length) {
  console.log(`ЗОГСОВ, юу ч бичээгүй:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}

// 2) Бичих (mn ноорог), en хэвээр эсэхийг тулгах
// Neon-ий дамжуулалтыг хэмнэх: зөвхөн бичиж буй талбаруудын en утгыг уншина (select)
const enSnap = async (coll: string, id: any, fields: string[]) =>
  JSON.stringify((await payload.findByID({ collection: coll as any, id, locale: 'en' as any, fallbackLocale: false as any, draft: true, depth: 0, select: Object.fromEntries(fields.map((f) => [f, true])) as any, overrideAccess: true })) ?? null, (k, v) =>
    ['updatedAt', '_status', 'createdAt'].includes(k) ? undefined : v,
  );
let ok = 0;
for (const { e, doc, data } of plan) {
  if (dry) { console.log(`${e.id} (payload ${doc.id}): ${Object.keys(data).join(', ')} — dry`); ok++; continue; }
  const before = await enSnap(e.type, doc.id, Object.keys(data));
  await payload.update({ collection: e.type as any, id: doc.id, locale: LOCALE as any, data, draft: true, depth: 0, select: { id: true } as any, overrideAccess: true, context: { skipRevalidate: true } });
  const after = await enSnap(e.type, doc.id, Object.keys(data));
  if (before !== after) console.log(`АЛДАА ${e.id}: en locale өөрчлөгдсөн байж магадгүй — шалгана уу`);
  console.log(`${e.id} (payload ${doc.id}): mn ноорог хадгаллаа — ${Object.keys(data).join(', ')}`);
  ok++;
}
console.log(`${path.basename(file)} → mn: ${ok} хуудас${dry ? ' (dry run, бичээгүй)' : ' ноорог болгон хадгаллаа'}`);
process.exit(0);
