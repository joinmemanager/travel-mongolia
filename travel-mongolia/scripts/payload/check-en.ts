// en locale-ийн утгыг (fallback-гүй) ноорог ба нийтлэгдсэн хувилбарт харьцуулна (ЗӨВХӨН УНШИНА).
//   node scripts/payload/cli.mjs run scripts/payload/check-en.ts <collection> <contentfulId,...>
import { getPayload } from 'payload';

import config from '@payload-config';

import { CF_SCHEMA } from '../../payload/cfSchema';

const [collection, idsArg] = process.argv.slice(2);
const payload = await getPayload({ config });
const loc = CF_SCHEMA[collection].fields.filter((f) => f.localized).map((f) => f.id);
for (const cfId of idsArg.split(',')) {
  const q = (draft: boolean, locale: string) =>
    payload.find({ collection: collection as any, where: { contentfulId: { equals: cfId } }, draft, locale: locale as any, fallbackLocale: false as any, depth: 0, limit: 1, overrideAccess: true });
  const enD = (await q(true, 'en')).docs[0] as any;
  const enP = (await q(false, 'en')).docs[0] as any;
  const mnD = (await q(true, 'mn')).docs[0] as any;
  const filled = loc.filter((k) => enD?.[k] != null && enD[k] !== '');
  const diff = loc.filter((k) => JSON.stringify(enD?.[k] ?? null) !== JSON.stringify(enP?.[k] ?? null));
  const sameAsMn = filled.filter((k) => JSON.stringify(enD[k]) === JSON.stringify(mnD?.[k]));
  console.log(`${cfId}: en(ноорог) бөглөсөн=[${filled.join(',')}] ноорог≠нийтлэгдсэн=[${diff.join(',')}] mn-тэй ижил=[${sameAsMn.join(',')}] _status=${enD?._status} publishedLocales=${(enD?.publishedLocales || []).join('/')}`);
}
process.exit(0);
