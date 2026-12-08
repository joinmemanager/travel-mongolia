import { normalizeSearchText } from './searchText';
import type { Short } from './shorts';

// Музейн хуудсанд (/things-to-do/museums/<slug>) «Энэ музейн бичлэг»: музейн playlist-ийн (lib/shorts.ts `museums`)
// бичлэгийн гарчигт тухайн музейн нэрийн гол хэсэг орсон эсэхээр. Цэвэр функц (fetch-гүй),
// scripts/shorts/test-museum-match.js шалгадаг.
//
// Болгоомжтой дүрэм (таарахгүй бол юу ч гаргахгүй):
//  1. Нэрээс ерөнхий үгсийг (музей, аймгийн, хотын, монголын, нэрэмжит …) хасаад үлдсэн «гол үгс» бүгд гарчигт
//     үгийн эхлэлээр (нөхцөл залгаварыг тооцох эх, MuseumKey) таарна. 1 үсэгтэй үг («Г.») тооцогдохгүй.
//  2. Гол үг 3-аас цөөн бол гарчигт «музей» ч орсон байх ёстой («Архангай аймгийн музей» ↔ Архангайн байгалийн
//     бичлэг, «Үлэг гүрвэлийн төв музей» ↔ «Үлэг гүрвэлийн олдвор» биш).
//  3. Нэг бичлэг хэд хэдэн музейд таарвал хамгийн олон гол үгтэйд нь (жишээ нь «Монголын үндэсний хувцасны музей»
//     > «Монголын үндэсний музей») л оноогдоно, аймаг/хотын нэрт музей сул; тэнцвэл аль алинд нь гаргахгүй.
// Тайлбар (description)-ыг ашиглаагүй: тайлбарт бусад музейн нэр дурдагдах нь элбэг, бас Short-д хадгалагддаггүй.

// normalizeSearchText-ийн дараах хэлбэрээр (ү→у, ө→о, й→и)
const GENERIC = new Set([
  'музеи', 'музеин', 'музеиин', 'музеии', 'аимгиин', 'аимаг', 'аимгын', 'хотын', 'хот', 'монголын', 'монгол',
  'нэрэмжит', 'тов', 'улсын', 'дахь', 'буюу', 'ба', 'болон',
]);

export interface MuseumName {
  slug: string;
  title: string;
}

const words = (s: string) => normalizeSearchText(s).split(' ').filter(Boolean);

const isMuseumWord = (w: string) => w.startsWith('музе');

// Гол үг: text = үг эсвэл түүний эх. ≤3 үсэгтэй («өв», «хар», «сүм») бүтэн үгээр, 4 үсэгтэй нь +3 хүртэлх
// залгавартай, 5+ үсэгтэй нь эхээр (эхний 60%, ≥3: «ордон» → «орд» ↔ «ордны», эгшиг гээгдэх) таарна.
export interface MuseumKey {
  text: string;
  match: 'exact' | 'short' | 'stem';
}

function keyOf(w: string): MuseumKey {
  if (w.length <= 3) return { text: w, match: 'exact' };
  if (w.length === 4) return { text: w, match: 'short' };
  return { text: w.slice(0, Math.max(3, Math.ceil(w.length * 0.6))), match: 'stem' };
}

// Музейн нэрийн гол үгс. Бүгд ерөнхий үг бол («Төв аймгийн музей») «музей»-өөс бусад бүх үг.
// 1 үсэгтэй үг («Г.Жуковын»-ы «г») тооцогдохгүй.
export function museumKeys(title: string): MuseumKey[] {
  const all = words(title).filter((w) => w.length >= 2);
  const keys = all.filter((w) => !GENERIC.has(w));
  const uniq = [...new Set(keys.length ? keys : all.filter((w) => !isMuseumWord(w)))];
  return uniq.map(keyOf);
}

// Аймаг/хотын нэрээр нэрлэсэн музей («Архангай аймгийн музей», «Улаанбаатар хотын музей»): тусгай нэртэй музей
// («Ялалт музей») ижил тооны гол үгээр таарвал тэр нь давуу
const placeNamed = (title: string) => words(title).some((w) => w === 'аимгиин' || w === 'хотын');

const keyHit = (k: MuseumKey, w: string) =>
  k.match === 'exact' ? w === k.text : k.match === 'short' ? w.startsWith(k.text) && w.length <= k.text.length + 3 : w.startsWith(k.text);

function matchesTitle(keys: MuseumKey[], videoTitle: string): boolean {
  if (keys.length === 0) return false;
  const vw = words(videoTitle);
  if (!keys.every((k) => vw.some((w) => keyHit(k, w)))) return false;
  if (keys.length < 3 && !vw.some(isMuseumWord)) return false;
  return true;
}

// Бичлэг бүрийг хамгийн тохирох нэг музейд оноох: slug → бичлэгүүд (playlist-ийн дарааллаар)
export function matchMuseumVideos(museums: MuseumName[], videos: Short[]): Map<string, Short[]> {
  const keyed = museums.map((m) => {
    const keys = museumKeys(m.title);
    return { slug: m.slug, keys, score: keys.length - (placeNamed(m.title) ? 0.5 : 0) };
  });
  const out = new Map<string, Short[]>();
  for (const v of videos) {
    const hits = keyed.filter((m) => matchesTitle(m.keys, v.title));
    if (hits.length === 0) continue;
    const best = Math.max(...hits.map((h) => h.score));
    const top = hits.filter((h) => h.score === best);
    if (top.length !== 1) continue;
    out.set(top[0].slug, [...(out.get(top[0].slug) || []), v]);
  }
  return out;
}
