// Кэш (ISR) өдөрт нэг: Contentful-д Publish/Unpublish хийхэд /api/revalidate (webhook) шууд шинэчилнэ
export const revalidate = 604800;

import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import React, { cache } from 'react';

import { GuidanceBlock, PlaceEsgBlocks } from '@/components/templates/DetailBlocks';
import PlaceFacts from '@/components/places/PlaceFacts';
import RichText from '@/components/RichText';
import RelatedBookings from '@/components/templates/RelatedBookings';
import PlaceTemplate from '@/components/templates/PlaceTemplate';
import { entryKey, getEntryBySlugOrId } from '@/lib/entries';
import { getDestinationCards } from '@/lib/places';
import { getGuidanceFor } from '@/lib/localContent';
import { getRelatedItems, linkIds } from '@/lib/related';
import { pageMetadata, richTextToPlain, truncate } from '@/lib/seo';
import { photoSrc } from '@/lib/images';
import { mergedPlaceFacts } from '@/lib/tourismPlaces';
import { rlwOf } from '@/lib/readListenWatch';
import { productionStaticParams } from '@/lib/navigation';
import { localizeMeta, pageLang, publishedLocalesOf, requireTranslation, translatedItems } from '@/lib/i18n/page';

interface Props {
  params: Promise<{ id: string }>;
}

// Орчуулга: /<хэл>/destination/<slug> (app/(i18n)/[lang]/...) энэ компонентыг хэлээр нь дуудна.
// 'destination' төрлийн entry-г slug-аар (хуучин холбоосод ID-аар) татна.
// generateMetadata болон хуудас хоёулаа ашиглах тул нэг л удаа татна.
const getDestination = cache(async (param: string) => getEntryBySlugOrId('destination', param));

function getImageUrl(fields: any): string | undefined {
  const url = (fields.image || fields.coverImage)?.fields?.file?.url;
  if (!url) return undefined;
  return url.startsWith('//') ? `https:${url}` : url;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const found = await getDestination(id);
  const { t } = pageLang();
  if (!found) return { title: t('notFound'), robots: { index: false } };
  const destination = found.entry;

  const fields = destination.fields as any;
  const meta = pageMetadata({
    title: fields.title,
    description: fields.seoDescription || truncate(
      richTextToPlain(fields.description) ||
        fields.subtitle ||
        t('place.destinationDescFallback', { x: fields.title })
    ),
    path: `/destination/${entryKey(destination)}`,
    image: getImageUrl(fields),
  });
  return localizeMeta(meta, `/destination/${entryKey(destination)}`, publishedLocalesOf(destination));
}

export default async function DestinationDetailPage({ params }: Props) {
  const { id } = await params;
  const found = await getDestination(id);

  if (!found) {
    notFound();
  }
  const destination = found.entry;
  // Хуучин ID хаягаар орж ирвэл slug хаяг руу байнгын redirect
  if (found.matchedBy === 'id' && entryKey(destination) !== id) {
    permanentRedirect(pageLang().lp(`/destination/${entryKey(destination)}`));
  }
  requireTranslation(publishedLocalesOf(destination), `/destination/${entryKey(destination)}`);
  // Орчуулгын хуудсанд CMS-ийн монгол хэсгүүдийг (захиалга, хэрхэн зөв аялах, ESG) харуулахгүй — орчуулагдаагүй
  const { t, lp, isMn } = pageLang();

  const fields = destination.fields as any;
  const imageUrl =
    getImageUrl(fields) ||
    photoSrc('whiteHorse', 1600);

  // Ихэнх газар координатгүй тул зайгаар эрэмбэлэхгүй: "Бусад газрууд"
  const others = translatedItems(await getDestinationCards(), ['region']).filter((p) => p.id !== destination.sys.id).slice(0, 3).map((x) => ({ ...x, href: lp(x.href) }));

  // Холбоотой аялал, туршлага, үйлчилгээ: related_* талбар, байхгүй бол ижил аймаг
  const placeFields: any = found.entry.fields || {};
  const related = !isMn ? [] : await getRelatedItems({
    experienceIds: linkIds(placeFields.relatedExperience),
    providerIds: linkIds(placeFields.relatedProvider),
    productIds: linkIds(placeFields.relatedProduct),
    provinceText: placeFields.province,
  });

  // Хэрхэн зөв аялах (visitorGuidance)
  const guidance = isMn ? await getGuidanceFor(destination.sys.id) : [];
  // TIC-ээс нэгтгэсэн тусгай хамгаалалттай газар: ангилал, аймгийн холбоос
  const facts = mergedPlaceFacts(destination, 'destination');

  return (
    <PlaceTemplate
      image={{ src: imageUrl, alt: fields.title || 'Destination' }}
      title={fields.title || 'Destination'}
      media={rlwOf(fields)}
      back={{ href: '/#highlights', label: t('place.backHome') }}
      analytics={{ content_type: 'destination', content_id: entryKey(destination), province: placeFields.province || '' }}
      bookings={isMn ? <RelatedBookings items={related} campaign="destination" contentId={entryKey(destination)} /> : undefined}
      nearby={{ title: t('place.others'), places: others }}
      aside={facts ? <PlaceFacts place={facts} /> : undefined}
      links={[
        { label: t('destinations'), href: lp('/destination/region') },
        { label: t('place.heritageList'), href: lp('/destination/heritage') },
        { label: t('nav.map'), href: lp('/destination/map') },
      ]}
    >
      <div className="text-neutral-800">
        {fields.description ? (
          <RichText document={fields.description} withAd />
        ) : (
          <p className="text-base sm:text-lg text-neutral-500 italic">
            {t('place.moreSoon')}
          </p>
        )}
      </div>
      {isMn && <PlaceEsgBlocks fields={(found.entry as any).fields} />}
      <GuidanceBlock items={guidance} />
    </PlaceTemplate>
  );
}

// Production-д ISR (lib/navigation.ts), preview-д хүсэлт бүрт (draft харуулна)
export const generateStaticParams = productionStaticParams;
