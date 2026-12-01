// «Бидний тухай»-ийн 10 хүнийг (data/team.ts) Payload-ийн `team` collection руу оруулна (payload-report.md §15).
//   Локал:  DATABASE_URI=postgres://postgres:postgres@127.0.0.1:5433/postgres \
//           node scripts/payload/cli.mjs run scripts/payload/seed-team.ts [--dry]
//   Neon:   ... seed-team.ts --remote   (DATABASE_URI нь 127.0.0.1/localhost биш бол --remote заавал)
//
// Хүн бүрт:
//  1. public/images/team/<файл>.jpg → `media` (R2_* тохируулсан бол R2, үгүй бол .payload-media/). Файлын нэр
//     «team-<файл>.jpg»; ижил нэртэй, ижил хэмжээтэй media байвал дахин upload хийхгүй (хэмжээ өөр бол файлыг солино).
//     alt (title) = нэр (mn/en).
//  2. `team`-д slug (= data/team.ts-ийн id)-аар upsert: locale mn-ээр бичээд (нийтэлсэн), ижил doc-ийг en-ээр
//     (name/role/bio-ийн англи). group, order, email, photo нь localized биш.
// Дахин ажиллуулж болно (давхардахгүй). Хүний бичсэн засварыг (admin) дарж бичнэ — cutover-оос өмнө л ажиллуулна.
// data/team.ts-д байхгүй хүнийг устгахгүй (жагсаалтад хэвлэнэ).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getPayload } from 'payload';

import config from '@payload-config';

import { TEAM } from '../../data/team';

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const remote = args.includes('--remote');

const uri = process.env.DATABASE_URI || '';
const isLocal = !uri || /@(127\.0\.0\.1|localhost)(:\d+)?\//.test(uri);
if (!isLocal && !remote) {
  console.error('DATABASE_URI локал (127.0.0.1/localhost) биш. Neon руу бичих бол --remote нэмнэ үү. Юу ч бичсэнгүй.');
  process.exit(1);
}
const r2 = !!(process.env.R2_BUCKET && process.env.R2_ENDPOINT && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY);
console.log(`DB: ${isLocal ? 'локал' : 'ГАДААД (--remote)'} · зураг: ${r2 ? 'R2' : '.payload-media/ (локал)'}${dry ? ' · --dry (бичихгүй)' : ''}`);

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PUBLIC = path.join(APP, 'public');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-team-'));

// R2 (storage-s3) plugin context-д файлын мэдээлэл хадгалдаг тул дуудлага бүрт шинэ context (import.ts-тэй адил)
const ctx = () => ({ skipRevalidate: true });

const payload = await getPayload({ config });

async function photoId(m: (typeof TEAM)[number]): Promise<number | string | undefined> {
  if (!m.photo?.startsWith('/')) return undefined;
  const src = path.join(PUBLIC, m.photo);
  if (!fs.existsSync(src)) {
    console.warn(`  ! зураг алга: ${m.photo}`);
    return undefined;
  }
  const filename = `team-${path.basename(src)}`;
  const size = fs.statSync(src).size;
  // Payload нэр давхцвал «team-x-1.jpg» болгодог (12/1-нд Neon-д ингэж орсон) → тэр хувилбарыг ч олно
  const stem = filename.replace(/\.[^.]+$/, '');
  const ext = filename.slice(stem.length);
  const found = await payload.find({ collection: 'media', where: { filename: { like: stem } }, limit: 50, depth: 0, overrideAccess: true, sort: 'id' });
  const re = new RegExp(`^${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(-\\d+)?${ext.replace('.', '\\.')}$`);
  const prev: any = found.docs.find((d: any) => re.test(d.filename));
  if (prev && Number(prev.filesize) === size) return prev.id;
  if (dry) {
    console.log(`  зураг: ${filename} ${prev ? 'солих' : 'шинээр upload'}`);
    return prev?.id;
  }
  // Payload файлын нэрийг filePath-ийн basename-ээс авна → «team-» угтвартай хуулбар
  const filePath = path.join(TMP, filename);
  fs.copyFileSync(src, filePath);
  const data: any = { title: m.name.mn };
  const doc: any = prev
    ? await payload.update({ collection: 'media', id: prev.id, data, filePath, locale: 'mn', overrideAccess: true, context: ctx() })
    : await payload.create({ collection: 'media', data, filePath, locale: 'mn', overrideAccess: true, context: ctx() });
  await payload.update({ collection: 'media', id: doc.id, data: { title: m.name.en }, locale: 'en', overrideAccess: true, context: ctx() });
  console.log(`  зураг: ${filename} ${prev ? 'солив' : 'upload'} (id ${doc.id})`);
  return doc.id;
}

let created = 0;
let updated = 0;
for (const m of TEAM) {
  console.log(`${m.group}/${m.order} ${m.id} — ${m.name.mn}`);
  const found = await payload.find({
    collection: 'team' as any,
    where: { slug: { equals: m.id } },
    limit: 1,
    depth: 0,
    draft: true,
    overrideAccess: true,
  });
  const prev: any = found.docs[0];
  const photo = await photoId(m);
  if (dry) {
    console.log(`  team: ${prev ? `шинэчлэх (id ${prev.id})` : 'шинээр'}`);
    continue;
  }
  const base = { slug: m.id, group: m.group, order: m.order, email: m.email || null, photo: photo ?? null, _status: 'published' };
  const mn = { ...base, name: m.name.mn, role: m.role.mn, bio: m.bio.mn };
  const en = { ...base, name: m.name.en, role: m.role.en, bio: m.bio.en };
  const doc: any = prev
    ? await payload.update({ collection: 'team' as any, id: prev.id, data: mn as any, locale: 'mn', overrideAccess: true, context: ctx() })
    : await payload.create({ collection: 'team' as any, data: mn as any, locale: 'mn', overrideAccess: true, context: ctx() });
  await payload.update({ collection: 'team' as any, id: doc.id, data: en as any, locale: 'en', overrideAccess: true, context: ctx() });
  prev ? updated++ : created++;
}

// Шалгалт: нийтлэгдсэн хүмүүс, хоёр хэлээр
const all = await payload.find({
  collection: 'team' as any,
  where: { _status: { equals: 'published' } },
  sort: 'order',
  limit: 300,
  depth: 1,
  locale: 'all' as any,
  overrideAccess: true,
});
const known = new Set(TEAM.map((m) => m.id));
const byGroup: Record<string, number> = {};
let noEn = 0;
let noPhoto = 0;
for (const d of all.docs as any[]) {
  byGroup[d.group] = (byGroup[d.group] || 0) + 1;
  if (!d.name?.en || !d.bio?.en) noEn++;
  if (!d.photo) noPhoto++;
}
const extra = (all.docs as any[]).filter((d) => !known.has(d.slug)).map((d) => d.slug || d.id);
console.log(`\nШинэ ${created}, шинэчилсэн ${updated}. Нийтлэгдсэн: ${all.totalDocs} (${Object.entries(byGroup).map(([g, n]) => `${g} ${n}`).join(', ')}); en дутуу ${noEn}, зураггүй ${noPhoto}`);
if (extra.length) console.log(`data/team.ts-д байхгүй (устгаагүй): ${extra.join(', ')}`);
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(0);
