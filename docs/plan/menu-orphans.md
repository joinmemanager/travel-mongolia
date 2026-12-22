# Цэснээс гадуур үлдсэн хуудсууд (2026-12-08)

Зөвхөн аудит. Код, `lib/navigation.ts` өөрчлөөгүй. Эх сурвалж:

- `travel-mongolia/app/**/page.tsx`: бүх route.
- Production `https://www.travelhubmongolia.com/sitemap.xml`: 2026-12-08-нд татсан, 3130 хаяг (`/en/*` орсон).
- `lib/navigation.ts`: `MAIN_NAVIGATION`, `FOOTER_NAVIGATION`, `FOOTER_LEGAL`, `SECTION_PAGE_NAV`, `PAGE_STATUS`.
- `docs/plan/ia-plan.md`, `docs/plan/menu-v2-final.docx`.
- `lib/navigation.ts`-ийн git түүх (38 commit). Цэс v1 = `eb28ed4^`, цэс v2 = `eb28ed4` (2026-11-20).

Контентын тоог sitemap-ийн хаягаар, эсвэл production хуудасны картын тоогоор гаргасан. Neon/Contentful-д query хийгээгүй.

Хүрэх замын тэмдэглэгээ: **Цэс** = `MAIN_NAVIGATION` (дэд цэс эсвэл 3-р түвшин), **Footer**, **Hub** = зөвхөн өөр хуудас доторх холбоос (hub, breadcrumb, нүүр, жагсаалт), **—** = хаанаас ч холбоогүй (зөвхөн sitemap-аар).

## Дүгнэлт

| | Тоо | Гол асуудал |
|---|---|---|
| (а) Хаанаас ч хүрэхгүй | 1 хэсэг, 613 хуудас | `/stories/news`: 612 мэдээ индекслэгдсэн, гэхдээ сайтын нэг ч хуудаснаас холбоос байхгүй |
| (б) Цэсэнд байхгүй, hub-аас хүрдэг | 4 жагсаалт/hub хуудас + олон [slug] бүлэг | `/local` hub (126 профайл), `/videos`, өвийн 3 ангиллын хуудас |
| (в) Хуучин, давхардсан, redirect хийж болох | 6 | sitemap дахь 404 хоёр хаяг, `/destination/darkhan-uul` ↔ `/province/darkhan-uul` г.м. |
| Хоосон/цөөн контенттой | 9 | `/local/experiences`, `/local/guides`, `/local/products` хоосон байж цэсэнд, sitemap-д орсон |

## (а) Цэсэнд огт байхгүй, хаанаас ч хүрэхгүй: ЯАРАЛТАЙ

| Хаяг | Нэр | Контент | Indexable | Одоо хүрэх зам | Өмнө нь цэсэнд | Цэсний санал |
|---|---|---|---|---|---|---|
| `/stories/news` | TIC мэдээний архив | 612 мэдээ (`/stories/news/<slug>`, sitemap); hub дээр 647 холбоос | Тийм (`PAGE_STATUS` live 2026-10-21, sitemap-д бий) | — (`/stories` hub, `SECTION_PAGE_NAV`, хайлт, нүүр хуудсанд холбоосгүй; зөвхөн sitemap) | Хэзээ ч байгаагүй (v1, v2, ia-plan-д байхгүй) | «Түүх, соёл › Архив, түүхүүд»-д 3-р түвшний холбоос «Мэдээний архив» (featured биш). Шинэ багана үүсэхгүй. Нэмээд `/stories` hub-д «Мэдээний архив →» карт, `SECTION_PAGE_NAV`-ийн «Түүхүүд»-д мөр нэмэх |
| `/stories/news/<slug>` | Мэдээ тус бүр | 612 | Тийм (богино мэдээ noindex) | Зөвхөн `/stories/news` жагсаалтаас (тэр нь өөрөө холбоосгүй) | — | Дээрхтэй хамт шийдэгдэнэ |

Яагаад яаралтай вэ: 612 хуудас Google-д бүртгэлтэй ч сайтын дотоод холбоосгүй (orphan) тул хэрэглэгч хүрэхгүй, хайлтын системд ч сул дохио болно. Эдгээр хуудас sitemap-ийн 20 орчим хувийг эзэлдэг.

## (б) Цэсэнд байхгүй ч hub-аас хүрдэг

### Жагсаалт, hub хуудсууд

