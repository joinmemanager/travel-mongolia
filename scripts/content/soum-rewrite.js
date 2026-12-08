// Сумын mn бичвэрийг ҮСХ-ны 2025 оны тоогоор шинэчилж, асуулт-хариулт хэлбэрт оруулна (Payload-аас экспортолсон батч дээр).
//   node scripts/content/soum-rewrite.js scan <src.md>                 — хуучин тоотой мөрүүдийг хэвлэнэ
//   node scripts/content/soum-rewrite.js build <src.md> <config.json> <out.md> [--append]
// config.json: { "<entryId>": { "aimag": "Дорнод", "nso": "Матад", "url": "...", "rep": [["хуучин", "шинэ"], ...],
//                "faq": [["асуулт", "хариулт"], ...] (заавал биш), "noLivestock": true (бичвэрт 2025-ын мал байгаа бол) } }
// Хийдэг зүйл: «### N. Гарчиг» → «## <асуулт>?» (түлхүүр үгээр), «#### » → «### », ҮСХ 2025-ын хүн ам/өрх/баг/малын хэсэг,
// FAQ (байхгүй бол), «Эх сурвалж». Тоо: data/nso/aimag-soum-2025.json (мал), data/nso/soum-2025.json (хүн ам, өрх, баг).
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..');
const { parseBatch, serializeEntry } = require(path.join(REPO, 'scripts/translation/lib/batch.js'));
const J = require(path.join(REPO, 'data/nso/aimag-soum-2025.json'));
const K = require(path.join(REPO, 'data/nso/soum-2025.json'));

const STAT_RE = /хүн амтай|хүн ам\b|өрх|толгой|малтай|багтай|баг\)|хорootой|хороотой|Малын тоо|оршин суу|иргэнтэй/i;

const fmt = (v) => Math.round(v).toLocaleString('en-US');
function facts(aimag, soum) {
  const a = J.aimags[aimag];
  if (!a || !a.soums[soum]) throw new Error(`ҮСХ-д алга: ${aimag}/${soum}`);
  const L = a.soums[soum].livestock;
  const k = Object.values(K.soums).find((z) => z.aimag === aimag && z.name === soum);
  const t = (x) => (L[x] == null ? '—' : fmt(L[x] * 1000));
  return { pop: fmt(k.population), hh: fmt(k.households), bags: k.bags, total: t('Бүгд'), adu: t('Адуу'), ukh: t('Үхэр'), tem: t('Тэмээ'), khon: t('Хонь'), yam: t('Ямаа') };
}

// Гарчгийн түлхүүр үг → асуулт (эхний таарсныг авна)
const Q = [
  [/алдартн|алдар гавьяат/i, (n, g) => `${g} нутгаас ямар алдартай хүмүүс төрсөн бэ?`],
  [/гайхамшиг|Түүх,? соёл|Түүх соёл|Түүхэн бахархал|дурсгалт газ|археолог/i, (n) => `${n} ямар түүх, соёлын дурсгалтай вэ?`],
  [/Түүх|үүсэл|Засаг захиргаа/i, (n) => `${n} хэрхэн үүсч, хөгжсөн бэ?`],
  [/Хилийн боомт|тээвэр/i, (n) => `${n} ямар боомт, тээврийн замтай вэ?`],
  [/Цаг уур/i, (n, g) => `${g} уур амьсгал ямар вэ?`],
  [/Ус зүй/i, (n) => `${n} ямар гол, нуур, рашаантай вэ?`],
  [/Геологи|Гадаргын|Газарзүй/i, (n) => `${n} хаана байрладаг, газар зүй нь ямар вэ?`],
  [/Биологи|Ургамал|амьтан|Байгалийн/i, (n) => `${n} ямар байгаль, ургамал, амьтантай вэ?`],
  [/Нийгэм|Эдийн засаг|Хөдөө аж ахуй/i, (n, g) => `${g} нийгэм, эдийн засаг ямар вэ?`],
];

// Гарчгийн эхний үсгийг л жижигрүүлнэ (хүний нэр, товчлолыг хэвээр). Эхний үг бичвэрт жижиг үсгээр огт гардаггүй бол
// Эхний үг бичвэрт өгүүлбэрийн дунд том үсгээр гардаг бол оноосон нэр (жишээ нь «Толбо нуур») гэж үзээд хэвээр үлдээнэ.
let BODY = '';
const lc = (t) => {
  const w = t.split(/[s,]/)[0];
  // өгүүлбэрийн дунд (жижиг үсэг/таслалын дараа) том үсгээр гардаг бол оноосон нэр
  if (new RegExp('[а-яөүё,] ' + w + '([^А-Яа-яӨөҮүЁё]|$)').test(BODY)) return t;
  // «Газар зүй ба Байршил» → «газар зүй ба байршил» (дотоод том үсэг)
  return (t.charAt(0).toLowerCase() + t.slice(1))
    .replace(/ ба ([А-ЯӨҮЁ])/g, (m, c) => ' ба ' + c.toLowerCase())
    // «засаг захиргаа, Дэд бүтэц» → «…, дэд бүтэц» (бичвэрт жижиг үсгээр гардаг үг бол)
    .replace(/, ([А-ЯӨҮЁ])([а-яөүё]+)/g, (m, c, r) => (BODY.includes(c.toLowerCase() + r) ? ', ' + c.toLowerCase() + r : m));
};

