// Дахин бичих хуудсуудын одоогийн mn текстийг Payload-аас (ЗӨВХӨН УНШИНА) батч файл болгон гаргана.
//   node scripts/payload/cli.mjs run scripts/payload/export-rewrite.ts <collection> <contentfulId,...> <out.md>
// Хэлбэр: scripts/translation/lib/batch.js (@@@ ENTRY / @@ FIELD / @@@ END).
// mn-ийн сүүлийн хувилбарыг (ноорог байвал ноорог) авна; нийтлэгдсэнээс ялгаатай бол толгойд тэмдэглэнэ.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { getPayload } from 'payload';

import config from '@payload-config';

import { lexicalToCf } from '../../lib/cms/richText';
import { CF_SCHEMA } from '../../payload/cfSchema';

const require = createRequire(import.meta.url);
const REPO = path.resolve(process.cwd(), '..');
const { serializeEntry } = require(path.join(REPO, 'scripts/translation/lib/batch.js'));
const { cfToMd } = require(path.join(REPO, 'scripts/translation/lib/md.js'));

const [collection, idsArg, outArg] = process.argv.slice(2);
if (!collection || !idsArg || !outArg) throw new Error('collection, contentfulId-ууд, out.md');
const schema = CF_SCHEMA[collection];
if (!schema) throw new Error(`collection алга: ${collection}`);
const textFields = schema.fields.filter((f) => f.localized && ['text', 'textarea', 'richText'].includes(f.kind));

const payload = await getPayload({ config });
const mediaCf = new Map<any, string>();
async function loadMedia(ids: any[]) {
  const need = [...new Set(ids)].filter((i) => i != null && !mediaCf.has(i));
  if (!need.length) return;
  const res = await payload.find({ collection: 'media', where: { id: { in: need } }, limit: need.length, depth: 0, select: { contentfulId: true } as any, overrideAccess: true });
  for (const d of res.docs as any[]) mediaCf.set(d.id, d.contentfulId);
}
function uploadIds(v: any, acc: any[] = []) {
  if (v && typeof v === 'object') {
    if (v.type === 'upload' && v.value != null) acc.push(typeof v.value === 'object' ? v.value.id : v.value);
    for (const k of Object.keys(v)) uploadIds(v[k], acc);
  }
  return acc;
}

// Neon-ий дамжуулалт хэмнэх: зөвхөн гаргах талбаруудыг уншина (select)
const sharedFields = schema.fields.filter((f) => !f.localized && ['text', 'number'].includes(f.kind) && !['slug', 'sourceUrl'].includes(f.id));
const select: Record<string, true> = { _status: true, publishedLocales: true };
for (const f of [...textFields, ...sharedFields]) select[f.id] = true;
const out: string[] = [];
for (const cfId of idsArg.split(',')) {
  const q = (draft: boolean) =>
    payload.find({ collection: collection as any, where: { contentfulId: { equals: cfId } }, draft, locale: 'mn' as any, depth: 0, limit: 1, select: (draft ? select : Object.fromEntries(textFields.map((f) => [f.id, true]))) as any, overrideAccess: true });
  const doc = (await q(true)).docs[0] as any;
  if (!doc) {
    out.push(`<!-- ${cfId}: Payload-д олдсонгүй -->`);
    continue;
  }
  const pub = (await q(false)).docs[0] as any;
  const fields: any[] = [];
  const diff: string[] = [];
  for (const f of textFields) {
    let v = doc[f.id];
    if (pub && JSON.stringify(pub[f.id] ?? null) !== JSON.stringify(v ?? null)) diff.push(f.id);
    if (v == null || v === '') continue;
    if (f.kind === 'richText') {
      await loadMedia(uploadIds(v));
      v = cfToMd(lexicalToCf(v, { assetId: (m: any) => mediaCf.get(typeof m === 'object' ? m?.id : m) }));
    }
    fields.push({ id: f.id, kind: f.kind, value: String(v) });
  }
  // Хэлнээс хамаарахгүй (en-д ч харагдах) тоон/текст талбар — засахгүй, зөвхөн мэдээлэл
  const shared = schema.fields
    .filter((f) => !f.localized && ['text', 'number'].includes(f.kind) && !['slug', 'sourceUrl'].includes(f.id) && doc[f.id] != null && doc[f.id] !== '')
    .map((f) => `${f.id}=${doc[f.id]}`)
    .join('; ');
  out.push(`<!-- ${cfId} payloadId=${doc.id} _status=${doc._status} publishedLocales=${(doc.publishedLocales || []).join('/')} mn-ноорог≠нийтлэгдсэн: ${diff.join(',') || 'үгүй'}${shared ? ` | хуваалцсан талбар: ${shared}` : ''} -->`);
  out.push(serializeEntry({ id: cfId, type: collection, url: '', fields }));
}
fs.writeFileSync(path.resolve(REPO, outArg), out.join('\n\n') + '\n');
console.log(`${idsArg.split(',').length} хуудас → ${outArg}`);
process.exit(0);
