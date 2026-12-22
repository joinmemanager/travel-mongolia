import { emptyPages } from '@/lib/emptyPages';
import { navCounts, withNavCounts } from '@/lib/navCounts';
import type { NavSection } from '@/lib/navigation';

import Navbar from './Navbar';

// Server wrapper: цэсний «Бүгдийг үзэх (N)»-ийн бодит тоог (lib/navCounts.ts) бөглөж, контентгүй хуудсуудыг
// (lib/emptyPages.ts) хасаад client Navbar-т дамжуулна. app/(site)/layout.tsx, app/(i18n)/[lang]/layout.tsx хоёулаа үүнийг ашиглана.
export default async function SiteNavbar({ sections }: { sections: NavSection[] }) {
  const [counts, empty] = await Promise.all([navCounts(), emptyPages()]);
  return <Navbar sections={withNavCounts(sections, counts, empty)} />;
}
