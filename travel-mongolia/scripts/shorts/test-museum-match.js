// lib/museumVideos.ts-ийн тааруулалтыг жишээ (mock) гарчгаар шалгана. API, DB дуудахгүй.
//   node scripts/shorts/test-museum-match.js   (travel-mongolia хавтаснаас)
// Музейн нэрс: travelhubmongolia.com/things-to-do/museums-ийн «Музейнүүд» (31, 2026-12-08).
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

function load(file, deps = {}) {
  const src = fs.readFileSync(path.join(__dirname, '../../lib', file), 'utf8');
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', outputText)(mod, mod.exports, (id) => deps[id] || require(id));
  return mod.exports;
}
const searchText = load('searchText.ts');
const { matchMuseumVideos, museumKeys } = load('museumVideos.ts', { './searchText': searchText });

const MUSEUMS = [
  'Ан агнуурын музей', 'Архангай аймгийн музей', 'Байгалийн түүхийн музей',
  'Баянхонгор аймгийн түүх-угсаатны зүй, байгалийн түүхийн музей', 'Богд хааны ордон музей', 'Г.Жуковын музей',
  'Данзанравжаа судлалын музей', 'Дорнод аймгийн музей', 'Дундговь аймгийн музей', 'Жонон хар - морин хуурын музей',
  'Занабазарын нэрэмжит дүрслэх урлагийн музей', 'Монгол цэргийн музей', 'Монголын уран зургийн галерей',
  'Монголын үндэсний музей', 'Монголын үндэсний хувцасны музей', 'Олон улсын оюун ухааны музей', 'Театрын музей',
  'Төв аймгийн музей', 'Төрийн түүхийн музей', 'Улаанбаатар хотын музей', 'Уламжлалт анагаах ухааны музей',
  'Улс төрийн хилс хэрэгт хэлмэгдэгсдийн дурсгалын музей', 'Үлэг гүрвэлийн төв музей', 'Үнэт ховор номын музей',
  'Хархорум музей', 'Хөшөө Цайдам музей', 'Хэнтий аймгийн музей', 'Чингис хаан вакс барималын музей',
  'Чингис хааны өв музей', 'Чойжин ламын сүм музей', 'Ялалт музей',
].map((title, i) => ({ slug: `m${i}`, title }));
const slugOf = (title) => MUSEUMS.find((m) => m.title === title).slug;

// [бичлэгийн гарчиг, хүлээгдэх музей (null = аль ч музейд гарахгүй)]
const CASES = [
  ['Богд хааны ордон музей', 'Богд хааны ордон музей'],
  ['Богд хааны ордны музейн үзмэрүүд', 'Богд хааны ордон музей'],
  ['Чойжин ламын сүм музей #shorts', 'Чойжин ламын сүм музей'],
  ['Монголын үндэсний хувцасны музей', 'Монголын үндэсний хувцасны музей'],
  ['Үндэсний музейн шинэ байр', 'Монголын үндэсний музей'],
  ['Чингис хаан вакс барималын музей', 'Чингис хаан вакс барималын музей'],
  ['Чингис хааны өв музей', 'Чингис хааны өв музей'],
  ['Чингис хааны хөшөө', null],
  ['Хархорум музей', 'Хархорум музей'],
  ['Хархорум хотын туурь', null],
  ['Улаанбаатарын Ялалт музей', 'Ялалт музей'],
  ['Улаанбаатар хотын музей', 'Улаанбаатар хотын музей'],
  ['Архангай аймгийн музей', 'Архангай аймгийн музей'],
  ['Архангайн Тайхар чулуу', null],
  ['Үлэг гүрвэлийн төв музей', 'Үлэг гүрвэлийн төв музей'],
  ['Үлэг гүрвэлийн олдвор', null],
  ['Г.Жуковын музей', 'Г.Жуковын музей'],
  ['Жонон хар - морин хуурын музей', 'Жонон хар - морин хуурын музей'],
  ['Морин хуур', null],
  ['Занабазарын дүрслэх урлагийн музей', 'Занабазарын нэрэмжит дүрслэх урлагийн музей'],
  ['Занабазар', null],
  ['Музей', null],
  ['Төв аймгийн музей', 'Төв аймгийн музей'],
];

const videos = CASES.map(([title], i) => ({ id: `v${i}`, title }));
const matched = matchMuseumVideos(MUSEUMS, videos);
const assigned = new Map();
for (const [slug, list] of matched) for (const v of list) assigned.set(v.id, slug);

CASES.forEach(([title, want], i) => {
  const got = assigned.get(`v${i}`) || null;
  assert.strictEqual(got, want && slugOf(want), `«${title}» → ${got} (хүлээгдсэн: ${want})`);
});
assert.deepStrictEqual(museumKeys('Г.Жуковын музей').map((k) => k.text), ['жуков']);
console.log(`OK: ${CASES.length} гарчиг, ${assigned.size} нь музейд таарав`);
