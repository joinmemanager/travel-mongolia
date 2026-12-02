# Google Translate аудит: сайтын UI бичвэр (2026-11-27)

Branch `feat/i18n-site-wide`. Зорилго: хэл солиход (Google Translate, `googtrans` cookie) цэс, footer, хэсгийн гарчиг,
товч, chip, богино бичлэгийн UI зэрэг тогтмол бичвэр монголоор (кириллээр) үлдэхгүй байх.

## Арга

`travel-mongolia/scripts/i18n-audit.js`: headless Edge жинхэнэ Google Translate-тэй ажиллана. Хэлүүд нь en, zh-CN, ru,
ko, ja, өргөн нь 1440 ба 375px. Хуудас бүрт:

1. Доош нь бүтэн гүйлгэнэ (Google зөвхөн харагдаж буй хэсгийг орчуулдаг).
2. Цэсний самбар бүрийг нээнэ: desktop-д самбар, mobile-д цэс ба доторх хэсгүүд.
3. Хайлтын цонхыг нээнэ.
4. Богино бичлэгийн chip бүрийг (`role=tab`) дарж, эхний бичлэгийн modal-ыг нээнэ.

Үе шат бүрийн дараа **харагдаж буй, `translate="no"`/`notranslate`-гүй** кирилл текстийг цуглуулна. RU-д кирилл хэвийн
тул Google-ийн `<font>` доторх текстийг алгасаж, ө/ү агуулсан эсвэл серверийн монгол HTML-д яг байгаа текстийг л
тоолно.

Шалгасан хуудсууд: `/`, `/about-us`, `/videos`, `/stories`, `/stories/photo-video`, `/province/arkhangai`, сум
(`/province/arkhangai/tsenkher`), дурсгалт газар (`/destination/heritage/place/amarbayasgalant-khiid`),
`/about/history`, `/plan/accommodation`, `/nature/unesco`, `/impact`, `/local`.

Локалд `next build` + `next start` ажиллуулсан: «өмнө» нь `main` (8e045f8), «дараа» нь энэ branch. YouTube playlist
локалд байхгүй тул `/api/shorts/*`-ийг production-оос (`--shorts-from`) авсан.

**Анхааруулга (аргачлал).** 5 хэлийг зэрэг шалгахад Google орчуулгын хүсэлтийг хязгаарлаж (`net::ERR_FAILED`), бүтэн
хуудас орчуулагдахгүй үлддэг. Тэр ажиллагааны үр дүн буруу байсан тул хаясан. Одоо анхдагчаар дараалан шалгадаг,
Google алдсан хуудсыг нэг удаа дахин шалгадаг. Дахин шалгасны дараа ч Google бүтэлгүйтсэн нүдийг доорх хүснэгтэд † гэж
тэмдэглэв. «Дараа»-гийн ийм 10 мөрийг тус бүрд нь дахин шалгахад бүгд 0 болсон. «Өмнө»-гийн † нүдийг дахин шалгаагүй:
`main`-ийн build-ийг дахин босгох шаардлагатай байсан.

```sh
# travel-mongolia/ дотроос (Git Bash-д MSYS_NO_PATHCONV=1)
node scripts/i18n-audit.js --base http://localhost:3123 --concurrency 2 \
  --shorts-from https://www.travelhubmongolia.com --out after.json          # ~1.5 цаг
node scripts/i18n-audit.js --report before.json after.json                   # хүснэгт
```

## Үр дүн: орчуулагдаагүй UI кирилл (хоёр өргөнийг нэгтгэсэн, давхардсан текстийг нэг удаа тоолсон)

| Хуудас | zh-CN өмнө → дараа | en өмнө → дараа | ru өмнө → дараа | ko өмнө → дараа | ja өмнө → дараа |
|---|---|---|---|---|---|
| `/` | 3 → 0 | 72 → 0 | 1 → 0 | 1 → 0 | 1 → 0 |
| `/about-us` | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| `/videos` | 0 → 0 | 0 → 0 | 32† → 0 | 0 → 0 | 0 → 0 |
| `/stories` | 0 → 0 | 0 → 0 | 6 → 0 | 0 → 0 | 0 → 0 |
| `/stories/photo-video` | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| `/province/arkhangai` | 0 → 1 | 1 → 0 | 0 → 0 | 0 → 0 | 1 → 1 |
| `/province/arkhangai/tsenkher` | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| `/destination/heritage/place/amarbayasgalant-khiid` | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| `/about/history` | 137† → 0 | 0 → 0 | 8 → 0 | 0 → 0 | 0 → 0 |
| `/plan/accommodation` | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| `/nature/unesco` | 37† → 0 | 0 → 0 | 0 → 0 | 37† → 0 | 0 → 0 |
| `/impact` | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| `/local` | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| **Нийт** | **94 → 2** (5 хэл × 13 хуудас, 1440px+375px; † нүдийг оруулаагүй) |

