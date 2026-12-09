import { getExperiences, getProducts, getProviders } from './localContent';

// Контентгүй (0 зүйлтэй) үед цэснээс нуугдаж, noindex, sitemap-гүй болох жагсаалт хуудсууд
// (docs/plan/menu-orphans.md). Тоо 0-ээс их болмогц (Payload/Contentful-д нийтлэхэд) автоматаар буцаж гарна.
// Тоолуур нь хуудас өөрөө ашигладаг ижил fetch (lib/localContent.ts) → Data Cache-ийг хуваалцана, Neon руу
// нэмэлт query явахгүй (нийтлэх үед tag-аар хүчингүй болно).
const COUNTERS: Record<string, () => Promise<number>> = {
  '/local/experiences': async () => (await getExperiences()).length,
  '/local/guides': async () => (await getProviders()).filter((p) => p.providerType === 'guide').length,
  '/local/products': async () => (await getProducts()).length,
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
