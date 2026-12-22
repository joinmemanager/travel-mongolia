// «Үзэх» товчны санал: одоо байгаа YouTube бичлэгүүдийг (Shorts playlist-үүд, «Монголын үзэсгэлэн») гарчгаар нь
// сайтын хуудастай тааруулж docs/plan/watch-matches.md-д жагсаана. DB-д ЮУ Ч БИЧИХГҮЙ (зөвхөн уншина) —
// эзэмшигч шалгаж «оруул» гэсний дараа youtubeUrl-ийг тусад нь оруулна.
//
//   node scripts/payload/cli.mjs run scripts/rlw/suggest-watch-matches.ts <videos.json> <гаралт.md>
//
// videos.json: [{ id, title, source, kind: 'short' | 'video', duration? }] — production-ийн /stories/photo-video/<сэдэв>,
// /videos хуудаснаас (YouTube API-ийн түлхүүр локалд байхгүй үед). Хуудасны жагсаалт: Payload (нийтлэгдсэн, mn).
// Neon руу санамсаргүй холбогдохгүйн тулд DATABASE_URI нь neon.tech бол зогсоно (локал Postgres-оос уншина).
//
// Тааруулах дүрэм (lib/museumVideos.ts-ийн болгоомжтой дүрмийг өргөтгөсөн):
//  - Музей: matchMuseumVideos-ийг яг хэвээр (сайтын «Энэ музейн бичлэг»-тэй ижил үр дүн).
//  - Бусад хуудас: нэрээс ерөнхий үгсийг (аймаг, сум, газар, байгалийн, нуур биш …) хасаад үлдсэн гол үгс БҮГД
//    бичлэгийн гарчигт үгийн эхлэлээр таарна. Гол үг ≥2 ба бичлэгийн гарчгийн гол үгс ч хуудасны нэрэнд байвал (хоёр
//    тал) → «өндөр»; ≥2 нэг тал л → «дунд»; 1 гол үг → зөвхөн хоёр тал бүрэн таарвал «дунд»; бусад нь санал болгохгүй.
//  - Нэг бичлэг хэд хэдэн хуудсанд таарвал хамгийн олон гол үгтэйд нь; тэнцвэл «эргэлзээтэй» хэсэгт.
import fs from 'node:fs';

import { getPayload } from 'payload';

import config from '@payload-config';
import { matchMuseumVideos, museumKeys, type MuseumKey } from '@/lib/museumVideos';
import { normalizeSearchText } from '@/lib/searchText';

// lib/tourismPlaces.ts CATEGORY_INFO[*].base, lib/cultureArticles.ts CULTURE_SECTIONS[*].base-тай ижил (тэдгээр нь
// lib/contentful-ийг импортолдог тул cli.mjs-ийн type-stripping-д ачаалагдахгүй)
const PLACE_BASE: Record<string, string> = {
  'strictly-protected': '/destination/protected',
  'national-park': '/destination/protected',
  'nature-reserve': '/destination/protected',
  'natural-monument': '/destination/protected',
  museum: '/things-to-do/museums',
  theatre: '/things-to-do/museums',
  'culture-center': '/things-to-do/museums',
  sanatorium: '/things-to-do/wellness',
  landscape: '/destination/landscapes',
};
const CULTURE_BASE: Record<string, string> = {
  'ethnic-groups': '/about/culture/ethnic-groups',
  people: '/about/history/people',
  religion: '/about/culture/religion',
  traditions: '/about/traditions',
};

interface Video {
  id: string;
  title: string;
  source: string;
  kind: 'short' | 'video';
  duration?: string;
}
interface Page {
  collection: string;
  id: number;
  title: string;
  url: string;
  museum?: boolean;
  slug: string;
}

const [videosPath, outPath] = process.argv.slice(2);
if (!videosPath || !outPath) throw new Error('usage: suggest-watch-matches.ts <videos.json> <out.md>');
if (/neon\.tech/.test(process.env.DATABASE_URI || '')) throw new Error('DATABASE_URI нь Neon — локал DB-ээс л уншина');