| Хаяг | Нэр | Контент | Indexable | Одоо хүрэх зам | Өмнө нь цэсэнд | Цэсний санал |
|---|---|---|---|---|---|---|
| `/local` | Нутгийн Монгол hub | 126 профайл (нутгийн хоол 41, малчин өрх 36, гар урлаач 11 …) | Тийм | Hub: `/local/*` ангиллын хуудсуудын «Бүх ангилал» холбоос, профайлын breadcrumb | v1: «Нутгийн Монгол» гэдэг бүтэн хэсэг (`id: 'local'`) байсан. Хэсгийн гарчиг өөрөө холбоосгүй байсан тул hub руу цэснээс шууд хүрдэггүй байсан. v2-оор хэсэг нь «Монгол орноор»-д нийлсэн | «Монгол орноор › Нутгийн амьдрал»-д 3-р түвшин «Нутгийн Монгол (бүх ангилал)». Эсвэл «Амт ба урлал»-ын «Бүгдийг үзэх»-ийг `/local` руу заах |
| `/videos` | Монголын үзэсгэлэн (YouTube) | 13 бичлэг | Тийм (sitemap-д) | Hub: нүүр хуудасны видео хэсэг; сайтын хайлт (`searchIndex`) | Хэзээ ч байгаагүй | «Түүх, соёл › Архив, түүхүүд»-д 3-р түвшин «Монголын үзэсгэлэн (видео)». `/stories/photo-video`-той сэдэв ойролцоо тул нэг дэд цэсэнд байх нь зүйтэй |
| `/destination/heritage/historical-sites` | Түүхэн дурсгалт газрууд (ангилал) | `/destination/heritage/place/*` нийт 378 | Тийм | Hub: `/destination/heritage` (`HeritagePageClient` «Бүгдийг үзэх») | v1: эцэг `/destination/heritage` л «Зорих газрууд»-д байсан | «Түүх, соёл › Археологийн өв»-д 3-р түвшний холбоос |
| `/destination/heritage/city-monuments` | Хотын хөшөө дурсгал (TIC cate9) | (дээрх 378-д орсон) | Тийм | Hub: `/destination/heritage` | — | «Археологийн өв»-д 3-р түвшин (featured биш) |
| `/destination/heritage/unesco` | ЮНЕСКО-гийн өвийн газрууд | (дээрх 378-д орсон) | Тийм | Hub: `/destination/heritage` | — | «Түүх, соёл › ЮНЕСКО-гийн соёлын өв»-д 3-р түвшин. Тэр дэд цэс одоо `/about/culture` руу заадаг (доорх (в)-г үз) |

### [slug] хуудсууд (төрлөөр)

Эдгээр нь жагсаалт хуудаснаасаа хүрдэг тул цэсэнд оруулах шаардлагагүй. Жагсаалт хуудас нь цэсэнд байгаа эсэхийг л шалгав.

