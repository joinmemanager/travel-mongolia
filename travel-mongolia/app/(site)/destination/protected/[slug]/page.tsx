import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import React, { cache } from 'react';

import PlaceFacts from '@/components/places/PlaceFacts';
import RichText from '@/components/RichText';
import PlaceTemplate from '@/components/templates/PlaceTemplate';
import { IMAGES } from '@/lib/images';
import { localizeMeta, pageLang, requireTranslation, translatedItems } from '@/lib/i18n/page';
import type { UiKey } from '@/lib/i18n/ui';
import { isPreviewEnv } from '@/lib/navigation';
import { isThinContent, NOINDEX, pageMetadata, richTextToPlain, SITE_URL, truncate } from '@/lib/seo';
import { CATEGORY_INFO, getPlace, getPlacesByCategory, PROTECTED_CATEGORIES } from '@/lib/tourismPlaces';
import { productionStaticParams } from '@/lib/navigation';

// Тусгай хамгаалалттай газрын дэлгэрэнгүй (/destination/protected/<slug>, Contentful `place`, TIC cate2–5).
// Ангиллын жагсаалт: /destination/strictly-protected, /national-parks, /nature-reserves, /natural-monuments.
// Орчуулга: /<хэл>/destination/protected/<slug> (app/(i18n)/[lang]/...) энэ компонентыг хэлээр нь дуудна.
export const revalidate = 604800;

interface Props {
  params: Promise<{ slug: string }>;
}

const loadPlace = cache(async (slug: string) => getPlace(slug, PROTECTED_CATEGORIES));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await loadPlace(slug);
  const { t } = pageLang();
  if (!p) return { title: t('notFound'), robots: { index: false }, alternates: { canonical: null } };
  const meta = pageMetadata({
    title: p.seoTitle || `${p.title} — ${t(`cat.${p.category}` as UiKey)}`,
    description: p.seoDescription || truncate(richTextToPlain(p.body)),
    path: `/destination/protected/${p.slug}`,
    image: p.image?.src,
  });
  const localized = localizeMeta(meta, `/destination/protected/${p.slug}`, p.publishedLocales);
  const out = p.seoTitle ? { ...localized, title: { absolute: p.seoTitle } } : localized;
  // Богино (80 үгээс доош) нийтлэлийг агуулга нэмэгдэх хүртэл хайлтад оруулахгүй
  return isThinContent(p.body) ? { ...out, robots: NOINDEX } : out;
}

export default async function ProtectedPlacePage({ params }: Props) {
  if (isPreviewEnv()) await connection();
  const { slug } = await params;
  const p = await loadPlace(slug);
  if (!p) notFound();
  requireTranslation(p.publishedLocales, `/destination/protected/${p.slug}`);
  const { t, lp } = pageLang();
  const info = CATEGORY_INFO[p.category as keyof typeof CATEGORY_INFO];
  const cat = { ...info, label: t(`cat.${p.category}` as UiKey), plural: t(`cat.${p.category}.pl` as UiKey) };

  // Ижил аймгийн бусад тусгай хамгаалалттай газар, байхгүй бол ижил ангиллынх
  // Орчуулгын хуудсанд орчуулагдаагүй газрыг хасна (кирилл нэр)
  const all = translatedItems((await getPlacesByCategory(PROTECTED_CATEGORIES)).filter((x) => x.id !== p.id), ['provinceTitle']);
  const sameProvince = all.filter((x) => p.provinceId && x.provinceId === p.provinceId);
  const others = (sameProvince.length ? sameProvince : all.filter((x) => x.category === p.category)).slice(0, 3);

  const url = `${SITE_URL}${lp(`/destination/protected/${p.slug}`)}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['TouristAttraction', 'Park'],
    name: p.title,
    description: p.seoDescription,
    image: p.image?.src,
    url,
    address: { '@type': 'PostalAddress', addressRegion: p.provinceTitle, addressCountry: 'MN' },
  };

  return (
    <PlaceTemplate
      media={p.media}
      image={{ src: p.image?.src || IMAGES.whiteHorse.src, alt: p.image?.alt || p.title, credit: p.image?.credit }}
      title={p.title}
      subtitle={[cat.label, p.provinceTitle].filter(Boolean).join(' · ')}
      back={{ href: lp(cat.href), label: cat.plural }}
      analytics={{ content_type: 'protected-area', content_id: p.slug, province: p.provinceTitle || '' }}
      jsonLd={jsonLd}
      aside={<PlaceFacts place={p} />}
      nearby={{
        title: sameProvince.length ? t('place.otherProtectedIn', { x: p.provinceTitle || '' }) : t('place.othersOf', { x: cat.plural.toLowerCase() }),
        places: others.map((x) => ({ id: x.id, href: lp(x.href), title: x.title, region: x.provinceTitle, image: x.image && { src: x.image.src, alt: x.image.alt } })),
      }}
      links={[
        { label: cat.plural, href: lp(cat.href) },
        { label: t('place.protectedList'), href: lp('/destination/protected') },
        ...(p.provinceSlug ? [{ label: p.provinceTitle || '', href: lp(`/province/${p.provinceSlug}`) }] : []),
      ]}
    >
      <div className="text-neutral-700">
        <RichText document={p.body} withAd />
      </div>
    </PlaceTemplate>
  );
}

// Production-д ISR (lib/navigation.ts), preview-д хүсэлт бүрт (draft харуулна)
export const generateStaticParams = productionStaticParams;