// normalizeSearchText-ийн дараах хэлбэрээр (ү→у, ө→о, й→и). «нуур», «хийд», «хад» г.м. нь нэрийн салшгүй хэсэг тул үлдээнэ.
const GENERIC = new Set([
  'музеи', 'музеин', 'аимгиин', 'аимаг', 'аимгын', 'сумын', 'сум', 'хотын', 'хот', 'монголын', 'монгол', 'нэрэмжит',
  'тов', 'улсын', 'дахь', 'буюу', 'ба', 'болон', 'байгалиин', 'цогцолборт', 'газар', 'нооц', 'дурсгалт', 'дархан',
  'цаазат', 'тусгаи', 'хамгаалалттаи', 'дуурэг', 'дуургиин', 'туух', 'соелын', 'тухаи',
]);
const words = (s: string) => normalizeSearchText(s).split(' ').filter(Boolean);
function keyOf(w: string): MuseumKey {
  if (w.length <= 3) return { text: w, match: 'exact' };
  if (w.length === 4) return { text: w, match: 'short' };
  return { text: w.slice(0, Math.max(3, Math.ceil(w.length * 0.6))), match: 'stem' };
}
const pageKeys = (title: string): MuseumKey[] => [...new Set(words(title).filter((w) => w.length >= 2 && !GENERIC.has(w)))].map(keyOf);
const keyHit = (k: MuseumKey, w: string) =>
  k.match === 'exact' ? w === k.text : k.match === 'short' ? w.startsWith(k.text) && w.length <= k.text.length + 3 : w.startsWith(k.text);
const hits = (keys: MuseumKey[], title: string) => {
  const vw = words(title);
  return keys.length > 0 && keys.every((k) => vw.some((w) => keyHit(k, w)));
};

const isoSeconds = (d?: string) => {
  const m = d?.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  return m ? Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0) : undefined;
};

async function loadPages(): Promise<Page[]> {
  const payload = await getPayload({ config });
  const find = (collection: string, select: Record<string, true>) =>
    payload
      .find({ collection: collection as any, where: { _status: { equals: 'published' } }, pagination: false, depth: 1, locale: 'mn', overrideAccess: true, select: { ...select, slug: true } as any })
      .then((r) => r.docs as any[]);
  const out: Page[] = [];
  for (const d of await find('province', { title: true }))
    out.push({ collection: 'province', id: d.id, title: d.title, slug: d.slug, url: `/province/${d.slug}` });
  for (const d of await find('soum', { title: true, ownPage: true, province: true }))
    if (d.ownPage && d.province?.slug) out.push({ collection: 'soum', id: d.id, title: d.title, slug: d.slug, url: `/province/${d.province.slug}/${d.slug}` });
  for (const d of await find('place', { title: true, category: true })) {
    const base = PLACE_BASE[d.category];
    if (base) out.push({ collection: 'place', id: d.id, title: d.title, slug: d.slug, url: `${base}/${d.slug}`, museum: d.category === 'museum' });
  }
  for (const d of await find('heritagePlace', { name: true, contentfulId: true }))
    out.push({ collection: 'heritagePlace', id: d.id, title: d.name, slug: d.slug, url: `/destination/heritage/place/${d.slug || d.contentfulId || d.id}` });
  for (const d of await find('destination', { title: true, contentfulId: true }))
    out.push({ collection: 'destination', id: d.id, title: d.title, slug: d.slug, url: `/destination/${d.slug || d.contentfulId || d.id}` });
  for (const d of await find('historyArticle', { title: true }))
    out.push({ collection: 'historyArticle', id: d.id, title: d.title, slug: d.slug, url: `/about/history/${d.slug}` });
  for (const d of await find('cultureArticle', { title: true, section: true })) {
    const base = CULTURE_BASE[d.section];
    if (base) out.push({ collection: 'cultureArticle', id: d.id, title: d.title, slug: d.slug, url: `${base}/${d.slug}` });
  }
  return out.filter((p) => p.title && p.slug);
}

const SOURCE_LABEL: Record<string, string> = {
  videos: '«Монголын үзэсгэлэн» (хэвтээ)',
  museums: 'Shorts: Музей',
  traditions: 'Shorts: Уламжлалт ёс заншил',
  'historical-figures': 'Shorts: Түүхэн эрхмүүд',
  buddhism: 'Shorts: Бурхны шашин',
  heritage: 'Shorts: Түүхийн өв соёл',
  nature: 'Shorts: Байгалийн өв соёл',
  legends: 'Shorts: Домог, аман түүх',
  monasteries: 'Shorts: Сүм хийдүүд',
};
const COLLECTION_LABEL: Record<string, string> = {
  province: 'Аймаг',
  soum: 'Сум',
  place: 'Газар/музей',
  heritagePlace: 'Дурсгалт газар',
  destination: 'Зорих газар',
  historyArticle: 'Түүхийн нийтлэл',
  cultureArticle: 'Соёлын нийтлэл',
};