† — Google Translate тухайн ажиллагаанд хуудсыг орчуулаагүй эсвэл орчуулгын хүсэлт нь алдаатай байсан (хуудасны бараг бүх текст кирилл хэвээр). Кодын асуудал биш; давтан шалгахад ихэвчлэн 0 болдог.

Өмнө: дахин шалгасан 23, дахин шалгасны дараа ч Google-ийн хүсэлт алдаатай 6 — zh-CN /about/history 1440px (net::ERR_FAILED, net::ERR_FAILED, net::ERR_FAILED); zh-CN /nature/unesco 1440px (орчуулга эхлээгүй; ); en /province/arkhangai 375px (net::ERR_FAILED); ru /videos 1440px (орчуулга эхлээгүй; ); ko /nature/unesco 1440px (орчуулга эхлээгүй; ); ja /province/arkhangai 375px (net::ERR_FAILED)

Дараа: дахин шалгасан 30, дахин шалгасны дараа ч Google-ийн хүсэлт алдаатай 3 — zh-CN /province/arkhangai 1440px (net::ERR_FAILED); zh-CN /plan/accommodation 1440px (net::ERR_FAILED); ja /province/arkhangai 1440px (net::ERR_FAILED)

### Тайлбар

- **«Өмнө»-гийн жинхэнэ, давтагддаг үлдэгдэл** (нүүр хуудас, бүх хэлэнд):
  - Газрын зургийн SVG шошго «Баян-Өлгий аймаг». Google SVG `<text>`-ийг орчуулдаггүй.
  - Preview-ийн цэсний «Хэсэгчлэн» тэмдэг.
  - Богино бичлэгийн modal-ийн гарчиг «Чойрын хийд».
- **en `/` 72:** тэр ажиллагаанд нүүрний гол агуулга (hero, аймгийн жагсаалт) орчуулагдаагүй байсан, Google-ийн хүсэлтэд
  алдаа бүртгэгдээгүй. «Дараа» 0. Нэг удаагийн тохиолдол байж магадгүй тул засварын нөлөө гэж тооцохгүй.
- **ru `/stories` 6, `/about/history` 8:** sidebar-ын мөрүүд (жишээ нь «Культура и наследие»). Аль хэдийн орос текст тул
  аудитын хуурамч эерэг үр дүн. Засварын дараа мөрүүд `lang="en"`-тэй гардаг болж Google `<font>`-оор ороодог тул 0.
- **Урт Contentful агуулга** (аймаг, сум, дурсгалт газар, түүх, байрлах газар) Google ажилласан үед бүх хэлэнд бүрэн
  орчуулагдсан, «дараа» 0. Тиймээс React-ийн дахин render эсвэл `lang` атрибутаас үүдсэн асуудал илрээгүй, агуулга болон
  Contentful-д өөрчлөлт хийгээгүй. «Өмнө»-гийн /about/history, /nature/unesco-ийн тоо нь Google-ийн бүтэлгүйтэл (†).

## Шалтгаан ба засвар

