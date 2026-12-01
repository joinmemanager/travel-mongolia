# Сайтын хурдны шинжилгээ

> Огноо: 2026-10-07. Branch: `feat/performance`. Хэмжилтийг кодоос болон `public/` хавтаснаас хийсэн (Lighthouse ажиллуулаагүй: локал Node байхгүй, production-д deploy хийх хязгаар дүүрсэн). Merge хийсний дараа PageSpeed Insights-аар өмнө/дараа хэмжинэ.

## Асуудлууд, ач холбогдлоор

| # | Асуудал | Нөлөө | Төлөв |
|---|---|---|---|
| 1 | **`app/layout.tsx`-ийн `dynamic = 'force-dynamic'`**: бүх хуудас хүсэлт бүрт server дээр дахин render хийгдэж, хуудас бүр Contentful руу 1–6 хүсэлт явуулна. Ямар ч хуудас CDN-д кэшлэгддэггүй. | Маш их. Хариу өгөх хугацаа (TTFB) удаан, Contentful-ын хүсэлтийн тоо их | **Засагдсан** (доор) |
| 2 | **Hero зургууд шахагдаагүй**: `ImageHero` 30 орчим хуудсанд `unoptimized` горимоор 1800–2400 px JPG ачаалдаг. Гар утсан дээр ч бүтэн хэмжээгээрээ татагддаг. `/local/*` хуудсуудын нөөц зураг `/hero.jpg` 3.7 MB. | Их (LCP) | **Засагдсан** (доор) |
| 3 | **Нүүр хуудасны видео** `public/heroo.mp4` 21.9 MB, poster `hero.jpg` 3.7 MB. `RegionMap`-ийн AI аймгийн зургууд (`hovd1.png` г.м.) тус бүр 2–2.7 MB PNG. | Маш их (нүүр хуудсанд) | **Видео засагдсан** (эзэмшигчийн зөвшөөрлөөр, 2026-10-07): MP4 21.9 MB → 2.7 MB, WebM 2.4 MB, poster (hero.jpg-ээс, морьтой хүү) WebP 205 KB. Утас болон data saver горимд зөвхөн poster. Ашиглагдаагүй `statuee.mp4` (21.8 MB) устсан. `RegionMap`-ийн PNG-үүд хэвээр |
| 4 | **38 хуудас бүхэлдээ `'use client'`**: about, plan, things-to-do, inspiration, destination ангиллын хуудсууд. Статик текст, өгөгдөл JavaScript-ээр давхар татагддаг (about хуудас бүр 300–450 мөр). | Дунд (JS-ийн хэмжээ, TBT) | Хийгээгүй. Санал: интерактив хэсгийг (цэс, шүүлтүүр) жижиг client компонент болгож, хуудсыг server компонент болгох. Хуудас бүрт шалгалт шаардлагатай тул тусдаа ажил |
| 5 | **Google Translate script** (`translate.google.com/.../element.js`) бүх хуудсанд `afterInteractive`-аар ачаалагддаг. | Дунд (гуравдагч талын JS) | Хийгээгүй. Санал: `strategy="lazyOnload"` эсвэл хэрэглэгч хэл сонгох үед л ачаалах. Хэл солих ажиллагааг шалгасны дараа |
| 6 | **Body зургууд** (about, сэтгүүл) `<img>`-ээр бүгд шууд ачаалагддаг. | Бага–дунд | **Засагдсан**: `loading="lazy"`, `decoding="async"` |
| 7 | **URL параметр уншдаг хуудсууд** (`?cat=`, `?style=`, `?days=`): things-to-do 8, inspiration 7, `/local/*` ангилал 6, festivals. `useSearchParams`-тай тул статик болгохгүй. | Бага (хүсэлт бүрт render) | **Засагдсан 2026-11-09**: статик/ISR, параметрийг Suspense дотор уншина, fallback нь бүтэн агуулга (`docs/plan/vercel-cpu.md`) |
| 8 | **Contentful хүсэлтүүд**: `getEntries`-ийн хариу Next.js-ийн fetch cache-д ордоггүй (SDK өөрийн HTTP клиент ашигладаг). Нэг хуудсанд `react.cache`-ээр давхардлыг арилгасан. | Бага (кэш нэмэгдсэн тул) | Хэвээр. #1 засварын дараа хуудас бүр 4 минутад нэг л удаа Contentful руу хүсэлт явуулна |
| 9 | **Фонт**: Rubik 4 жин, `next/font`-оор, `display: swap`. | Бага | Асуудалгүй |

## Хийсэн засварууд

### 1. Хуудсуудыг кэшлэх (ISR)

- `app/layout.tsx`: `dynamic = 'force-dynamic'`-ийн оронд **`revalidate = 240`**. Хуудас build хийх үед бэлтгэгдэж, CDN-ээс шууд үйлчилнэ. 4 минут тутам дэвсгэрт шинэчлэгдэнэ (stale-while-revalidate). Ингэснээр Contentful-д нийтэлсэн өөрчлөлт **5 минутын дотор** харагдана. Google tag-ийн мөрүүдэд хүрээгүй.
- Contentful-ын дэлгэрэнгүй хуудсууд `force-dynamic`-аас `revalidate = 240` болсон. Эхний хандалтаар бэлтгэгдэж, дараа нь кэшээс үйлчилнэ.
  - `/destination/[id]`, `/recommendation/[id]`, `/local/[slug]`, `/local/experiences/[slug]`, `/stories/[slug]`, `/local`.
  - Хуучин ID-аас slug руу хийдэг redirect хэвээр ажиллана.