async function main() {
  const videos: Video[] = JSON.parse(fs.readFileSync(videosPath, 'utf8'));
  // Нэг бичлэг хэд хэдэн playlist-д байж болно: эхний эх сурвалжийг (хэвтээ бичлэгийг түрүүлж) авна
  const byId = new Map<string, Video & { sources: string[] }>();
  for (const v of [...videos].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'video' ? -1 : 1))) {
    const e = byId.get(v.id);
    if (e) e.sources.push(v.source);
    else byId.set(v.id, { ...v, sources: [v.source] });
  }
  const uniq = [...byId.values()];
  const pages = await loadPages();

  type Hit = { page: Page; score: number; conf: 'өндөр' | 'дунд' };
  const assigned = new Map<string, { video: (typeof uniq)[number]; hit: Hit }[]>();
  const ambiguous: { video: (typeof uniq)[number]; hits: Hit[] }[] = [];
  const unmatched: (typeof uniq)[number][] = [];

  // 1) Музей: сайтын дүрмээр (lib/museumVideos.ts)
  const museums = pages.filter((p) => p.museum);
  const museumMap = matchMuseumVideos(
    museums.map((m) => ({ slug: m.slug, title: m.title })),
    uniq.map((v) => ({ id: v.id, title: v.title, uploadDate: '' }))
  );
  const museumOf = new Map<string, Page>();
  for (const [slug, vs] of museumMap) for (const v of vs) museumOf.set(v.id, museums.find((m) => m.slug === slug)!);

  // 2) Бусад хуудас
  const keyed = pages.filter((p) => !p.museum).map((p) => ({ page: p, keys: pageKeys(p.title) }));
  for (const v of uniq) {
    const m = museumOf.get(v.id);
    if (m) {
      const hit: Hit = { page: m, score: museumKeys(m.title).length, conf: 'өндөр' };
      assigned.set(m.url, [...(assigned.get(m.url) || []), { video: v, hit }]);
      continue;
    }
    // Урвуу шалгалт: бичлэгийн гарчгийн гол үгс ч бүгд хуудасны нэрэнд байгаа эсэх («Балин» ↔ «Балданлхам бурхан»,
    // «Цагааннуур сум» ↔ «Тэрхийн Цагаан нуур» г.м. худал таарлыг хасна)
    const vKeys = pageKeys(v.title);
    const hs: Hit[] = keyed
      .filter((k) => k.keys.length >= 1 && hits(k.keys, v.title))
      .flatMap((k): Hit[] => {
        const both = hits(vKeys, k.page.title);
        if (k.keys.length >= 2) return [{ page: k.page, score: k.keys.length, conf: both ? 'өндөр' : 'дунд' }];
        // Нэг гол үгтэй нэр: зөвхөн хоёр тал бүрэн таарвал (≥4 үсэгтэй үг)
        return both && k.keys[0].text.length >= 4 ? [{ page: k.page, score: 1, conf: 'дунд' }] : [];
      });
    if (!hs.length) {
      unmatched.push(v);
      continue;
    }
    const best = Math.max(...hs.map((h) => h.score));
    const top = hs.filter((h) => h.score === best);
    if (top.length !== 1) {
      ambiguous.push({ video: v, hits: top });
      continue;
    }
    assigned.set(top[0].page.url, [...(assigned.get(top[0].page.url) || []), { video: v, hit: top[0] }]);
  }

  const yt = (v: Video) => (v.kind === 'short' ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`);
  const esc = (s: string) => s.replace(/\|/g, '\\|');
  const rows = [...assigned.entries()]
    .map(([url, list]) => ({ url, page: list[0].hit.page, list }))
    .sort((a, b) => (a.list[0].hit.conf === b.list[0].hit.conf ? a.page.title.localeCompare(b.page.title, 'mn') : a.list[0].hit.conf === 'өндөр' ? -1 : 1));

  const L: string[] = [];
  L.push('# «Үзэх» товчны бичлэг — тааруулалтын САНАЛ', '');
  L.push(`Үүсгэсэн: ${new Date().toISOString().slice(0, 10)}, \`scripts/rlw/suggest-watch-matches.ts\`. **Neon-д ОРУУЛААГҮЙ** — эзэмшигч шалгаад «оруул» гэвэл`);
  L.push('сонгосон мөрүүдийн `youtubeUrl` (боломжтой бол `youtubeDuration`)-ийг mn хэлэнд оруулна.', '');
  L.push('Эх сурвалж: production-ийн `/stories/photo-video/<сэдэв>` (8 Shorts playlist) болон `/videos` («Монголын үзэсгэлэн»)');
  L.push(`хуудсанд 2026-12-22-нд харагдаж байсан ${uniq.length} бичлэг (YouTube API-ийн түлхүүр локалд байхгүй тул). Хуудсууд: локал Postgres-ийн`);
  L.push(`нийтлэгдсэн ${pages.length} хуудас (7 collection, mn). Neon-тай бага зэрэг зөрж болно.`, '');
  L.push('Дүрэм: музейд сайтын «Энэ музейн бичлэг»-ийн дүрэм (`lib/museumVideos.ts`) яг хэвээр; бусад хуудсанд нэрийн ерөнхий бус');
  L.push('гол үгс бүгд бичлэгийн гарчигт таарах ёстой. **Өндөр** = ≥2 гол үг, гарчиг хоёр талаасаа таарсан (бичлэгийн гарчигт');
  L.push('илүү үг алга). **Дунд** = бичлэгийн гарчигт нэмэлт үг бий (өөр сэдэв байж болно), эсвэл нэг үгтэй нэр (ижил нэртэй өөр');
  L.push('газар байж болзошгүй) — заавал нүдээр шалгана.', '');
  L.push('⚠️ Shorts нь босоо (9:16) бичлэг: «Үзэх»-ийн 16:9 тоглуулагчид хоёр талдаа хар зурвастай гарна. Хэвтээ бичлэг илүү тохиромжтой.', '');
  L.push(`## 1. Санал болгож буй тааруулалт (${rows.length} хуудас)`, '');
  L.push('| # | Итгэл | Хуудас | Төрөл | Бичлэг (эхнийх нь youtubeUrl болно) | Эх сурвалж | Урт |');
  L.push('|---|---|---|---|---|---|---|');
  rows.forEach((r, i) => {
    const [first, ...rest] = r.list;
    const secs = isoSeconds(first.video.duration);
    L.push(
      `| ${i + 1} | ${first.hit.conf} | [${esc(r.page.title)}](https://www.travelhubmongolia.com${r.url}) | ${COLLECTION_LABEL[r.page.collection]} | [${esc(first.video.title)}](${yt(first.video)})${
        rest.length ? `<br>Бусад: ${rest.map((x) => `[${esc(x.video.title)}](${yt(x.video)})`).join(', ')}` : ''
      } | ${first.video.sources.map((s) => SOURCE_LABEL[s] || s).join(', ')} | ${secs ? `${secs} сек` : '—'} |`
    );
  });
  L.push('', `## 2. Эргэлзээтэй (хэд хэдэн хуудсанд ижил оноотой таарсан, ${ambiguous.length}) — санал болгохгүй`, '');
  if (!ambiguous.length) L.push('Байхгүй.');
  for (const a of ambiguous)
    L.push(`- [${esc(a.video.title)}](${yt(a.video)}) → ${a.hits.map((h) => `${esc(h.page.title)} (${COLLECTION_LABEL[h.page.collection]})`).join(' / ')}`);
  L.push('', `## 3. Таараагүй бичлэг (${unmatched.length})`, '');
  L.push('Гарчигт нь хуудасны нэр орсонгүй (сэдэвчилсэн бичлэг: ёс заншил, домог г.м.). Гараар холбох бол энд сонгоно.', '');
  for (const v of unmatched) L.push(`- [${esc(v.title)}](${yt(v)}) — ${v.sources.map((s) => SOURCE_LABEL[s] || s).join(', ')}`);
  L.push('');
  fs.writeFileSync(outPath, L.join('\n'));
  console.log(`санал ${rows.length}, эргэлзээтэй ${ambiguous.length}, таараагүй ${unmatched.length}, бичлэг ${uniq.length}, хуудас ${pages.length}`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
