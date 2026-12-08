'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useState } from 'react';

import { Ui } from '@/components/i18n/Ui';
import { useNativeLang } from '@/components/useSiteLang';
import { adLive, pickAd, type AdPlacement, type AdsData } from '@/lib/adsConfig';

// Сурталчилгааны баннер (docs/admin/banner.md). Өгөгдлийг layout (сервер, lib/ads.ts) AdsProvider-оор өгнө;
// байрлал бүрийн <AdSlot> хуудасны хаяг (usePathname — SSR-д ч зөв), огноогоор нэг баннер сонгоно.
//  - Баннер байхгүй / байрлал унтраалттай → null: зай үлдэхгүй.
//  - Байр нь server HTML-д aspect-ratio-гоор нөөцлөгдсөн (CLS 0): зураг ачаалагдахаас өмнө хэмжээ тогтсон.
//  - Сонголт SSR-ийн цаг (renderedAt)-аар → hydration таарна. Mount-ийн дараа хугацаа нь дууссан бол л нууна
//    (шинээр эхэлсэн баннерыг хуудас дахин үүсэхэд л гаргана: гэнэт гарч ирж layout түлхэхгүй).
//  - Дарахад GA4 event ad_click (ad_name, ad_placement): layout-ийн GA tag-ийн gtag/dataLayer-ийг л ашиглана.

type Ctx = { data: AdsData; renderedAt: number } | null;
const AdsContext = createContext<Ctx>(null);

export function AdsProvider({ data, renderedAt, children }: { data: AdsData | null; renderedAt: number; children: React.ReactNode }) {
  return <AdsContext.Provider value={data ? { data, renderedAt } : null}>{children}</AdsContext.Provider>;
}

// Утас / компьютерийн зааг (Tailwind md)
const MOBILE_MAX = 767;
// «Текстийн дунд» (wide) баннерын компьютер дээрх хамгийн өргөн бичвэрийн багана (CSS px; 2026-12-08 хэмжсэн:
// сумын хуудас 816, нийтлэл 768, аймаг 748 (картын өргөн, province/[id]/page.tsx @container) — docs/admin/banner.md)
const WIDE_COLUMN_MAX = 816;

function trackClick(name: string, placement: AdPlacement) {
  const w = window as any;
  const params = { ad_name: name, ad_placement: placement };
  if (typeof w.gtag === 'function') w.gtag('event', 'ad_click', params);
  else {
    // GA tag ачаалагдаагүй үед ч gtag()-тай ижил хэлбэрээр (arguments) dataLayer-т
    w.dataLayer = w.dataLayer || [];
    (function gtag(..._args: any[]) {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer.push(arguments);
    })('event', 'ad_click', params);
  }
}

// frame: баннер байгаа үед л гарах гаднах хүрээ (зай, дэвсгэр) — баннергүй үед хүрээ ч үлдэхгүй.
// overlayFrame: Navbar тунгалаг/fixed байдаг хуудсанд (нүүр «/», Navbar.tsx OVERLAY_PATHS) frame-ийн оронд.
export default function AdSlot({
  placement,
  className = '',
  frame,
  overlayFrame,
}: {
  placement: AdPlacement;
  className?: string;
  frame?: string;
  overlayFrame?: string;
}) {
  const ctx = useContext(AdsContext);
  const pathname = usePathname() || '/';
  const lang = useNativeLang() || 'mn';
  const ad = ctx ? pickAd(ctx.data, placement, pathname, ctx.renderedAt) : null;
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (ad && !adLive(ad, Date.now())) setExpired(true);
  }, [ad]);

  if (!ctx || !ad || expired) return null;
  const s = ctx.data.settings[placement];
  const [dw, dh] = s.desktop;
  const mobile = s.mobile;
  const eager = placement === 'header-below';
  const alt = ad.alt[lang] || ad.alt.en || ad.alt.mn || ad.name;
  const mobileImg = ad.mobile || ad.desktop;
  // Хэмжээг CSS хувьсагчаар: утсанд --ad-mw/--ad-mr, md-ээс дээш компьютерийн хэмжээ (globals.css .ad-box).
  // wide («Текстийн дунд»): өргөн = бичвэрийн багана (100%), тохиргооны тоо нь зөвхөн харьцаа (.ad-slot--wide).
  const wide = s.wide;
  const vars = {
    '--ad-dw': `${dw}px`,
    '--ad-dr': `${dw} / ${dh}`,
    '--ad-mw': `${mobile ? mobile[0] : dw}px`,
    '--ad-mr': mobile ? `${mobile[0]} / ${mobile[1]}` : `${dw} / ${dh}`,
  } as React.CSSProperties;
  // Зургийн татах өргөн: wide бол баганын өргөн (утсанд дэлгэц, компьютерт бичвэрийн багана ≤ WIDE_COLUMN_MAX)
  const mobileSizes = wide ? '100vw' : `${mobile ? mobile[0] : dw}px`;
  const desktopSizes = wide ? `${WIDE_COLUMN_MAX}px` : `${dw}px`;

  const slot = (
    <aside
      data-ad-slot={placement}
      className={`ad-slot ${wide ? 'ad-slot--wide' : ''} ${placement === 'sidebar' || !mobile ? 'max-md:hidden' : ''} ${className}`}
      style={vars}
    >
      {/* Шошго зөвхөн баннерын «Шошго харуулах» (showLabel) асаалттай үед */}
      {ad.showLabel && (
        <Ui k="ad.label" className="block h-4 mb-1 text-[11px] leading-4 tracking-wide uppercase text-neutral-400" />
      )}
      <a
        href={ad.href}
        target="_blank"
        rel="sponsored noopener"
        onClick={() => trackClick(ad.name, placement)}
        className={`ad-box block overflow-hidden ${wide ? 'rounded-2xl bg-neutral-900' : 'rounded-lg bg-neutral-100'}`}
      >
        <picture className="block w-full h-full">
          {mobile && (
            <source
              media={`(max-width: ${MOBILE_MAX}px)`}
              srcSet={mobileImg.srcSet || mobileImg.src}
              sizes={mobileSizes}
            />
          )}
          <img
            src={ad.desktop.src}
            srcSet={ad.desktop.srcSet}
            sizes={`(max-width: ${MOBILE_MAX}px) ${mobileSizes}, ${desktopSizes}`}
            alt={alt}
            width={dw}
            height={dh}
            loading={eager ? undefined : 'lazy'}
            decoding="async"
            className="block w-full h-full object-cover"
          />
        </picture>
      </a>
    </aside>
  );
  const wrap = pathname === '/' && overlayFrame ? overlayFrame : frame;
  // data-ad-frame: эцэг нь бичвэрийг нарийсгадаг үед (аймгийн хуудас 70ch) баннерыг тэр хязгаараас чөлөөлөх тэмдэг
  return wrap ? <div data-ad-frame="" className={wrap}>{slot}</div> : slot;
}