| Шалтгаан | Засвар |
|---|---|
| UI бичвэр монгол кириллээр гардаг. Google заримдаа монгол кириллийг оросоор андуурч алгасдаг, эсвэл React шинэчилсэн текстийг дахин орчуулдаггүй | Бүх тогтмол UI бичвэр нэг толинд: `lib/i18n/ui.ts` (mn/en). MN бол монгол. EN бол манай англи текст, `translate="no"`. Бусад хэлэнд англи текст `lang="en"`-тэй гарч, Google англиас орчуулна |
| Хэл солиход React Google-ийн `<font>`-оор сольсон node-ийг patch хийнэ | `<Ui>` (`components/i18n/Ui.tsx`) `key={mode}`-оор элементээ шинээр үүсгэнэ |
| SSR монгол, client өөр хэл: hydration mismatch эсвэл анивчилт | `useSiteLang` нь `useSyncExternalStore` ашиглана (SSR `'mn'`, дараа нь cookie-ийн хэл). Visibility gate (`UI_GATE_HTML`, Navbar render хийдэг) нь JS ачаалагдах хүртэл `[data-ui-i18n]`-г `visibility:hidden` болгоно (зай хадгалагдана). /about-us-ийн тусдаа gate-ийг үүгээр сольсон |
| Газрын зургийн SVG шошго | MN-ээс бусад хэлэнд аймгийн латин нэр (`name.en`), `notranslate` |
| Хайлтын цонх (динамикаар mount болдог) | Гарчиг, placeholder, chip, зөвлөмж, «илэрцгүй» мөр толиор |
| Цэсний тэмдэг (Тун удахгүй / Ноорог / Хэсэгчлэн) | Толиор (`badge.*`) |
| Section sidebar-ын «Сэдвийн жагсаалт», «Тойм», «Бүгд», ангиллын нэр | Толиор, нэмээд `lib/navigation.ts`-ийн `en` (`SectionRow.en`) |
| Нүүр, /videos-ийн гарчиг ба товч | `home.shorts`, `home.shortsAll`, `videos.*` |
| Англи fallback бичлэгийн гарчиг `translate="no"` байсан | `lang="en"` (Google орчуулна). Зөвхөн EN-д `translate="no"` |

**Hydration ба анивчилт** (`next start`, headless Edge). `/`-ийг mn, en, ru, zh-CN хэлээр 375 ба 1440px өргөнд,
`/about-us` ба `/stories/photo-video`-г ru, en хэлээр шалгав. Хуудас ачаалагдсанаас хойш 4 секундын турш 30 мс тутамд
харагдаж буй `[data-ui-i18n]` дотор монгол текст байгаа эсэхийг бүртгэв. Дүн:

- Console-ийн алдаа, hydration warning: 0.
- Монгол текст харагдсан тохиолдол: 0.
- Gate бүх тохиолдолд арилсан.
- RU 1440px-д цэс 2 мөрөөр багтаж, хэл сонгогч харагдаж байна.

## Үлдсэн ба санаатай үлдээсэн зүйлс

| Юу | Хаана | Шалтгаан |
|---|---|---|
| Сумын нэр («Өлзийт сум», «Цэцэрлэг сум») | аймгийн хуудасны «Сумд» жагсаалт (`details>summary`), zh-CN/ja | Contentful-ийн газрын нэр (UI биш). Google ихэвчлэн транслитерац хийдэг. Хааяа өөрчлөлтгүй үлдээдэг |
| Хүний нэр (Латин), бичлэгийн англи гарчиг (EN-д) | /about-us, богино бичлэг | Санаатайгаар `translate="no"` |
| Аймгийн латин нэр газрын зураг дээр | нүүр (`RegionMap`) | SVG-г Google орчуулдаггүй тул латин нэрийг `notranslate`-тэй харуулдаг |
| Хайлтын илэрцийн карт (гарчиг, тайлбар) | хайлтын цонх | `lib/searchIndex.ts` нь монгол агуулга, Google орчуулна. Индекс зөвхөн монгол тул хайлтын түлхүүр монголоор хэвээр |
| Хэсгийн hero (kicker, гарчиг, тайлбар), breadcrumb | `lib/sections.ts`, `Breadcrumbs` | Google орчуулдаг (аудит 0). Урт агуулга тул толинд оруулаагүй |
| `components/LanguageContext.tsx` | хуучин `localStorage` (`app_locale`) | googtrans-тай холбоогүй. Хөндөөгүй, дараа нь цэвэрлэх боломжтой |

## Нэмсэн англи бичвэр: эзэмшигч шалгана уу

`lib/navigation.ts`-ийн цэсний нэрс, `lib/navStrings.ts`-ийн Navbar бичвэр, богино бичлэгийн 6 хэлний UI нь өмнө нь
байсан. Дараах бичвэрийг энэ ажлаар **шинээр** бичсэн:

