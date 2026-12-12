import type { ComponentProps } from 'react';

import { emptyPages } from '@/lib/emptyPages';
import { withoutEmptyPages } from '@/lib/navCounts';

import Footer from './Footer';

// Server wrapper (SiteNavbar-тэй адил): контентгүй хуудсуудыг (lib/emptyPages.ts, жишээ нь «Туршлагууд» →
// /local/experiences) footer-ийн баганаас хасаад client Footer-т дамжуулна. Контент нэмэгдмэгц буцаж гарна.
// app/(site)/layout.tsx, app/(i18n)/[lang]/layout.tsx хоёулаа үүнийг ашиглана.
export default async function SiteFooter({ groups, ...rest }: ComponentProps<typeof Footer>) {
  return <Footer groups={withoutEmptyPages(groups, await emptyPages())} {...rest} />;
}