| Хаяг | Төрөл | Тоо (sitemap) | Indexable | Хүрэх зам (жагсаалт нь цэсэнд байгаа эсэх) |
|---|---|---|---|---|
| `/destination/heritage/place/<id>` | Өвийн газар | 378 | Тийм (<80 үгтэй нь noindex) | Ангиллын хуудас (б) ← `/destination/heritage` (Цэс) |
| `/destination/landscapes/<slug>` | Байгалийн тогтоц | 205 | Тийм | `/destination/landscapes` (Цэс) |
| `/about/nature/{wildlife,birds,plants}/<slug>` | Зүйл (species) | 123 / 51 / 72 | Тийм | Каталог (Цэс) |
| `/about/traditions/<slug>` | Ёс заншлын нийтлэл | 127 | Тийм | `/about/traditions#articles` (Цэс) |
| `/about/culture/religion/<slug>` | Шашин | 86 | Тийм | `/about/culture/religion` (Цэс) |
| `/about/culture/ethnic-groups/<slug>` | Угсаатан | 25 | Тийм | `/about/culture/ethnic-groups` (Цэс) |
| `/about/history/<slug>` | Түүхийн нийтлэл | 44 | Тийм | `/about/history` (Цэс) |
| `/about/history/people/<slug>` | Түүхэн хүмүүс | 48 | Тийм | `/about/history/people` (Цэс) |
| `/plan/accommodation/<slug>` | TIC буудал, бааз | 87 | Тийм | Лавлах `#directory` (Цэс) |
| `/destination/protected/<slug>` | ТХГН | 75 | Тийм | 5 ангиллын хуудас (Цэс) |
| `/things-to-do/museums/<slug>` | Музей, театр | 52 | Тийм | `/things-to-do/museums` (Цэс) |
| `/things-to-do/wellness/<slug>` | Рашаан сувилал | 27 | Тийм | `/things-to-do/wellness#sanatorium` (Цэс) |
| `/province/<id>` | Аймаг | 22 | Тийм | Hub: `/destination/region#provinces` (Цэс), footer-ийн бүсийн холбоос |
| `/province/<id>/<soum>` | Сум (ownPage) | 201 | Тийм | Аймгийн хуудас |
| `/recommendation/<id>` | Баяр наадам, арга хэмжээ | 40 (2 нь 404, (в)-г үз) | Тийм | Hub: нүүр хуудасны улирлын хэсэг, `/things-to-do/festivals`, `/about/traditions`, `/about/culture` |
| `/destination/<slug>` | Destination (Тэрэлж, Хөвсгөл нуур, 13-р зуун, Сүхбаатарын талбай, Дархан-Уул) | 5 | Тийм | Hub: нүүр хуудасны slider (id-гаар → 308 slug руу), `/destination/protected` |
| `/stories/photo-video/<topic>` | Богино бичлэгийн сэдэв | 6 нь sitemap-д (8 сэдвээс) | 5+ бичлэгтэй сэдэв л | Цэс (Архив, түүхүүд) |
| `/impact/examples/<slug>` | Олон улсын тайлан | 6 | Тийм | Цэс (3-р түвшин) |
| `/local/articles/<slug>`, `/respect/articles/<slug>`, `/impact/articles/<slug>` | Дэд хэсгийн эх сурвалжтай нийтлэл | 6 / 5 / 5 | Тийм | Hub: тухайн дэд хуудасны `ArticleTeaser` карт. Жагсаалт хуудасгүй (зориуд) |
| `/local/<slug>` | Нутгийн provider профайл | 126 | Үгүй (noindex) | `/local/*` ангиллын хуудас |
| `/[lang]/…` (`/en/destination/*`, `/en/province/*`, `/en/things-to-do/*` …) | Англи хувилбар | 584 + 93 + 74 … | Тийм (hreflang) | Хэл солих товч. Цэсэнд оруулах шаардлагагүй |

### Цэснээс гадуурх бусад хуудас (зөв байрлалтай)

| Хаяг | Хүрэх зам | Тэмдэглэл |
|---|---|---|
| `/about-us` | Footer («Бидний тухай →») | Хэвээр |
| `/privacy`, `/terms` | Footer доод мөр (soft, noindex) | Хэвээр |
| `/destination/map` | Хайлтын хажуух icon + «Бүс нутаг»-ийн 3-р түвшин | Хэвээр |

## (в) Хуучин, давхардсан: redirect хийх нь зөв байж болох

| Хаяг | Асуудал | Санал |
|---|---|---|
| `/recommendation/sample-eagle-festival`, `/recommendation/sample-soum-naadam` | Sitemap-д байгаа ч **404** буцаадаг (жишээ entry, `docs/plan/sample-entries.md`) | Sitemap-аас хасах (entry-г unpublish/устгах эсвэл sitemap шүүлтүүр). Redirect хэрэггүй |
| `/destination/darkhan-uul` | `destination` entry нь `/province/darkhan-uul`-тай давхардсан аймгийн хуудас. Хоёулаа index, өөр өөр canonical | `/destination/darkhan-uul` → `/province/darkhan-uul` 308, entry-г sitemap-аас хасах |
| `/destination/<contentful-id>` (нүүр хуудасны slider) | 308-аар slug руу шилждэг. Нүүр хуудас үргэлж redirect дамжуулж холбодог | Slider-ийн холбоосыг slug-аар болгох (жижиг засвар) |
| «ЮНЕСКО-гийн соёлын өв» → `/about/culture` | Цэсний нэр нь «Соёл ба өв» хуудас руу заадаг. Жинхэнэ ЮНЕСКО жагсаалт `/destination/heritage/unesco`-д байна | Дэд цэсний href-ийг `/destination/heritage/unesco` болгох, эсвэл `/about/culture`-ийг 3-р түвшинд үлдээх |
| `/about/people#ethnic-groups` ↔ `/about/culture/ethnic-groups` | Нэг сэдвээр хоёр газар (anchor + 25 нийтлэлтэй жагсаалт), хоёулаа «Ёс, уламжлал»-д байна | Anchor-ыг цэснээс хасаж, `/about/culture/ethnic-groups`-ийг үлдээх |
| `/about/food` ↔ `/things-to-do/food` ↔ `/local/food` | Гурван «хоол» хуудас гурван өөр дэд цэсэнд | Redirect хэрэггүй (агуулга өөр: танилцуулга / туршлага / provider). Нэрийг ялгаатай байлгах |
| `/inspiration/stories`, `/inspiration/magazine`, `/stories/shorts/*` | Аль хэдийн 308 (`next.config.js`) | Хийх зүйлгүй |
| `/impact/{projects,provinces,businesses,donors}` | v1-ээс өмнөх цэсэнд (b6e1d0d, 2026-10-05) байсан, одоо `/impact#…` anchor болсон. Route байхгүй тул 404 | Гаднаас холбоос байвал `/impact#…` руу redirect нэмэхийг бодох (Search Console-оос шалгах) |

