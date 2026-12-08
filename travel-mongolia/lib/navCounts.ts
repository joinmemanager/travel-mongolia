import type { NavItem, NavSection } from './navigation';
import { CULTURE_CATEGORIES, getPlacesByCategory } from './tourismPlaces';

// Цэсний «Бүгдийг үзэх (N)»-ийн бодит тоо (NavItem.countKey). Layout бүх хуудсанд дуудагддаг тул:
// - /things-to-do/museums-тэй яг ижил query (getPlacesByCategory) → Data Cache-ийг хуваалцана, шинэ хүсэлт гаргахгүй.
// - Процесс дотор нэг удаа (12 цаг) тооцно: preview/локал build-д (Preview API, кэшгүй) хуудас бүр Contentful/Neon руу
//   явахгүй (memory: layout-level дуудлага build-ийг rate-limit-д оруулдаг).
// - Алдаа гарвал тоо байхгүй (цэс «Бүгдийг үзэх» гэж л гарна), хуудас унахгүй.
type Counts = Partial<Record<NonNullable<NavItem['countKey']>, number>>;

const TTL_MS = 12 * 60 * 60 * 1000;
let memo: { at: number; value: Promise<Counts> } | null = null;

async function compute(): Promise<Counts> {
  try {
    const places = await getPlacesByCategory(CULTURE_CATEGORIES);
    return places.length > 0 ? { culturePlaces: places.length } : {};
  } catch (err) {
    console.error('Цэсний тоо (navCounts) тооцож чадсангүй:', (err as Error)?.message);
    return {};
  }
}

export function navCounts(): Promise<Counts> {
  if (!memo || Date.now() - memo.at > TTL_MS) memo = { at: Date.now(), value: compute() };
  return memo.value;
}

// countKey-тэй зүйлд viewAllCount-ийг бөглөнө (бусад нь өөрчлөгдөхгүй)
export function withNavCounts(sections: NavSection[], counts: Counts): NavSection[] {
  return sections.map((s) => ({
    ...s,
    items: s.items.map((i) => (i.countKey && counts[i.countKey] != null ? { ...i, viewAllCount: counts[i.countKey] } : i)),
  }));
}
