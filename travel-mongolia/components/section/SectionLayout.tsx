import React from 'react';

import { isPreviewEnv, liveHref } from '@/lib/navigation';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { ui, type UiKey } from '@/lib/i18n/ui';
import { getSection, sectionRows, sectionTitle } from '@/lib/sections';

import { SectionFiltersProvider } from './SectionFilters';
import SectionHero from './SectionHero';
import SectionPageHeader from './SectionPageHeader';
import SectionSidebar from './SectionSidebar';

// Хэсгийн хуудасны хүрээ (docs/plan/section-layout.md). Route group-ийн layout.tsx-ээс дуудна:
//   app/(sec-about)/layout.tsx → <SectionLayout sectionId="about">{children}</SectionLayout>
// Нэг group доторх хуудас хооронд шилжихэд hero, жагсаалт байрандаа үлдэж зөвхөн children солигдоно.
export default function SectionLayout({
  sectionId,
  locale = DEFAULT_LOCALE,
  children,
}: {
  sectionId: string;
  // app/(i18n)/[lang]/... : hero-гийн гарчиг, kicker, intro толиос (section.<id>.title|kicker|intro)
  locale?: string;
  children: React.ReactNode;
}) {
  const section = getSection(sectionId);
  const tr = locale === DEFAULT_LOCALE ? null : ui(locale);
  const key = (k: string) => `section.${sectionId}.${k}` as UiKey;
  const title = tr ? tr(key('title')) : sectionTitle(section);
  // Production дээр нийтлэгдээгүй мөрийг нууна. Preview дээр planned (хуудасгүй) мөрөөс бусад нь харагдана.
  const rows = sectionRows(section).filter((r) =>
    isPreviewEnv() ? r.status !== 'planned' : liveHref(r.href)
  );

  return (
    <main className="w-full bg-white text-neutral-900 pb-36 font-sans selection:bg-[#15803d] selection:text-white">
      <SectionHero
        baseHref={section.baseHref}
        image={section.hero.image}
        kicker={tr ? tr(key('kicker')) : section.hero.kicker}
        title={tr ? title : section.heroTitle || title}
        intro={tr ? tr(key('intro')) : section.hero.intro}
      />

      {/* Шүүлтүүрийг хуудас бүртгэж, жагсаалт харуулна (SectionFilters) */}
      <SectionFiltersProvider>
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:flex lg:gap-12 lg:items-start lg:pt-12">
        <SectionSidebar rows={rows} contentId="section-content" />
        {/* Доторх anchor-ууд дээд цэс (утсан дээр мөн наалддаг товчнууд)-ны ард орохгүй */}
        <div
          id="section-content"
          className="flex-1 min-w-0 [&_[id]]:scroll-mt-[calc(var(--nav-h)+7rem)] lg:[&_[id]]:scroll-mt-[calc(var(--nav-h)+1.5rem)]"
        >
          <SectionPageHeader
            baseHref={section.baseHref}
            sectionTitle={title}
            parentCrumb={section.parentCrumb}
            rows={rows}
          />
          {children}
        </div>
      </div>
      </SectionFiltersProvider>
    </main>
  );
}
