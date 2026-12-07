// Шалгагдсан mn ноорогийг ЗӨВХӨН mn locale-аар нийтэлнэ (publishSpecificLocale: 'mn'; en ноорог хэвээр үлдэнэ).
// Хэрэглэгч «нийтэл» гэж зөвшөөрсөн багцад л ажиллуулна.
//   node scripts/payload/cli.mjs run scripts/payload/publish-rewrite.ts docs/rewrite/mn/mn-003.md [--only id1,id2] [--dry]
// Нийтлэхийн өмнө mn ноорог файлынхтай яг ижил эсэхийг шалгана; зөрвөл тэр хуудсыг алгасна.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { getPayload } from 'payload';

import config from '@payload-config';

import { lexicalToCf } from '../../lib/cms/richText';

const require = createRequire(import.meta.url);
const REPO = path.resolve(process.cwd(), '..');
const { parseBatch } = require(path.join(REPO, 'scripts/translation/lib/batch.js'));
const { cfToMd } = require(path.join(REPO, 'scripts/translation/lib/md.js'));

const args = process.argv.slice(2);
const file = path.resolve(REPO, args.find((a) => a.endsWith('.md')) || '');
const dry = args.includes('--dry');
const only = args.includes('--only') ? new Set(args[args.indexOf('--only') + 1].split(',')) : null;

const { entries, errors } = parseBatch(fs.readFileSync(file, 'utf8'));
if (errors.length) throw new Error(errors.join('\n'));
const payload = await getPayload({ config });

const mediaCf = new Map<any, string>();
async function loadMedia(v: any) {
  const ids: any[] = [];
  JSON.stringify(v, (k, x) => (x && x.type === 'upload' && x.value != null ? (ids.push(typeof x.value === 'object' ? x.value.id : x.value), x) : x));
  const need = [...new Set(ids)].filter((i) => !mediaCf.has(i));
  if (!need.length) return;
  const res = await payload.find({ collection: 'media', where: { id: { in: need } }, limit: need.length, depth: 0, select: { contentfulId: true } as any, overrideAccess: true });
  for (const d of res.docs as any[]) mediaCf.set(d.id, d.contentfulId);
}

let done = 0;
for (const e of entries) {
  if (only && !only.has(e.id)) continue;
  const doc = (await payload.find({ collection: e.type as any, where: { contentfulId: { equals: e.id } }, draft: true, locale: 'mn' as any, fallbackLocale: false as any, depth: 0, limit: 1, select: Object.fromEntries([...e.fields.map((f: any) => [f.id, true]), ['slug', true]]) as any, overrideAccess: true })).docs[0] as any;
  if (!doc) { console.log(`${e.id}: олдсонгүй — алгасав`); continue; }
  const bad: string[] = [];
  for (const f of e.fields) {
    let v = doc[f.id];
    if (f.kind === 'richText') { await loadMedia(v); v = cfToMd(lexicalToCf(v, { assetId: (m: any) => mediaCf.get(typeof m === 'object' ? m?.id : m) })); }
    if (String(v ?? '').trim() !== f.value.trim()) bad.push(f.id);
  }
  if (bad.length) { console.log(`${e.id}: mn ноорог файлаас зөрүүтэй (${bad.join(', ')}) — алгасав`); continue; }
  if (dry) { console.log(`${e.id}: нийтлэхэд бэлэн (dry)`); done++; continue; }
  // Аль хэдийн нийтэлсэн бол зөвхөн сайтын кэшийг шинэчилнэ
  if (args.includes('--revalidate-only')) { await revalidateLive(e.type, e.id, doc.slug); done++; continue; }
  // Ноорогийн mn талбаруудыг тодорхой дамжуулна (Payload нийтлэгдсэн хувилбар дээр суурилж ноорогийг алгасахаас сэргийлж)
  const data: Record<string, any> = { _status: 'published' };
  for (const f of e.fields) data[f.id] = doc[f.id];
  await payload.update({ collection: e.type as any, id: doc.id, locale: 'mn' as any, data, draft: false, publishSpecificLocale: 'mn', depth: 0, select: { id: true }, overrideAccess: true } as any);
  console.log(`${e.id}: mn нийтлэв`);
  await revalidateLive(e.type, e.id, doc.slug);
  done++;
}

// Скрипт Next-ээс гадуур ажилладаг тул Payload-ийн hook кэшийг шинэчилж чадахгүй → production-ий webhook endpoint-ийг
// (app/api/revalidate, Contentful webhook-тэй ижил хэлбэр) дуудна. --no-revalidate-оор алгасна.
async function revalidateLive(contentType: string, id: string, slug?: string) {
  if (args.includes('--no-revalidate')) return;
  const secret = process.env.CONTENTFUL_REVALIDATE_SECRET;
  if (!secret) return console.log(`  ${id}: CONTENTFUL_REVALIDATE_SECRET алга — сайтын кэш шинэчлэгдээгүй`);
  const site = process.env.REVALIDATE_SITE_URL || 'https://www.travelhubmongolia.com';
  const res = await fetch(`${site}/api/revalidate`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-revalidate-secret': secret },
    body: JSON.stringify({ sys: { type: 'Entry', id, contentType: { sys: { id: contentType } } }, fields: slug ? { slug: { mn: slug } } : {} }),
  });
  const j: any = await res.json().catch(() => ({}));
  console.log(`  ${id}: revalidate ${res.status} ${(j.revalidated || []).join(' ')}`);
}
console.log(`${done} хуудас${dry ? ' (dry run)' : ' нийтлэгдлээ (mn)'}`);
process.exit(0);
