import { client } from './contentful';
import { SAMPLE_PREFIX } from './localContent';
import { isPreviewEnv } from './navigation';

// Контентгүй (0 зүйлтэй) үед цэс, footer-оос нуугдаж, noindex, sitemap-гүй болох жагсаалт хуудсууд
// (docs/plan/menu-orphans.md). Тоо 0-ээс их болмогц (Payload/Contentful-д нийтлэхэд) автоматаар буцаж гарна.
//
// Хөнгөн query (2026-12-12): хуудасны бүтэн fetch (include 2, зураг, холбоос) 2 MB-аас хэтэрч Data Cache-д
// хадгалагдахгүй, layout-ын дуудлага бүр DB руу явж болзошгүй тул энд зөвхөн id + нэр (include 0) асууна.
// client.getEntries нь lib/contentful.ts-ийн Data Cache-тэй (төрлийн tag-аар нийтлэхэд хүчингүй болно).
// Алдааг энд залгихгүй: throw болбол доорх compute() «тодорхойгүй» гэж үзээд хуудсыг нуухгүй.
const titles = async (contentType: string, field: 'title' | 'name', filter: Record<string, string> = {}) => {
  const res = await client.getEntries({
    content_type: contentType,
    select: ['sys.id', `fields.${field}`],
    include: 0,
    limit: 1000,
    ...filter,
  } as any);
  return res.items.map((e: any) => String(e.fields?.[field] || ''));
};

// lib/localContent.ts isVisible-тэй ижил: «[ЖИШЭЭ]» entry production дээр харагдахгүй тул тоонд орохгүй
const visibleCount = (names: string[]) =>
  names.filter((n) => n && (isPreviewEnv() || !n.startsWith(SAMPLE_PREFIX))).length;

const COUNTERS: Record<string, () => Promise<number>> = {
  '/local/experiences': async () => visibleCount(await titles('communityExperience', 'title')),
  '/local/guides': async () => visibleCount(await titles('localProvider', 'name', { 'fields.providerType': 'guide' })),
  '/local/products': async () => visibleCount(await titles('localProduct', 'name')),
};

// Layout бүх хуудсанд дууддаг тул процесс дотор богино хугацаанд нэг удаа тооцно (lib/navCounts.ts-тэй адил).
// Data Cache нийтлэхэд шинэчлэгддэг тул энэ хугацаа л «буцаж гарах» хоцролт болно.
const TTL_MS = 10 * 60 * 1000;
let memo: { at: number; value: Promise<Set<string>> } | null = null;

async function compute(): Promise<Set<string>> {
  const results = await Promise.all(
    Object.entries(COUNTERS).map(async ([path, count]) => {
      try {
        return (await count()) === 0 ? path : null;
      } catch (err) {
        // Алдаа = тоо тодорхойгүй: хуудсыг нуухгүй (хоосон гэж буруу дүгнэхгүй)
        console.error(`Хоосон хуудасны тоо (${path}) тооцож чадсангүй:`, (err as Error)?.message);
        return null;
      }
    })
  );
  return new Set(results.filter((p): p is string => p !== null));
}

// Одоогоор контентгүй хуудсуудын зам
export function emptyPages(): Promise<Set<string>> {
  if (!memo || Date.now() - memo.at > TTL_MS) memo = { at: Date.now(), value: compute() };
  return memo.value;
}

export async function isEmptyPage(path: string): Promise<boolean> {
  return path in COUNTERS && (await emptyPages()).has(path);
}