## Хоосон эсвэл маш цөөн контенттой хуудсууд

Цэсэнд гаргах нь эргэлзээтэй.

| Хаяг | Байдал | Indexable | Цэсэнд | Санал |
|---|---|---|---|---|
| `/local/experiences` | **0 зүйл**: «…туршлагууд удахгүй нэмэгдэнэ» | **Тийм** (sitemap-д) | Тийм («Нутгийн туршлага» дэд цэс, footer «Туршлагууд») | Контент орох хүртэл `soft` (noindex) болгох эсвэл цэснээс түр нуух |
| `/local/guides` | **0 зүйл**: «…хөтөч нар удахгүй нэмэгдэнэ» | **Тийм** | Тийм («Нутгийн үйлчилгээ»-ний үндсэн href) | «Нутгийн үйлчилгээ»-ний href-ийг `/plan/services` болгож, `/local/guides`-ийг soft болгох |
| `/local/products` | **0 зүйл**: «…удахгүй нэмэгдэнэ» | **Тийм** | Тийм («Амт ба урлал»-ын 3-р түвшин) | Soft эсвэл цэснээс түр хасах |
| `/nature/geology`, `/nature/paleontology`, `/nature/unesco`, `/nature/international-sites` | Холбоосын товч хуудас («Сайтад байгаа мэдээлэл») | Үгүй (soft) | Тийм (v2-ийн «ШИНЭ» 4) | Зориуд soft. Контент нэмэгдэх хүртэл хэвээр |
| `/stories/photo-video/heritage`, `/stories/photo-video/museums` | 5-аас цөөн бичлэг | Үгүй | Тийм (museums нь «Музей, театр»-т) | Бичлэг нэмэгдэхэд автоматаар index болно |
| `/impact/survey` | Google Form л | Үгүй | Тийм | Хэвээр (зориуд) |
| `/stories` | Өөрийн түүх (`/stories/<slug>`) sitemap-д **0**. Бусад хэсгийн контентыг нэгтгэдэг | Тийм | Тийм | Мэдээний архив (а)-г энд холбох нь hub-ийг баяжуулна |
| `/impact/examples` | 6 тайлан | Тийм | Тийм | Хэвээр |

## Цэсний саналын хураангуй

Шинэ багана нэмэхгүй. Зөвхөн байгаа дэд цэсэнд 3-р түвшний холбоос нэмнэ (`MENU_CHILD_LIMIT = 5`, featured биш тул «Бүгдийг үзэх (N)»-д орно).

| Үндсэн цэс | Дэд цэс | Нэмэх |
|---|---|---|
| Түүх, соёл | Архив, түүхүүд | «Мэдээний архив» `/stories/news` **(а)**, «Монголын үзэсгэлэн» `/videos` |
| Түүх, соёл | Археологийн өв | `/destination/heritage/historical-sites`, `/destination/heritage/city-monuments` |
| Түүх, соёл | ЮНЕСКО-гийн соёлын өв | href → `/destination/heritage/unesco` (эсвэл 3-р түвшин) |
| Монгол орноор | Нутгийн амьдрал / Амт ба урлал | «Нутгийн Монгол» `/local` |
| Монгол орноор | Нутгийн туршлага, Нутгийн үйлчилгээ | Хоосон хуудсуудыг soft болгох эсвэл href солих (дээрхийг үз) |

Эдгээрийг хэрэгжүүлэхээс өмнө эзэмшигчийн зөвшөөрөл авна (ia-plan.md 7-р хэсэг).
