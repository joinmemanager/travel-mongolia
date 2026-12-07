# Neon-ий network transfer-ийг багасгах (2026-12-07)

12/1–12/2-нд Neon-ий transfer 6.25 GB болж Free-ийн 5 GB хязгаарыг хэтэрсэн (импорт, snapshot, build).
Энэ тайлан нь **ердийн ажиллагаанд** сайт DB-ээс хэр их татдагийг хэмжиж, багасгасан өөрчлөлтийг тайлбарлана.

## Хэрхэн хэмжсэн

- `pg_stat_statements` Neon-д суугаагүй. Суулгах нь DB-д бичих (CREATE EXTENSION) тул хийгээгүй.
- Neon-д зөвхөн нэг `READ ONLY` transaction ажиллуулсан: `pg_class.reltuples`, `pg_stats.avg_width`. Хүснэгт уншаагүй.
  Мөрийн тоо локал хуулбартай таарсан (story 671, soum 343, heritagePlace 382, place 372, species 686).
- Бодит байтыг **локал Postgres** (Neon-ий хуулбар) дээр апп-ын өөрийн кодоор хэмжсэн: Postgres-ийн socket-оор
  ирсэн байтыг тоолсон (production горим: `draft: false`, Data Cache-гүй = кэш алдагдсан үеийн өртөг).
- Build: `next build` (Turbopack, 7 worker, 118 static хуудас), бүх worker процесст socket тоолуур, `.next` хоосон.
- Хуучин/шинэ хувилбарын үр дүнг харьцуулсан: `/sitemap.xml`-ийн 2,373 мөр (url, lastmod, priority, hreflang)
  болон localizedUrls **100% ижил**. siteStats-ийн аймаг/сум/хуудас ижил; зураг 2,224 → 2,263 (хоёулаа «2,200»).

## Олдсон асуудал

1. **sitemap, siteStats, localizedUrls** нь 13 төрлийн бүх entry-г `select`-гүй, `include 1` (= Payload depth 2)
   татдаг байв: 13 жагсаалт ≈ 39 MB. `heritageCategory` (3 entry) л гэхэд 5.3 MB: бүх өвийн газрыг populate хийдэг.
2. Тэдгээрийн 7 нь 2 MB-аас том тул **Next Data Cache-д хадгалагддаггүй** (lib/contentful.ts-ийн «over 2MB» fallback),
   тиймээс sitemap бүр дахин үүсэх, siteStats өдөр бүр шинэчлэгдэх бүрт DB-ээс ахин татагддаг байв.
3. siteStats-ийн «Зураг» тоо бүх жагсаалтыг бүх талбартай нь татаж asset тоолдог байв.
4. Build-ийн worker бүр layout (siteStats) болон sitemap-аар эдгээр жагсаалтыг тусдаа татдаг байв (5 процесс × 50–64 MB).
5. `/destination/region`-ийн heritagePlace жагсаалт 3.1 MB (кэш 2.2 MB > 2 MB), тиймээс мөн кэшлэгддэггүй байв.

Хуудас тус бүрийн query (province/heritagePlace/destination/place entry: 25–41 KB, сумын хуудас 301 KB) жижиг,
тэдгээр нь Data Cache-д 7 хоног хадгалагдана. Хуудсууд аль хэдийн `revalidate = 604800` + нийтлэхэд on-demand
(`revalidateTag` / `revalidatePath`, lib/revalidateEntry.ts) тул ISR-ийн хугацааг өөрчлөөгүй.

## Өөрчлөлт

| Файл | Юу |
|---|---|
| lib/contentfulAll.ts | `SITEMAP_QUERIES` / `sitemapEntries()`: sitemap, siteStats, localizedUrls-д **ижил** хөнгөн query (зөвхөн slug + шүүлтүүрийн талбар, `include 0`, soum-д `include 1`). Build үед процессын туршид, preview-д 10 минут memo. |
| lib/contentful.ts | `_excerpt`: body/description-ийг isThinContent-д хүрэлцэх эхний 80 үгээр кэшлэнэ (кэш < 2 MB). |
| lib/cms/payloadSource.ts | `_excerpt` талбаруудын текстийг Postgres дээр (`jsonb_path_query … $.**.text`, эхний 1,500 тэмдэгт) гаргана; Lexical JSON-ийг татахгүй. Зөвхөн нийтлэгдсэн (`draft: false`) үед, preview-д ердийнхөөрөө. `payloadImageCount()` = media COUNT. |
| lib/siteStats.ts | Зураг = COUNT (Payload); аймаг/сум = хөнгөн жагсаалт; кэшийн түлхүүр `content-v3`. Contentful/snapshot горимд хуучин арга. |
| app/sitemap.ts, lib/i18n/localizedUrls.ts | `sitemapEntries()` ашиглана. |
| app/(site)/destination/region/page.tsx | heritagePlace: `select` + `include 0`. |

