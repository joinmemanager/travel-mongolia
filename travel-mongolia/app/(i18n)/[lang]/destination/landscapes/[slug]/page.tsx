import type { Metadata } from 'next';

import Page, { generateMetadata as siteMetadata } from '@/app/(site)/destination/landscapes/[slug]/page';
import { enterLocale } from '@/lib/i18n/page';
import { productionStaticParams } from '@/lib/navigation';

// /<хэл>/destination/landscapes/<slug>: монгол хуудасны компонентыг тухайн хэлээр (2026-12-01). Орчуулга нийтлэгдээгүй бол монгол хувилбар
// руу 307 (lib/i18n/page.ts requireTranslation), танихгүй хэл 404.
export const revalidate = 604800;

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await enterLocale(params);
  return siteMetadata({ params: Promise.resolve(p) });
}

export default async function LocalizedPage({ params }: Props) {
  const p = await enterLocale(params);
  return Page({ params: Promise.resolve(p) });
}

export const generateStaticParams = productionStaticParams;
