import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import React from 'react';

import Breadcrumbs from '@/components/Breadcrumbs';
import PlaceFacts from '@/components/places/PlaceFacts';
import RichText from '@/components/RichText';
import ReadListenWatch from '@/components/rlw/ReadListenWatch';
import { ShortsRow } from '@/components/shorts/Shorts';
import { localizeMeta, pageLang, requireTranslation, translatedItems } from '@/lib/i18n/page';
import type { UiKey } from '@/lib/i18n/ui';
import { matchMuseumVideos } from '@/lib/museumVideos';
import { isPreviewEnv } from '@/lib/navigation';
import { entryMeta } from '@/lib/pageMeta';
import { getSection, sectionTitle } from '@/lib/sections';
import { isThinContent, NOINDEX, richTextToPlain, SITE_URL, truncate } from '@/lib/seo';
import { MUSEUMS_SHORTS_SLUG, type Short } from '@/lib/shorts';
import { getShortsTopic } from '@/lib/shortsData';
import { CATEGORY_INFO, getPlace, getPlacesByCategory, type PlaceCategory } from '@/lib/tourismPlaces';

// «Үзэх, хийх зүйлс» хэсэг доторх газрын нийтлэл: музей/театр/соёлын төв (/things-to-do/museums/<slug>),
// рашаан сувилал (/things-to-do/wellness/<slug>). (sec-things) layout-ын hero, жагсаалт хадгалагдана.
// Орчуулга: /<хэл>/things-to-do/... (app/(i18n)/[lang]/(sec-things)/...) — хэлийг lib/i18n/page.ts-ээс.
export interface PlaceArticleConfig {
  base: string;
  listLabel: string;
  // listLabel-ийн толины түлхүүр (/en/... хуудсанд)
  listKey: UiKey;
  categories: PlaceCategory[];
  schemaType: string;
}

export async function placeArticleMetadata(slug: string, cfg: PlaceArticleConfig): Promise<Metadata> {
  const p = await getPlace(slug, cfg.categories);
  const { t } = pageLang();
  if (!p) return { title: t('notFound'), robots: { index: false }, alternates: { canonical: null } };
  const meta = entryMeta({
    title: p.seoTitle || `${p.title} — ${t(`cat.${p.category}` as UiKey)}`,
    description: p.seoDescription || truncate(richTextToPlain(p.body)),
    path: `${cfg.base}/${p.slug}`,
    image: p.image?.src,
  });
  const localized = localizeMeta(meta, `${cfg.base}/${p.slug}`, p.publishedLocales);
  const out = p.seoTitle ? { ...localized, title: { absolute: p.seoTitle } } : localized;
  return isThinContent(p.body) ? { ...out, robots: NOINDEX } : out;
}

export default async function PlaceArticle({ slug, cfg }: { slug: string; cfg: PlaceArticleConfig }) {
  if (isPreviewEnv()) await connection();
  const p = await getPlace(slug, cfg.categories);
  if (!p) notFound();
  requireTranslation(p.publishedLocales, `${cfg.base}/${p.slug}`);
  const { t, lp, isMn } = pageLang();
  const cat = { ...CATEGORY_INFO[p.category as PlaceCategory], label: t(`cat.${p.category}` as UiKey), plural: t(`cat.${p.category}.pl` as UiKey) };
  const listLabel = isMn ? cfg.listLabel : t(cfg.listKey);
  const things = getSection('things');

  // Ижил аймгийн, үгүй бол ижил ангиллын бусад газар
  // Орчуулгын хуудсанд орчуулагдаагүй газрыг хасна (кирилл нэр)
  const places = await getPlacesByCategory(cfg.categories);
  const all = translatedItems(places.filter((x) => x.id !== p.id), ['provinceTitle']);
  const sameProvince = all.filter((x) => p.provinceId && x.provinceId === p.provinceId && x.category === p.category);
  const related = (sameProvince.length >= 3 ? sameProvince : [...sameProvince, ...all.filter((x) => x.category === p.category && !sameProvince.includes(x))]).slice(0, 6);

  // «Энэ музейн бичлэг»: музейн playlist-ийн гарчигт энэ музейн нэрийн гол хэсэг орсон бичлэг (lib/museumVideos.ts).
  // Монгол нэрээр тааруулдаг тул зөвхөн монгол хуудсанд; таарахгүй бол хэсэг гарахгүй.
  let videos: Short[] = [];
  if (isMn && p.category === 'museum') {
    const topic = await getShortsTopic(MUSEUMS_SHORTS_SLUG);
    const museums = [...places.filter((x) => x.category === 'museum' && x.id !== p.id), p];
    if (topic?.videos.length) videos = matchMuseumVideos(museums, topic.videos).get(p.slug) || [];
  }

  const url = `${SITE_URL}${lp(`${cfg.base}/${p.slug}`)}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': cfg.schemaType,
    name: p.title,
    description: p.seoDescription,
    image: p.image?.src,
    url,
    address: { '@type': 'PostalAddress', addressRegion: p.provinceTitle, addressCountry: 'MN' },
  };

  return (
    <article className="max-w-3xl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs
        items={[
          { label: t('home'), href: lp('/') },
          { label: isMn ? sectionTitle(things) : t('section.things.title'), href: lp(things.baseHref) },
          { label: listLabel, href: lp(cfg.base) },
          { label: p.title, href: lp(`${cfg.base}/${p.slug}`) },
        ]}
      />
      <Link
        href={lp(`${cfg.base}#${p.category}`)}
        className="inline-block mb-4 bg-emerald-50 text-[#15803d] text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full hover:bg-emerald-100"
      >
        {cat.label}
      </Link>
      <h1 className="mb-8 text-3xl font-black tracking-tight leading-tight sm:text-5xl text-neutral-900">{p.title}</h1>

      <ReadListenWatch media={p.media} title={p.title}>
        <div className="mb-8">
          <PlaceFacts place={p} />
        </div>

        <div className="text-neutral-700">
          <RichText document={p.body} withAd />
        </div>
      </ReadListenWatch>

      {videos.length > 0 && (
        <section id="videos" aria-labelledby="museum-videos-heading" className="pt-8 mt-12 border-t border-neutral-200">
          <h2 id="museum-videos-heading" className="mb-4 text-lg font-bold text-neutral-900">
            {t('museum.thisVideos')}
          </h2>
          <ShortsRow videos={videos} topic={MUSEUMS_SHORTS_SLUG} followLang={false} />
        </section>
      )}

      {related.length > 0 && (
        <nav aria-label={t('place.otherPlacesAria')} className="pt-8 mt-12 border-t border-neutral-200">
          <h2 className="mb-4 text-lg font-bold text-neutral-900">{t('place.othersOf', { x: cat.plural.toLowerCase() })}</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {related.map((x) => (
              <li key={x.id}>
                <Link href={lp(x.href)} className="block p-4 rounded-xl border transition-colors border-neutral-200 hover:border-[#15803d]">
                  <span className="font-semibold text-neutral-900">{x.title}</span>
                  {x.provinceTitle && <span className="block text-sm text-neutral-500">{x.provinceTitle}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <p className="mt-10">
        <Link href={lp(cfg.base)} className="font-semibold text-[#15803d] hover:underline">
          ← {t('backTo', { x: listLabel })}
        </Link>
      </p>
    </article>
  );
}
