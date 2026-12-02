import type { Metadata } from 'next';

import PlaceArticle, { placeArticleMetadata } from '@/components/places/PlaceArticle';
import { enterLocale } from '@/lib/i18n/page';
import { productionStaticParams } from '@/lib/navigation';
import { WELLNESS_ARTICLE as CFG } from '@/lib/placeArticles';

// /<хэл>/things-to-do/wellness/<slug>: монгол хуудасны компонентыг тухайн хэлээр (2026-12-01). Орчуулга нийтлэгдээгүй
// бол монгол хувилбар руу 307, танихгүй хэл 404.
export const revalidate = 604800;

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await enterLocale(params);
  return placeArticleMetadata(slug, CFG);
}

export default async function LocalizedPage({ params }: Props) {
  const { slug } = await enterLocale(params);
  return <PlaceArticle slug={slug} cfg={CFG} />;
}

export const generateStaticParams = productionStaticParams;