| Түлхүүр | mn | en |
|---|---|---|
| `footer.intro` | Монгол орны онгон дагшин байгаль, нүүдэлчдийн … албан ёсны мэдээллээр хүргэж байна. | Official information on Mongolia's pristine nature, the rich heritage of its centuries-old nomadic culture and travel across the boundless steppe. |
| `footer.follow` | Биднийг дагаарай | Follow us |
| `footer.contact` | Холбоо барих | Contact |
| `footer.address` | Улаанбаатар хот, Сүхбаатар дүүрэг, Чонон бөрт төв | Chonon Bort Center, Sukhbaatar District, Ulaanbaatar |
| `footer.rights` | Бүх эрх хуулиар хамгаалагдсан. | All rights reserved. |
| `search.title` | Сайт дотроос хайх | Search the site |
| `search.placeholder` | Юу хайж байна? (Жишээ: Хөвсгөл, Виз, …) | What are you looking for? (e.g. Khuvsgul, visa, planner, camps, car...) |
| `search.clear` / `search.close` | Цэвэрлэх / Хаах | Clear / Close |
| `search.popular` | Түгээмэл хайлтууд: | Popular searches: |
| `search.noResults` | «{q}» гэсэн түлхүүр үгээр илэрц олдсонгүй… | No results for “{q}”. Try another word. |
| `search.hintType` / `search.hintClick` | Хайх үгээ бичихэд шууд шүүгдэнэ / Дарж хуудас руу үсрэнэ | Results filter as you type / Click to open the page |
| `search.q.*` | Хөвсгөл, Виз, Говь, Машин түрээс, Төлөвлөгч, Жуулчны бааз, Тэрэлж | Khuvsgul, Visa, Gobi, Car rental, Trip planner, Tourist camps, Terelj |
| `badge.planned` / `badge.draft` / `badge.soft` | Тун удахгүй / Ноорог / Хэсэгчлэн | Coming soon / Draft / **Partial** |
| `section.topics` / `section.all` / `section.categories` | Сэдвийн жагсаалт / Бүгд / Ангилал | Topics / All / Categories |
| sidebar-ын эхний мөр (`overviewLabelEn`) | Тойм / Уламжлалт баяр наадам / Бүгд | Overview / **Traditional Festivals** / All |
| `home.shorts` | Монголыг богино бичлэгээр | Mongolia in Short Videos |
| `home.shortsAll` | Бүх бичлэг | All videos |
| `videos.title` | Монголын үзэсгэлэн | The Beauty of Mongolia |
| `videos.viewAll` / `videos.play` | Бүх бичлэгийг үзэх / Тоглуулах | Watch all videos / Play |
| /about-us «Гүйцэтгэх баг»-ийн тайлбар (`data/team.ts`, өмнөх ажил) | Төслийг санаачилж, удирдаж, өдөр тутмын ажлыг зохион байгуулдаг баг. | The team that started the project, leads it and organises its day-to-day work. |
| /about-us «Уран бүтээлчдийн баг»-ийн тайлбар | Зураг авалт, найруулга, эвлүүлгээрээ Монголыг харуулдаг уран бүтээлчид. | Filmmakers who show Mongolia through cinematography, directing and editing. |
| `stats.*` (footer-ийн статистик, 2026-12-01; 6 хэлээр) | Аймаг / Сум / Хуудас / Зураг / Хэл; Нийт зочин / Өчигдөр / Өнгөрсөн 7 хоногт / Өнгөрсөн сард | Provinces / Soums / Pages / Photos / Languages; Total visitors / Yesterday / Past 7 days / Past month |
| `soum.unit` / `soum.plural` / `soum.count` / `soum.orDistrict` (2026-12-01) | сум / сумд / Сумын тоо / Сум, дүүрэг | soum / soums / Soums / Soum / district |
| `about.soumsVerified` / `about.soumsVerifiedAll` (/about-us tooltip) | сумын баталгаатай мэдээлэл / Сумдын баталгаатай мэдээлэл | soums with verified information / Verified information on soums |

Шалтгаан (2026-12-01): Google Translate монгол «сум»-ыг «arrow / стрелка / 箭» гэж орчуулж байсан. «сум»-тай UI бичвэр
бүр толиор (бусад хэлэнд англи `soum` эх, `lang="en"`) гарна. Payload-ын сумын нэр («Цэнхэр сум» → «Blue arrow»)
харуулах үед `components/i18n/SoumName.tsx`-ээр хуваагдана (нэр + толины `soum.unit`; hero-гийн alt `translate="no"`).
Шалгалт: `node scripts/i18n-audit.js --langs ru,zh-CN,en --pages /,/province/arkhangai,/province/khentii/dadal,/province/arkhangai/tsenkher --banned 'arrow|стрелк|箭'`
(Git Bash-д `MSYS_NO_PATHCONV=1`, эс бөгөөс `/` нь `C:/Program Files/Git/` болдог) — 2026-12-01-нд бүгд 0. Хатуу кодолсон агуулгын бичвэр (`lib/*Data.ts`,
`AccommodationGuide`-ийн байршил г.м.) энэ ажилд ороогүй.