## Өмнө / дараа

| Хэмжилт (локал хуулбар, Neon-той ижил мөр) | Өмнө | Дараа |
|---|---:|---:|
| 13 жагсаалт, кэш алдагдсан үед (нийт) | 39.4 MB | 6.0 MB |
| Data Cache-д багтахгүй (>2 MB) жагсаалт | 7 / 13 | 0 / 13 (хамгийн том нь 0.6 MB) |
| `sitemap()` нэг удаа, хүйтэн | 57.6 MB | 8.6 MB (кэштэй үед ≈ 0) |
| siteStats-ийн өдөр тутмын дахин тооцоо | 57.6 MB | ≈ 0 MB (кэштэй жагсаалт + 1 COUNT) |
| `/destination/region` жагсаалт | 3.1 MB (кэшлэгддэггүй) | 2.5 MB (кэш 1.7 MB) |
| Нэг production build (7 worker) | **293 MB** | **47 MB** |
| Static generation-ий хугацаа | 70 сек | 39 сек |
| Нэг detail хуудас (province/heritage/destination/place) | 25–41 KB | өөрчлөлтгүй |
| Сумын хуудас (getSoum + бусад сум) | 301 KB | өөрчлөлтгүй |

### Өдрийн тооцоо (импорт, бөөнөөр нийтлэх ажилгүй ердийн өдөр)

Өмнө, кэшлэгддэггүй жагсаалтуудын улмаас:
- `/sitemap.xml` өдөрт 1 удаа: 57.6 MB; `/sitemaps/en.xml`: ~17 MB; siteStats өдөрт 1 удаа: ~57.6 MB: **≈ 130 MB/өдөр** үндсэн ачаалал.
- Нийтлэх бүрт `/sitemap.xml` дахин үүснэ (дараагийн хүсэлтээр): +57.6 MB. Өдөрт ~5 удаа бол +290 MB.
- Build (production/staging/preview) бүрт 293 MB. Өдөрт ~2 build бол +590 MB.
- **Нийт ≈ 1.0 GB/өдөр ≈ 30 GB/сар.**

Дараа:
- Жагсаалтууд кэшлэгдэнэ. Зөвхөн нийтэлсэн төрлийнх (болон түүнийг холбоосоор агуулдаг төрлүүд) дахин татагдана:
  нэг нийтлэлд ~0.3–1.8 MB. 7 хоногийн TTL-ээр бүгд шинэчлэгдэхэд 6 MB/7 хоног.
- Өдөрт ~20 нийтлэл ≈ 20 MB, build 2 × 47 MB ≈ 94 MB: **≈ 0.12 GB/өдөр ≈ 3.5 GB/сар.**

## Зардал (Neon Launch, 2026-12-01-ээс)

Launch: transfer нь project бүрт сард 500 GB үнэгүй, дараа нь $0.09/GB; compute $0.106/CU-hour; storage $0.35/GB-сар.

| | Сарын transfer | Transfer-ийн зардал |
|---|---:|---:|
| Өмнө | ~30 GB | $0 (500 GB-д багтана) |
| Дараа | ~3.5 GB | $0 (Free-ийн 5 GB-д ч багтана) |

Launch дээр transfer мөнгө болохгүй. Бодит хэмнэлт нь **compute** дээр гарна: DB-ийн query-ийн хугацаа богиносно
(build-ийн static generation 70 → 39 сек), мөн endpoint илүү удаан унтана. Free руу буцах бол transfer 5 GB-д багтана.

## Үлдсэн эрсдэл, дараагийн алхам

- Импорт, snapshot, бөөнөөр нийтлэх скриптүүд энэ тооцоонд ороогүй (12/1–12/2-ний гол ачаалал). Тэднийг
  салаагаар (batch), `select`-тэй ажиллуулах хэрэгтэй.
- Excerpt-ийн SQL нь `<collection>_locales` хүснэгтийн нэр болон Payload-ын хүснэгтийн бүтцэд түшиглэдэг.
  Payload шинэчлэгдэх үед шалгах хэрэгтэй (алдаа гарвал sitemap хоосон биш, ContentfulOutageError болно).
- Хаяг үүсгэдэг шинэ талбар sitemap-д хэрэгтэй болбол `SITEMAP_QUERIES`-д нэмнэ.
- Хүсвэл `pg_stat_statements`-ийг Neon-ий консолоос асааж бодит query-ийн статистикийг ажиглаж болно
  (энэ нь DB-д бичих үйлдэл тул энэ ажлаар хийгээгүй).