- `/impact`, `/destination/routes`: 3600-аас 240 болсон (5 минутын шаардлага).
- **URL параметр уншдаг хуудсууд** (things-to-do, inspiration, `/local/*`, festivals) 2026-11-09-нөөс `force-dynamic` биш: Suspense-ийн fallback нь бүтэн агуулга тул server HTML-д H1, агуулга хэвээр. Дэлгэрэнгүйг `docs/plan/vercel-cpu.md`.
- `sitemap.xml` 3600 хэвээр.

### 2. Hero зургийг шахах

- `components/templates/ImageHero.tsx`: Unsplash, Contentful-ын зургийг тэдний өөрийн CDN-ээс дэлгэцийн өргөн бүрт (`srcset`) WebP/AVIF, q=65-аар авна (`lib/imageUrl.ts`). Vercel-ийн зургийн оновчлолын квотыг зарцуулахгүй.
  - Жишээ: 2400 px JPG (~600–900 KB)-ийн оронд утсан дээр 640–828 px WebP (~60–120 KB).
- Сайтын өөрийн зураг (`/hero.jpg`, 3.7 MB) Next.js-ийн оновчлолоор дамжина (`unoptimized` хасагдсан).
- Харагдах байдал өөрчлөгдөөгүй: ижил зураг, ижил тайралт, hero нь өмнөх шигээ `priority`.

### 3. Body зургийг хойшлуулж ачаалах

About 9 хуудас ба `/inspiration/magazine`-ийн 20 `<img>`-д `loading="lazy" decoding="async"` нэмсэн. Эхний дэлгэцэнд харагддаг `/inspiration/seasons`-ийн зургийг хэвээр үлдээсэн.

### 4. Нүүр хуудасны богино бичлэг (shorts), 2026-11-30

Хэмжилт: headless Edge, гар утас (412×823, 2.625x), slow 4G (150 ms, 1.6 Mbps), CPU 4x. Хэсэг рүү гүйлгэснээс хойш эхний мөрийн харагдах 3 зураг бүрэн гарах хүртэлх хугацаа, 3 удаагийн медиан. «Өмнө», «дараа» хоёулаа ижил локал build (production-ий бичлэгийн жагсаалтаар).

| | Өмнө | Дараа |
|---|---|---|
| Гүйлгэснээс харагдах хүртэл | 9.9 с | 3.6 с |
| Эхний мөрийн 5 зураг | 787 KB (`oardefault.jpg`, 109–192 KB, заримдаа 1080×1920) | 212 KB (`sddefault.webp`, 30–53 KB) |
| Дарахаас өмнөх YouTube хүсэлт | 0 | 0 |

- Жагсаалт ISR-аар серверт бэлдэгдэж HTML-д ордог (7 сэдэв, бүх самбар). Энэ нь өмнө нь ч зөв байсан.
- Зураг: `next/image`, custom loader (`shortThumbAt`, lib/shorts.ts). YouTube-ийн CDN-ийн WebP хувилбар руу заадаг тул Vercel-ийн зургийн квот зарцуулахгүй. Shorts-ийн `sddefault`/`hq720` нь 9:16 бичлэгийг голдоо агуулдаг, `object-cover` яг тэр хэсгийг харуулна.
- Нүүр хуудас: зураг бүгд lazy (хэсэг fold-оос доор). `i.ytimg.com`-д dns-prefetch нь HTML-д, preconnect нь хэсэг 2500 px ойртоход хийгдэнэ.
- Хэсгийн хуудас (`/stories/photo-video*`): эхний 4 зураг `eager` + `fetchPriority="low"`. Low байхгүй бол React 19 `<link rel=preload>` нэмж hero-той өрсөлддөг. Preconnect HTML-д байна.
- Iframe зөвхөн дарахад ачаалагдана (facade). Карт дээр hover, touch, focus хийхэд youtube-nocookie.com, fonts.gstatic.com-д preconnect хийнэ. Дарсны дараах iframe ~1.9 MB (YouTube-ийн player) хэвээр, хугацаа нь (~7 с) хэмжилтийн хэлбэлзлийн дотор өөрчлөгдөөгүй.
- Lighthouse (mobile): shorts fold-оос доор тул оноо, LCP өөрчлөгдөөгүй (хэлбэлзлийн дотор).

## Өөрчлөгдөөгүй зүйлс

URL, текст, дизайн, title, description, canonical, robots, sitemap-ийн агуулга, Google tag-ууд (GA4, Search Console), нүүр хуудас.

## Дараагийн алхам (санал)

1. Merge-ийн дараа PageSpeed Insights: `/`, `/about/culture`, `/things-to-do/nature`, `/destination/heritage/place/orkhony-khundii`. Өмнөх утгыг merge-ээс өмнө production дээр авах.
2. Нүүр хуудасны видео, poster, AI PNG-үүдийг шахах (#3). Эзэмшигчийн зөвшөөрлөөр.
3. `'use client'` хуудсуудыг server компонент болгох (#4), нэг бүлгээр (жишээ нь `/plan/*`) эхлэх.
4. Google Translate-ийг хэрэглэгч хэл сонгох үед ачаалах (#5).
5. URL параметртэй хуудсуудыг server `searchParams` руу шилжүүлж кэшлэх (#7).
