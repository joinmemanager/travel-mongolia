import { AdsProvider } from '@/components/ads/AdSlot';
import { getAdsData } from '@/lib/ads';

// Layout-д (app/(site)/layout.tsx, app/(i18n)/[lang]/layout.tsx): баннерын өгөгдлийг серверт уншаад доторх
// <AdSlot>-уудад өгнө. renderedAt: баннер сонгох цаг (SSR ба hydration ижил үр дүн өгөхийн тулд).
export default async function AdsRoot({ children }: { children: React.ReactNode }) {
  const data = await getAdsData();
  return (
    <AdsProvider data={data} renderedAt={Date.now()}>
      {children}
    </AdsProvider>
  );
}
