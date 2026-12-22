import { client, rethrowOutage } from '@/lib/contentful';
import { creditOf, type ImageCredit } from '@/lib/imageCredit';
import { provinceHeroImage } from '@/lib/provinceHero';
import { rlwOf, type RlwMedia } from '@/lib/readListenWatch';

// Аймгийн сумд (soum төрөл, TIC-ээс шилжүүлсэн). ownPage=true бол /province/<аймаг>/<сум>
// тусдаа хуудастай, бусад нь аймгийн хуудсанд товч жагсаалтаар харагдана.
export interface Soum {
  id: string;
  title: string;
  slug: string;
  ownPage: boolean;
  body: any;
  image?: string;
  imageId?: string;
  imageCredit?: ImageCredit;
  // Аймгийн hero (сумын зураг сүлд/газрын зураг үед hero-д хэрэглэнэ). getSoum (include: 2) дээр л бүрэн.
  provinceHero: { src: string; alt: string; credit?: ImageCredit };
  seoTitle?: string;
  seoDescription?: string;
  // Тоо баримт (Contentful-д бөглөсөн бол): сумын төв, хүн ам, газар нутаг
  center?: string;
  population?: string;
  area?: string;
  provinceId: string;
  provinceSlug: string;
  provinceTitle: string;
  // Орчуулга нийтлэгдсэн хэлүүд (Payload-ийн publishedLocales; Contentful горимд үргэлж хоосон) — /en/... хуудас
  publishedLocales: string[];
  // «Унших / Сонсох / Үзэх» (lib/readListenWatch.ts)
  media?: RlwMedia;
}

function imageUrl(asset: any): string | undefined {
  const url = asset?.fields?.file?.url;
  if (!url) return undefined;
  return url.startsWith('//') ? `https:${url}` : url;
}

function toSoum(e: any): Soum {
  const f = e.fields || {};
  const p = f.province?.fields || {};
  return {
    id: e.sys.id,
    title: String(f.title || ''),
    slug: String(f.slug || e.sys.id),
    ownPage: f.ownPage === true,
    body: f.body,
    image: imageUrl(f.image),
    imageId: f.image?.sys?.id,
    imageCredit: creditOf(f.image),
    seoTitle: f.seoTitle,
    seoDescription: f.seoDescription,
    center: f.center || undefined,
    population: f.population || undefined,
    area: f.area || undefined,
    provinceId: String(f.province?.sys?.id || ''),
    provinceSlug: String(p.slug || f.province?.sys?.id || ''),
    provinceTitle: String(p.title || ''),
    provinceHero: provinceHeroImage(p, String(p.slug || ''), String(p.title || '')),
    publishedLocales: Array.isArray(f.publishedLocales) ? f.publishedLocales : [],
    media: rlwOf(f),
  };
}

// Нэг аймгийн бүх сум, нэрийн дарааллаар
export async function getSoumsOfProvince(provinceId: string): Promise<Soum[]> {
  try {
    const res = await client.getEntries({
      content_type: 'soum',
      'fields.province.sys.id': provinceId,
      order: ['fields.title'],
      limit: 200,
      include: 1,
    } as any);
    return res.items.map(toSoum).sort((a, b) => a.title.localeCompare(b.title, 'mn'));
  } catch (err) {
    rethrowOutage(err);
    console.error('Сумдын жагсаалт татахад алдаа гарлаа:', err);
    return [];
  }
}

// /province/<аймаг>/<сум>: slug-аар хайж, аймгийн slug таарсныг буцаана
export async function getSoum(provinceSlug: string, soumSlug: string): Promise<Soum | null> {
  try {
    const res = await client.getEntries({
      content_type: 'soum',
      'fields.slug': decodeURIComponent(soumSlug),
      limit: 50,
      // 2: аймгийн entry-ийн зураг/сүлд asset-ийг задална (provinceHero)
      include: 2,
    } as any);
    const found = res.items.map(toSoum).find((s) => s.provinceSlug === decodeURIComponent(provinceSlug));
    return found || null;
  } catch (err) {
    rethrowOutage(err);
    console.error('Сум татахад алдаа гарлаа:', err);
    return null;
  }
}