## Payload (`feat/payload`)

`lib/i18n/ui.ts` нь `feat/payload`-ийн ижил нэртэй файлын 10 түлхүүр болон API-г (`ui(locale)(key, vars)`) агуулдаг.
12/1-ний merge-ийн заавар: `docs/plan/payload-report.md` §16 (`feat/payload` branch дээр).

## Дэлгэрэнгүй
### Засварын дараа үлдсэн текст


**zh-CN `/province/arkhangai`** (1)

- [main] Өлзийт сум — `details#ulziit>summary>span` lang=zh-CN (1440px)

**ja `/province/arkhangai`** (1)

- [main] Цэцэрлэг сум — `details#tsetserleg>summary>span` lang=ja (1440px)

### Засварын өмнө (хуудас бүрээс эхний 25)


**zh-CN `/`** (3)

- [main] Баян-Өлгий аймаг — `svg>g>g>text` lang=zh-CN (1440/375px)
- [header] Хэсэгчлэн — `ul>li>a>span` lang=zh-CN (1440px)
- [dialog] Чойрын хийд — `div>div>p>span` lang=zh-CN (1440px)

**zh-CN `/about/history`** (137)

- [main] Түүх, соёл — `main>section>div>span` lang=zh-CN (1440px)
- [main] Монголын тухай — `main>section>div>p` lang=zh-CN (1440px)
- [main] Мөнх хөх тэнгэрийн орон, нүүдэлчдийн өлгий нутгийн газарзүй, түүх, өнөөгийн амьдралын тухай товч танилцуулга. — `main>section>div>p` lang=zh-CN (1440px)
- [main] Сэдвийн жагсаалт — `main>div>aside>span` lang=zh-CN (1440px)
- [main] Тойм — `nav>ul>li>a` lang=zh-CN (1440px)
- [main] Монголын түүх — `nav>ul>li>a` lang=zh-CN (1440px)
- [main] Эртний Монгол нутаг — `li>ul>li>a` lang=zh-CN (1440px)
- [main] Хүннү ба эртний төрт улсууд — `li>ul>li>a` lang=zh-CN (1440px)
- [main] Их Монгол Улс — `li>ul>li>a` lang=zh-CN (1440px)
- [main] Монголын эзэнт гүрэн — `li>ul>li>a` lang=zh-CN (1440px)
- [main] XVII–XIX зууны Монгол — `li>ul>li>a` lang=zh-CN (1440px)
- [main] XX зууны Монгол — `li>ul>li>a` lang=zh-CN (1440px)
- [main] Орчин үеийн Монгол Улс — `li>ul>li>a` lang=zh-CN (1440px)
- [main] Сэдэвчилсэн түүх — `li>ul>li>a` lang=zh-CN (1440px)
- [main] Түүхэн хүмүүс — `nav>ul>li>a` lang=zh-CN (1440px)
- [main] Өнөөгийн Монгол — `nav>ul>li>a` lang=zh-CN (1440px)
- [main] Нүүр — `nav>ol>li>a` lang=zh-CN (1440px)
- [main] НТӨ 800,000 – 3-р зуун — `section#ancient-land>div>span` lang=zh-CN (1440px)
- [main] Палеолит & Хүрэл зэвсэг — `section#ancient-land>div>div>span` lang=zh-CN (1440px)
- [main] Чулуун зэвсгийн үеэс хүрэл, төмөр зэвсгийн үеийг дамжин Төв Азийн өндөрлөгт анхны соёл иргэншлүүд бүрэлджээ. Буган хөшөө, хадны сүг зургууд  — `section#ancient-land>div>div>p` lang=zh-CN (1440px)
- [main] ТҮҮХЭН ОНЦЛОХ ҮЙЛ ЯВДЛУУД: — `div>div>div>span` lang=zh-CN (1440px)
- [main] Цагаан агуй, Баянхонгорын Цахиуртын хөндий зэрэг эртний хүний бууцууд — `div>div>div>span` lang=zh-CN (1440px)
- [main] Буган хөшөөний соёл (ЮНЕСКО-гийн Дэлхийн өвд бүртгэгдсэн) — `div>div>div>span` lang=zh-CN (1440px)
- [main] Адууг гаршуулан анхлан уналга эдэлгээнд хэрэглэсэн өлгий нутаг — `div>div>div>span` lang=zh-CN (1440px)
- [main] Дэлгэрэнгүй нийтлэлүүд — `div>div>div>h3` lang=zh-CN (1440px)
- … +112

