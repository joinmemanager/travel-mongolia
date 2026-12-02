import SectionLayout from '@/components/section/SectionLayout';
import { enterLocale } from '@/lib/i18n/page';
import { getRequestLocale } from '@/lib/i18n/requestLocale';

// /<хэл>/things-to-do/{museums,wellness}/<slug>: монгол (site)/(sec-things) layout-тэй ижил hero + «Сэдвийн жагсаалт»,
// hero-гийн бичвэр тухайн хэлээр (lib/i18n/ui.ts section.things.*). Жагсаалтын мөрүүд орчуулгагүй тул монгол хуудас руу.
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  await enterLocale(params);
  return (
    <SectionLayout sectionId="things" locale={getRequestLocale()}>
      {children}
    </SectionLayout>
  );
}