// «Матад сум» → «Матад сумын», «Сонгинохайрхан дүүрэг» → «Сонгинохайрхан дүүргийн»
const genitive = (label) => label.replace(/ сум$/, ' сумын').replace(/ дүүрэг$/, ' дүүргийн').replace(/ хот$/, ' хотын').replace(/ тосгон$/, ' тосгоны');

function questionize(body, label) {
  const used = new Set();
  const g = genitive(label);
  BODY = body;
  return body
    .replace(/^#### /gm, '§§§ ')
    .replace(/^#{2,3} \d+\.\s*(.+)$/gm, (_, t) => {
      const hit = Q.find(([re]) => re.test(t));
      let q = hit ? hit[1](label, g) : `${g} ${lc(t.replace(/[.?]$/, ''))} ямар вэ?`;
      if (used.has(q)) q = `${g} ${lc(t.replace(/[.?]$/, ''))} ямар вэ?`;
      used.add(q);
      return `## ${q}`;
    })
    .replace(/^§§§ /gm, '### ');
}

const SRC = `## Эх сурвалж

- ҮСХ, хүн амын тоо, баг (сум, багаар), 2025: [«МОНГОЛ УЛСАД ОРШИН СУУГАА ХҮН АМЫН ТОО, байршил, баг, хороо, жилээр» хүснэгт, data.1212.mn](<https://data.1212.mn/pxweb/mn/NSO/NSO__Population,%20household__1_Population,%20household/DT_NSO_0300_004V5.px/>)
- ҮСХ, өрхийн тоо, 2025: [«ӨРХИЙН ТОО, байршил, баг, хороо, жилээр» хүснэгт, data.1212.mn](<https://data.1212.mn/pxweb/mn/NSO/NSO__Population,%20household__1_Population,%20household/DT_NSO_0300_006V5.px/>)
- ҮСХ, малын тоо (сумаар), 2025: [«МАЛЫН ТОО, малын төрөл, баг, хороо, жилээр» хүснэгт, data.1212.mn](<https://data.1212.mn/pxweb/mn/NSO/NSO__Industry,%20service__Livestock/DT_NSO_1001_021V1.px/>)`;

const [mode, srcArg, cfgArg, outArg] = process.argv.slice(2);
const { entries } = parseBatch(fs.readFileSync(path.resolve(srcArg), 'utf8'));

if (mode === 'scan') {
  for (const e of entries) {
    const title = e.fields.find((f) => f.id === 'title')?.value;
    console.log(`\n=== ${e.id} ${title}`);
    const body = e.fields.find((f) => f.id === 'body')?.value || '';
    for (const line of body.split('\n')) if (STAT_RE.test(line) && /\d/.test(line)) console.log('  ' + line.slice(0, 400));
    const seo = e.fields.find((f) => f.id === 'seoDescription')?.value || '';
    if (/\d/.test(seo)) console.log('  [seo] ' + seo);
    const d = body.match(/(аймгийн төв\S*|[А-ЯӨҮ][а-яөү]+ хот\S*)[^.\n]{0,40}?(\d[\d,.–-]*)\s*км/);
    if (d) console.log('  [зай] ' + d[0]);
  }
  process.exit(0);
}

