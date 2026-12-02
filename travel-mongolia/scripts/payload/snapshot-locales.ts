// Payload-ийн бүх агуулгын doc-ийн хэл тус бүрийн hash-ийг хадгална (зөвхөн уншина) — нийтлэх/импортын өмнө, дараа
// харьцуулж mn контент өөрчлөгдөөгүйг баталгаажуулахад.
//   node scripts/payload/cli.mjs run scripts/payload/snapshot-locales.ts <гаралт.json>
//   node scripts/payload/cli.mjs run scripts/payload/snapshot-locales.ts --compare <өмнө.json> <дараа.json>
// Doc бүрт: нийтлэгдсэн (pub*) ба сүүлийн/ноорог (lat*) хувилбарын
//   mn = хэлтэй талбарын mn утга + хэлгүй (бүх хэлд нэг) талбарууд, en = хэлтэй талбарын en утга,
//   st = _status, pl = publishedLocales.
import crypto from 'node:crypto';
import fs from 'node:fs';

import { getPayload } from 'payload';

import config from '@payload-config';
import { CF_SCHEMA } from '@/payload/cfSchema';

const args = process.argv.slice(2);

const SKIP = new Set(['id', 'createdAt', 'updatedAt', '_status', 'publishedLocales']);
const hash = (v: unknown) => crypto.createHash('md5').update(JSON.stringify(v ?? null)).digest('hex');

export function split(collection: string, doc: any) {
  if (!doc) return null;
  const localized = new Set(CF_SCHEMA[collection].fields.filter((f) => f.localized).map((f) => f.id));
  const mn: Record<string, unknown> = {};
  const en: Record<string, unknown> = {};
  for (const k of Object.keys(doc).sort()) {
    if (SKIP.has(k)) continue;
    if (localized.has(k)) {
      mn[k] = doc[k]?.mn ?? null;
      en[k] = doc[k]?.en ?? null;
    } else mn[k] = doc[k];
  }
  const enEmpty = Object.values(en).every((v) => v == null || v === '' || (Array.isArray(v) && !v.length));
  return { mn: hash(mn), en: hash(en), enEmpty, st: doc._status, pl: [...(doc.publishedLocales || [])].sort() };
}

async function take(out: string) {
  const payload = await getPayload({ config });
  const res: Record<string, any[]> = {};
  for (const collection of Object.keys(CF_SCHEMA)) {
    const rows = new Map<number, any>();
    for (const draft of [false, true]) {
      for (let page = 1; ; page++) {
        const r = await payload.find({ collection: collection as any, locale: 'all', draft, depth: 0, limit: 200, page, overrideAccess: true, pagination: true, sort: 'id' });
        for (const d of r.docs as any[]) {
          const row = rows.get(d.id) || { id: d.id, cf: d.contentfulId };
          const s = split(collection, d);
          // draft: false → үндсэн хүснэгт (нийтлэгдсэн хувилбар; хэзээ ч нийтлээгүй бол st = draft)
          if (draft) row.lat = s;
          else row.pub = s;
          rows.set(d.id, row);
        }
        if (!r.hasNextPage) break;
      }
    }
    res[collection] = [...rows.values()];
  }
  fs.writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), collections: res }));
  const all = Object.values(res).flat();
  console.log(
    `${out}: doc ${all.length}; en нийтэлсэн ${all.filter((r) => r.pub?.pl.includes('en')).length}; ` +
      `en ноорог (сүүлийн en ≠ нийтэлсэн en) ${all.filter((r) => r.lat && r.pub && r.lat.en !== r.pub.en && !r.lat.enEmpty).length}`
  );
}

function compare(a: string, b: string) {
  const A = JSON.parse(fs.readFileSync(a, 'utf8')).collections;
  const B = JSON.parse(fs.readFileSync(b, 'utf8')).collections;
  const c = { docs: 0, missing: 0, pubMn: [] as string[], latMn: [] as string[], latEn: [] as string[], pubEn: 0, plAdded: 0, statusChanged: [] as string[], other: [] as string[] };
  for (const col of Object.keys(A)) {
    const bm = new Map((B[col] || []).map((r: any) => [r.id, r]));
    for (const ra of A[col]) {
      c.docs++;
      const rb: any = bm.get(ra.id);
      const key = `${col}/${ra.cf}`;
      if (!rb) {
        c.missing++;
        continue;
      }
      if (ra.pub?.mn !== rb.pub?.mn) c.pubMn.push(key);
      if (ra.lat?.mn !== rb.lat?.mn) c.latMn.push(key);
      if (ra.lat?.en !== rb.lat?.en) c.latEn.push(key);
      if (ra.pub?.en !== rb.pub?.en) c.pubEn++;
      const pa = (ra.pub?.pl || []).join(',');
      const pb = (rb.pub?.pl || []).join(',');
      if (pa !== pb) {
        if (pb === [...new Set([...(ra.pub?.pl || []), 'en'])].sort().join(',')) c.plAdded++;
        else c.other.push(`${key}: publishedLocales ${pa} → ${pb}`);
      }
      if (ra.pub?.st !== rb.pub?.st) c.statusChanged.push(`${key}: ${ra.pub?.st} → ${rb.pub?.st}`);
    }
  }
  console.log(`Doc: ${c.docs}, дараах snapshot-д алга: ${c.missing}`);
  console.log(`НИЙТЛЭГДСЭН mn (+хэлгүй талбар) өөрчлөгдсөн: ${c.pubMn.length}${c.pubMn.length ? ' ← ' + c.pubMn.slice(0, 20).join(', ') : ''}`);
  console.log(`Ноорог/сүүлийн mn өөрчлөгдсөн: ${c.latMn.length}${c.latMn.length ? ' ← ' + c.latMn.slice(0, 20).join(', ') : ''}`);
  console.log(`Ноорог/сүүлийн en өөрчлөгдсөн: ${c.latEn.length}${c.latEn.length ? ' ← ' + c.latEn.slice(0, 20).join(', ') : ''}`);
  console.log(`Нийтлэгдсэн en өөрчлөгдсөн (нийтэлсэн): ${c.pubEn}`);
  console.log(`publishedLocales-д en нэмэгдсэн: ${c.plAdded}; бусад өөрчлөлт: ${c.other.length}${c.other.length ? ' ← ' + c.other.slice(0, 20).join('; ') : ''}`);
  console.log(`Нийтлэгдсэн _status өөрчлөгдсөн: ${c.statusChanged.length}${c.statusChanged.length ? ' ← ' + c.statusChanged.slice(0, 20).join('; ') : ''}`);
}

if (args[0] === '--compare') compare(args[1], args[2]);
else if (args[0]) await take(args[0]);
else throw new Error('гаралтын файл эсвэл --compare <a> <b>');
process.exit(0);