**zh-CN `/nature/unesco`** (37)

- [header] Нүүр — `nav>ol>li>a` lang=mn (1440px)
- [header] ЮНЕСКО-гийн байгалийн өв — `nav>ol>li>span` lang=mn (1440px)
- [header] БАЙГАЛИЙН ӨВ — `header>div>div>span` lang=mn (1440px)
- [header] ЮНЕСКО-гийн Дэлхийн өвийн жагсаалтад байгалийн онцгой үнэ цэнэтэй газрууд бүртгэгддэг. Энэ хуудсанд Монголын байгалийн өвийн тухай сайтад ба — `main>header>div>p` lang=mn (1440px)
- [main] Сайтад байгаа мэдээлэл — `main>div>section>h2` lang=mn (1440px)
- [main] Увс нуурын хотгор — `ul>li>a>span` lang=mn (1440px)
- [main] Давстай их нуур, ЮНЕСКО-гийн дэлхийн байгалийн өвд бүртгэгдсэн шувуудын чуулган. — `ul>li>a>span` lang=mn (1440px)
- [main] Дэлгэрэнгүй → — `ul>li>a>span` lang=mn (1440px)
- [main] Тусгай хамгаалалттай газрууд — `ul>li>a>span` lang=mn (1440px)
- [main] Дархан цаазат, байгалийн цогцолборт, нөөц болон дурсгалт газрууд. — `ul>li>a>span` lang=mn (1440px)
- [main] Нийт зочин — `div>ul>li>span` lang=mn (1440px)
- [main] Өчигдөр — `div>ul>li>span` lang=mn (1440px)
- [main] Өнгөрсөн 7 хоногт — `div>ul>li>span` lang=mn (1440px)
- [main] Өнгөрсөн сард — `div>ul>li>span` lang=mn (1440px)
- [main] Аймаг — `div>ul>li>span` lang=mn (1440px)
- [main] Сум — `div>ul>li>span` lang=mn (1440px)
- [main] Хуудас — `div>ul>li>span` lang=mn (1440px)
- [main] Зураг — `div>ul>li>span` lang=mn (1440px)
- [main] Хэл — `div>ul>li>span` lang=mn (1440px)
- [footer] Монгол орны онгон дагшин байгаль, нүүдэлчдийн олон зуун жилийн баялаг өв соёл, хязгааргүй уудам тал нутгийн аяллыг албан ёсны мэдээллээр хүр — `div>div>div>p` lang=mn (1440px)
- [footer] Биднийг дагаарай — `div>div>div>span` lang=mn (1440px)
- [footer] Холбоо барих — `div>div>div>h4` lang=mn (1440px)
- [footer] Улаанбаатар хот, Сүхбаатар дүүрэг, Чонон бөрт төв — `div>div>div>span` lang=mn (1440px)
- [footer] Mongolia Tourism. Бүх эрх хуулиар хамгаалагдсан. — `footer>div>div>p` lang=mn (1440px)
- [footer] Хэсэгчлэн — `div>div>a>span` lang=mn (1440px)
- … +12

**en `/`** (72)

