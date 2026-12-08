// Нэг хэлний (locale) нэг талбарыг шинэчилж зөвхөн тэр хэлээр нийтэлнэ (publishSpecificLocale).
//   node scripts/payload/cli.mjs run scripts/payload/set-locale-field.ts <collection> <contentfulId> <locale> <field> <value> [--dry]
// Хамгаалалт:
//  - тухайн хэлний ноорог нийтлэгдсэнээс өөр бол зогсоно (өөр ноорог санамсаргүй нийтлэгдэхээс сэргийлж);
//  - дараа нь бусад хэлний текст болон тухайн хэлний бусад текст хөндөгдөөгүйг шалгана.
// Neon-ий дамжуулалт хэмнэх: зөвхөн localized текст талбаруудыг уншина (select, depth 0).
import { getPayload } from 'payload';

import config from '@payload-config';

import { CF_SCHEMA } from '../../payload/cfSchema';

const args = process.argv.slice(2);
const [collection, cfId, locale, field, value] = args;
const dry = args.includes('--dry');
if (!collection || !cfId || !locale || !field || value == null) throw new Error('collection, contentfulId, locale, field, value');
const schema = CF_SCHEMA[collection];
const def = schema?.fields.find((f) => f.id === field);
if (!def?.localized) throw new Error(`${collection}.${field} localized талбар биш`);
const texts = schema.fields.filter((f) => f.localized && ['text', 'textarea', 'richText'].includes(f.kind)).map((f) => f.id);
const others = texts.filter((f) => f !== field);
const LOCALES = ['mn', 'en'];

const payload = await getPayload({ config });
const get = async (draft: boolean, loc: string, fields: string[]) =>
  (await payload.find({ collection: collection as any, where: { contentfulId: { equals: cfId } }, draft, locale: loc as any, fallbackLocale: false as any, depth: 0, limit: 1, select: Object.fromEntries([...fields, 'slug'].map((f) => [f, true])) as any, overrideAccess: true })).docs[0] as any;
const pick = (d: any, fields: string[]) => JSON.stringify(fields.map((f) => d?.[f] ?? null));

const draft = await get(true, locale, texts);
const pub = await get(false, locale, texts);
if (!draft) throw new Error(`${cfId}: олдсонгүй`);
if (pick(draft, texts) !== pick(pub, texts)) throw new Error(`${cfId}: ${locale} ноорог нийтлэгдсэнээс өөр — эхлээд шалга (зогсов)`);
console.log(`${cfId} [${locale}] ${field}: ${pub?.[field]} → ${value}`);
if (dry) process.exit(0);

const snap = async () => {
  const o: Record<string, string> = {};
  for (const l of LOCALES) o[l] = pick(await get(false, l, l === locale ? others : texts), l === locale ? others : texts);
  return o;
};
const before = await snap();
await payload.update({ collection: collection as any, id: draft.id, locale: locale as any, data: { [field]: value, _status: 'published' }, draft: false, publishSpecificLocale: locale, depth: 0, select: { id: true }, overrideAccess: true } as any);
const after = await snap();
for (const l of LOCALES) console.log(`  ${l} бусад текст: ${before[l] === after[l] ? 'хөндөгдөөгүй' : 'ӨӨРЧЛӨГДСӨН — шалга!'}`);
console.log(`  нийтлэгдсэн ${locale}.${field} = ${(await get(false, locale, [field]))?.[field]}`);

// Next-ээс гадуур ажилладаг тул production-ий /api/revalidate-ийг дуудна (publish-rewrite.ts-тэй ижил хэлбэр)
const secret = process.env.CONTENTFUL_REVALIDATE_SECRET;
if (!secret) console.log('  CONTENTFUL_REVALIDATE_SECRET алга — сайтын кэш шинэчлэгдээгүй');
else {
  const site = process.env.REVALIDATE_SITE_URL || 'https://www.travelhubmongolia.com';
  const res = await fetch(`${site}/api/revalidate`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-revalidate-secret': secret },
    body: JSON.stringify({ sys: { type: 'Entry', id: cfId, contentType: { sys: { id: collection } } }, fields: draft.slug ? { slug: { mn: draft.slug } } : {} }),
  });
  const j: any = await res.json().catch(() => ({}));
  console.log(`  revalidate ${res.status} ${(j.revalidated || []).join(' ')}`);
}
process.exit(0);
