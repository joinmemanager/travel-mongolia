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

const pathOf = (href: string) => href.split(/[?#]/)[0];

// Контентгүй хуудас (lib/emptyPages.ts) руу заасан зүйлсийг хасна. Дэд цэсний өөрийнх нь хуудас хоосон ч
// бусад 3-р түвшний холбоос үлдвэл баганыг хадгалж, href-ийг эхний үлдсэн холбоос руу шилжүүлнэ.
function withoutEmpty(items: NavItem[], empty: Set<string>): NavItem[] {
  if (empty.size === 0) return items;
  const isEmpty = (i: NavItem) => empty.has(pathOf(i.href));
  return items.flatMap((i) => {
    const children = i.children?.filter((c) => !isEmpty(c));
    if (!isEmpty(i)) return [children ? { ...i, children } : i];
    if (!children?.length) return [];
    return [{ ...i, href: children[0].href, children }];
  });
}

// Footer-т (components/SiteFooter.tsx): зөвхөн контентгүй хуудсуудыг хасна. Зүйлгүй болсон багана хасагдана.
export function withoutEmptyPages(sections: NavSection[], empty: Set<string>): NavSection[] {
  return sections
    .map((s) => ({ ...s, items: withoutEmpty(s.items, empty) }))
    .filter((s) => s.items.length > 0);
}

// countKey-тэй зүйлд viewAllCount-ийг бөглөж, контентгүй хуудсуудыг (empty) хасна. Зүйлгүй болсон хэсэг хасагдана.
export function withNavCounts(sections: NavSection[], counts: Counts, empty: Set<string> = new Set()): NavSection[] {
  return sections
    .map((s) => ({
      ...s,
      items: withoutEmpty(s.items, empty).map((i) =>
        i.countKey && counts[i.countKey] != null ? { ...i, viewAllCount: counts[i.countKey] } : i
      ),
    }))
    .filter((s) => s.items.length > 0);
}