- [main] Монголын тал нутаг таныг хүлээж байна — `section>div>div>p` lang=en (1440px)
- [main] Монгол улсын аймгууд — `section#places>div>div>h2` lang=en (1440px)
- [main] Баян-Өлгий аймаг — `svg>g>g>text` lang=en (1440/375px)
- [main] Монгол орны дээвэр Алтай Таван Богд, сүрлэг мөсөн голууд, казах түмний бүргэдээр ан хийх өв соёл. — `div>div>div>p` lang=en (1440px)
- [main] Дэлгэрэнгүй үзэх — `div>div>a>span` lang=en (1440px)
- [main] 21 аймаг — `div>div>div>span` lang=en (1440px)
- [main] Увс аймаг — `div>div>div>button` lang=en (1440px)
- [main] Ховд аймаг — `div>div>div>button` lang=en (1440px)
- [main] Завхан аймаг — `div>div>div>button` lang=en (1440px)
- [main] Говь-Алтай аймаг — `div>div>div>button` lang=en (1440px)
- [main] Хөвсгөл аймаг — `div>div>div>button` lang=en (1440px)
- [main] Архангай аймаг — `div>div>div>button` lang=en (1440px)
- [main] Булган аймаг — `div>div>div>button` lang=en (1440px)
- [main] Орхон аймаг — `div>div>div>button` lang=en (1440px)
- [main] Сэлэнгэ аймаг — `div>div>div>button` lang=en (1440px)
- [main] Дархан-Уул аймаг — `div>div>div>button` lang=en (1440px)
- [main] Улаанбаатар хот — `div>div>div>button` lang=en (1440px)
- [main] Төв аймаг — `div>div>div>button` lang=en (1440px)
- [main] Өвөрхангай аймаг — `div>div>div>button` lang=en (1440px)
- [main] Баянхонгор аймаг — `div>div>div>button` lang=en (1440px)
- [main] Дундговь аймаг — `div>div>div>button` lang=en (1440px)
- [main] Өмнөговь аймаг — `div>div>div>button` lang=en (1440px)
- [main] Дорноговь аймаг — `div>div>div>button` lang=en (1440px)
- [main] Говьсүмбэр аймаг — `div>div>div>button` lang=en (1440px)
- [main] Хэнтий аймаг — `div>div>div>button` lang=en (1440px)
- … +47

**en `/province/arkhangai`** (1)

- [main] Өлзийт сум — `details#ulziit>summary>span` lang=en (375px)

**ru `/`** (1)

- [main] Баян-Өлгий аймаг — `svg>g>g>text` lang=ru (1440/375px)

**ru `/videos`** (32)

- [main] Нүүр — `nav>ol>li>a` lang=mn (1440px)
- [main] Монголын үзэсгэлэн — `nav>ol>li>span` lang=mn (1440px)
- [main] Монголын байгаль, нүүдлийн ахуй, соёлын үзэсгэлэнт газруудыг харуулсан бичлэгүүд. Сайтаас гаралгүй шууд үзээрэй. — `main>p` lang=mn (1440px)
- [main] Бичлэг түр ачаалагдсангүй — `main>div>p` lang=mn (1440px)
- [main] Хэсэг хугацааны дараа дахин орж үзнэ үү. — `main>div>p` lang=mn (1440px)
- [main] Нийт зочин — `div>ul>li>span` lang=mn (1440px)
- [main] Өчигдөр — `div>ul>li>span` lang=mn (1440px)
- [main] Өнгөрсөн 7 хоногт — `div>ul>li>span` lang=mn (1440px)
- [main] Өнгөрсөн сард — `div>ul>li>span` lang=mn (1440px)
- [main] Аймаг — `div>ul>li>span` lang=mn (1440px)
- [main] Сум — `div>ul>li>span` lang=mn (1440px)
- [main] Хуудас — `div>ul>li>span` lang=mn (1440px)
- [main] Зураг — `div>ul>li>span` lang=mn (1440px)
- [main] Хэл — `div>ul>li>span` lang=mn (1440px)
- [footer] Монгол орны онгон дагшин байгаль, нүүдэлчдийн олон зуун жилийн баялаг өв соёл, хязгааргүй уудам тал нутгийн аяллыг албан ёсны мэдээллээр хүр — `div>div>div>p` lang=mn (1440px)
- [footer] Биднийг дагаарай — `div>div>div>span` lang=mn (1440px)
- [footer] Холбоо барих — `div>div>div>h4` lang=mn (1440px)
- [footer] Улаанбаатар хот, Сүхбаатар дүүрэг, Чонон бөрт төв — `div>div>div>span` lang=mn (1440px)
- [footer] Mongolia Tourism. Бүх эрх хуулиар хамгаалагдсан. — `footer>div>div>p` lang=mn (1440px)
- [footer] Хэсэгчлэн — `div>div>a>span` lang=mn (1440px)
- [header] Хэсэгчлэн — `ul>li>a>span` lang=mn (1440px)
- [main] Сайт дотроос хайх — `div>div>div>span` lang=mn (1440px)
- [main] Түгээмэл хайлтууд: — `div>div>div>span` lang=mn (1440px)
- [main] Хөвсгөл — `div>div>div>button` lang=mn (1440px)
- [main] Виз — `div>div>div>button` lang=mn (1440px)
- … +7

**ru `/stories`** (6)

