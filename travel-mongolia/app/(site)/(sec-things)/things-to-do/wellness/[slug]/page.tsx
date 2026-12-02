import type { Metadata } from 'next';

import PlaceArticle, { placeArticleMetadata } from '@/components/places/PlaceArticle';
import { WELLNESS_ARTICLE } from '@/lib/placeArticles';
import { productionStaticParams } from '@/lib/navigation';

// Рашаан сувиллын нийтлэл (Contentful `place`, TIC cate8). Жагсаалт: /things-to-do/wellness#sanatorium
export const revalidate = 604800;

const CFG = WELLNESS_ARTICLE;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return placeArticleMetadata((await params).slug, CFG);
}

export default async function Page({ params }: Props) {
  return <PlaceArticle slug={(await params).slug} cfg={CFG} />;
}

// Production-д ISR (lib/navigation.ts), preview-д хүсэлт бүрт (draft харуулна)
export const generateStaticParams = productionStaticParams;