if (mode === 'build') {
  const cfg = JSON.parse(fs.readFileSync(path.resolve(cfgArg), 'utf8'));
  const out = [];
  const problems = [];
  for (const e of entries) {
    const c = cfg[e.id];
    if (!c) { problems.push(`${e.id}: config алга`); continue; }
    const title = e.fields.find((f) => f.id === 'title').value.trim();
    // «Матад сум», «Сонгинохайрхан дүүрэг»; c.label — гарчгийг засах үед (жишээ нь «Хатгал сум» → «Хатгал тосгон»)
    const label = c.label || title;
    // c.noNso: ҮСХ-д тусдаа мөргүй (тосгон) — ҮСХ-ны хэсэг, ҮСХ-ны FAQ, эх сурвалжийн жагсаалтгүй; FAQ нь зөвхөн c.faq
    const f = c.noNso ? {} : facts(c.aimag, c.nso);
    let body = e.fields.find((x) => x.id === 'body').value;
    for (const [from, to] of c.rep || []) {
      if (!body.includes(from)) problems.push(`${e.id}: ОЛДСОНГҮЙ «${from.slice(0, 60)}»`);
      body = body.split(from).join(to.replace(/\{(\w+)\}/g, (_, k) => f[k]));
    }
    body = questionize(body, label);
    // c.light: бичвэрт ҮСХ 2025-ын тоо аль хэдийн зөв байгаа (өмнө дахин бичсэн) — давхар хэсэг/FAQ нэмэхгүй, зөвхөн эх сурвалж
    if (c.light) {
      if (!/^## Эх сурвалж/m.test(body)) body = `${body.trimEnd()}\n\n${SRC}`;
      const fields = [{ id: 'body', kind: 'richText', value: body.trimEnd() }];
      for (const [fid, val] of Object.entries(c.fields || {})) fields.push({ id: fid, kind: fid === 'seoDescription' ? 'textarea' : 'text', value: val.replace(/\{(\w+)\}/g, (_, k) => f[k]) });
      out.push(serializeEntry({ id: e.id, type: 'soum', url: c.url || '', fields }));
      continue;
    }
    if (c.noNso) {
      const faqMd = (c.faq || []).map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n');
      if (faqMd) body = `${body.trimEnd()}\n\n## Түгээмэл асуулт\n\n${faqMd}`;
      const fields = [{ id: 'body', kind: 'richText', value: body.trimEnd() }];
      for (const [fid, val] of Object.entries(c.fields || {})) fields.push({ id: fid, kind: fid === 'seoDescription' ? 'textarea' : 'text', value: val });
      out.push(serializeEntry({ id: e.id, type: 'soum', url: c.url || '', fields }));
      continue;
    }
    const unit = /дүүрэг/.test(title) ? 'хороо' : 'баг';
    const where = /дүүрэг/.test(title) ? 'дүүрэгт' : / хот$/.test(title) ? 'хотод' : 'сумд';
    let sec = `## ${label} хэдэн хүн амтай${c.noLivestock ? ' вэ?' : ', хэдэн малтай вэ?'}\n\n2025 оны байдлаар ${label.replace(/ (сум|дүүрэг|хот)$/, '')} ${where} ${f.hh} өрхийн ${f.pop} хүн амьдардаг бөгөөд ${f.bags} ${unit}тай (ҮСХ).`;
    if (!c.noLivestock) sec += ` 2025 оны мал тооллогоор ${f.total} толгой малтай: адуу ${f.adu}, үхэр ${f.ukh}, тэмээ ${f.tem}, хонь ${f.khon}, ямаа ${f.yam} (ҮСХ).`;
    // Хуудсанд ижил утгатай асуулт (жишээ нь «…сумд хэдэн хүн амьдардаг вэ?») аль хэдийн байвал давхар нэмэхгүй
    const faqItems = [
      ...(c.faq || []),
      ...(/^### .*хэдэн хүн (амтай|амьдардаг)/m.test(body) ? [] : [[`${label} хэдэн хүн амтай вэ?`, `2025 оны байдлаар ${f.pop} хүн, ${f.hh} өрх (ҮСХ).`]]),
      ...(new RegExp(`^### .*хэдэн ${unit}тай`, 'm').test(body) ? [] : [[`${label} хэдэн ${unit}тай вэ?`, `${f.bags} ${unit} (ҮСХ, 2025).`]]),
    ];
    const hasFaq = /^## Түгээмэл асуулт/m.test(body);
    const faqMd = faqItems.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n');
    if (hasFaq) {
      body = body.replace(/^## Түгээмэл асуулт[ \t]*$/m, `${sec}\n\n## Түгээмэл асуулт\n\n${faqMd}`);
    } else {
      body = `${body.trimEnd()}\n\n${sec}\n\n## Түгээмэл асуулт\n\n${faqMd}`;
    }
    body = `${body.trimEnd()}\n\n${SRC}`;
    const fields = [{ id: 'body', kind: 'richText', value: body }];
    for (const [fid, val] of Object.entries(c.fields || {})) fields.push({ id: fid, kind: fid === 'seoDescription' ? 'textarea' : 'text', value: val.replace(/\{(\w+)\}/g, (_, k) => f[k]) });
    out.push(serializeEntry({ id: e.id, type: 'soum', url: c.url || '', fields }));
  }
  if (problems.length) { console.log('АСУУДАЛ:\n' + problems.join('\n')); process.exit(1); }
  const outPath = path.resolve(outArg);
  const prev = process.argv.includes('--append') && fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8').trimEnd() + '\n\n' : '';
  fs.writeFileSync(outPath, prev + out.join('\n\n') + '\n');
  console.log(`${out.length} хуудас → ${path.relative(REPO, outPath)}`);
}