- [main] Культура и наследие — `li>ul>li>a` lang=ru (1440px)
- [main] Природа — `li>ul>li>a` lang=ru (1440px)
- [main] Кочевой образ жизни — `li>ul>li>a` lang=ru (1440px)
- [main] Еда — `li>ul>li>a` lang=ru (1440px)
- [main] Люди — `li>ul>li>a` lang=ru (1440px)
- [main] Фото/видео репортаж — `li>ul>li>a` lang=ru (1440px)

**ru `/about/history`** (8)

- [main] Древняя Монголия — `li>ul>li>a` lang=ru (1440px)
- [main] Гунны и древние государства — `li>ul>li>a` lang=ru (1440px)
- [main] Великая Монголия — `li>ul>li>a` lang=ru (1440px)
- [main] Монгольская империя — `li>ul>li>a` lang=ru (1440px)
- [main] Монголия в XVII–XIX веках — `li>ul>li>a` lang=ru (1440px)
- [main] Монголия XX века — `li>ul>li>a` lang=ru (1440px)
- [main] Современная Монголия — `li>ul>li>a` lang=ru (1440px)
- [main] Тематическая история — `li>ul>li>a` lang=ru (1440px)

**ko `/`** (1)

- [main] Баян-Өлгий аймаг — `svg>g>g>text` lang=ko (1440/375px)

**ko `/nature/unesco`** (37)

- [header] Нүүр — `nav>ol>li>a` lang=mn (1440px)
- [header] ЮНЕСКО-гийн байгалийн өв — `nav>ol>li>span` lang=mn (1440px)
- [header] БАЙГАЛИЙН ӨВ — `header>div>div>span` lang=mn (1440px)
- [header] ЮНЕСКО-гийн Дэлхийн өвийн жагсаалтад байгалийн онцгой үнэ цэнэтэй газрууд бүртгэгддэг. Энэ хуудсанд Монголын байгалийн өвийн тухай сайтад ба — `main>header>div>p` lang=mn (1440px)
- [main] Сайтад байгаа мэдээлэл — `main>div>section>h2` lang=mn (1440px)
- [main] Увс нуурын хотгор — `ul>li>a>span` lang=mn (1440px)
- [main] Давстай их нуур, ЮНЕСКО-гийн дэлхийн байгалийн өвд бүртгэгдсэн шувуудын чуулган. — `ul>li>a>span` lang=mn (1440px)
- [main] Дэлгэрэнгүй → — `ul>li>a>span` lang=mn (1440px)
- [main] Тусгай хамгаалалттай газрууд — `ul>li>a>span` lang=mn (1440px)
- [main] Дархан цаазат, байгалийн цогцолборт, нөөц болон дурсгалт газрууд. — `ul>li>a>span` lang=mn (1440px)
- [main] Нийт зочин — `div>ul>li>span` lang=mn (1440px)
- [main] Өчигдөр — `div>ul>li>span` lang=mn (1440px)
- [main] Өнгөрсөн 7 хоногт — `div>ul>li>span` lang=mn (1440px)
- [main] Өнгөрсөн сард — `div>ul>li>span` lang=mn (1440px)
- [main] Аймаг — `div>ul>li>span` lang=mn (1440px)
- [main] Сум — `div>ul>li>span` lang=mn (1440px)
- [main] Хуудас — `div>ul>li>span` lang=mn (1440px)
- [main] Зураг — `div>ul>li>span` lang=mn (1440px)
- [main] Хэл — `div>ul>li>span` lang=mn (1440px)
- [footer] Монгол орны онгон дагшин байгаль, нүүдэлчдийн олон зуун жилийн баялаг өв соёл, хязгааргүй уудам тал нутгийн аяллыг албан ёсны мэдээллээр хүр — `div>div>div>p` lang=mn (1440px)
- [footer] Биднийг дагаарай — `div>div>div>span` lang=mn (1440px)
- [footer] Холбоо барих — `div>div>div>h4` lang=mn (1440px)
- [footer] Улаанбаатар хот, Сүхбаатар дүүрэг, Чонон бөрт төв — `div>div>div>span` lang=mn (1440px)
- [footer] Mongolia Tourism. Бүх эрх хуулиар хамгаалагдсан. — `footer>div>div>p` lang=mn (1440px)
- [footer] Хэсэгчлэн — `div>div>a>span` lang=mn (1440px)
- … +12

**ja `/`** (1)

- [main] Баян-Өлгий аймаг — `svg>g>g>text` lang=ja (1440/375px)

**ja `/province/arkhangai`** (1)

- [main] Хайрхан сум — `details#khairkhan>summary>span` lang=ja (375px)
