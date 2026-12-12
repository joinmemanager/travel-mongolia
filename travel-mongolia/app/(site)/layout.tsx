// Хуудсуудыг 7 хоногт нэг дахин үүсгэнэ (ISR, Contentful-ын сарын API хязгаарыг хэмнэнэ; өгөгдөл нь lib/contentful.ts-ийн Data Cache-д).
// Contentful-д Publish/Unpublish хийхэд webhook → /api/revalidate тухайн хуудсыг шууд шинэчилнэ.
// URL-ийн ?cat= зэргийг client талд уншдаг хуудсууд өөрсдийн layout-д force-dynamic-тай (docs/plan/performance.md).
export const revalidate = 604800;

import './globals.css';

import { GoogleAnalytics } from '@next/third-parties/google';
import type { Metadata } from 'next';
import Script from 'next/script';

import AdSlot from '@/components/ads/AdSlot';
import AdsRoot from '@/components/ads/AdsRoot';
import SiteFooter from '@/components/SiteFooter';
import SiteStatsSection from '@/components/SiteStatsSection';
import { siteFont } from '@/lib/fonts';
import {
  ABOUT_US_HREF,
  FOOTER_LEGAL,
  FOOTER_NAVIGATION,
  MAIN_NAVIGATION,
  isPreviewEnv,
  liveHref,
  visibleItems,
  visibleSections,
} from '@/lib/navigation';
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/seo';

import { LanguageProvider } from '@/components/LanguageContext';
import SiteNavbar from '@/components/SiteNavbar';

// Брэндийн нэрийг латинаар тайлбарт оруулна (Google-д «Travel Hub Mongolia» гэж хайхад таних)
const siteDescription =
  'Travel Hub Mongolia: Монголд аялах бүх мэдээлэл нэг дор. Үзэх газрууд, нүүдэлчин соёл, баяр наадам, аяллын маршрут, байрлах газар, аяллын зөвлөгөө.';

// Брэндийн өөр бичлэгүүд (JSON-LD alternateName)
const SITE_ALT_NAMES = ['TravelHub Mongolia', 'Трэвэл Хаб Монголиа'];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Монголд аялах гарын авлага`,
    template: `%s | ${SITE_NAME}`,
  },
  description: siteDescription,
  applicationName: SITE_NAME,
  alternates: { canonical: '/' },
  openGraph: {
    siteName: SITE_NAME,
    locale: 'mn_MN',
    type: 'website',
    url: '/',
    title: `${SITE_NAME} | Монголд аялах гарын авлага`,
    description: siteDescription,
    images: [{ url: DEFAULT_OG_IMAGE }],
  },
  twitter: {
    card: 'summary_large_image',
    images: [DEFAULT_OG_IMAGE],
  },
  robots: { index: true, follow: true },
  // Google Search Console-д сайтын эзэмшлийг баталгаажуулах
  verification: {
    google: 'zRrRNy93t2vrJ0mbrdKRgk-zHX0UZazj7BHcjprmSnI',
  },
};

// Google-д сайтын нэрийг таниулах бүтэцтэй өгөгдөл
const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: SITE_ALT_NAMES,
  url: `${SITE_URL}/`,
  inLanguage: 'mn',
  description: siteDescription,
  publisher: { '@id': `${SITE_URL}/#organization` },
};

// Байгууллагын мэдээлэл (Google-ийн лого, сошиал холбоос). sameAs нь Footer-ийн сошиал холбоосуудтай ижил.
const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: SITE_ALT_NAMES,
  url: `${SITE_URL}/`,
  logo: {
    '@type': 'ImageObject',
    url: `${SITE_URL}/brand/logo-color-trim.png`,
  },
  sameAs: [
    'https://www.facebook.com/profile.php?id=61592368934535',
    'https://www.instagram.com/travelhubmongolia/',
    'https://www.youtube.com/@TravelHubMongolia',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Production дээр зөвхөн live цэсийг харуулах. Preview дээр бүгд ("Ноорог", "Тун удахгүй" тэмдэгтэй)
  const preview = isPreviewEnv();

  return (
    <html lang="mn" className={siteFont.variable}>
      <body className="font-sans bg-white text-neutral-900 antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <LanguageProvider>
          {/* Сурталчилгааны баннер (components/ads): өгөгдөл AdsRoot-оос, байрлал бүр <AdSlot> */}
          <AdsRoot>
          {/* Дээд талын үндсэн цэс */}
          <SiteNavbar sections={visibleSections(MAIN_NAVIGATION, preview)} />
          <AdSlot placement="header-below" frame="px-4 pt-4" overlayFrame="px-4 pt-[calc(var(--nav-h)+1rem)] pb-4 bg-neutral-900" />
          {children}
          <AdSlot placement="footer-above" frame="px-4 py-10" />
          {/* Footer-ийн дээрх статистик: зочид (GA4) ба агуулгын тоо (components/SiteStats.tsx) */}
          <SiteStatsSection />
          <SiteFooter
            groups={visibleSections(
              // Footer цэс v2-оос өмнөхтэй ижил: «Төлөвлөх & захиалах» багана FOOTER_NAVIGATION-д шилжсэн
              FOOTER_NAVIGATION,
              preview
            )}
            legal={visibleItems(FOOTER_LEGAL, preview)}
            // SHOW_ABOUT_US (lib/navigation.ts) false үед production дээр undefined → холбоос нуугдана
            aboutHref={liveHref(ABOUT_US_HREF)}
          />
          </AdsRoot>
        </LanguageProvider>

        {/* Google Translate-ийн илүүдэл баннерыг нуух тусгай загвар */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
              .goog-te-banner-frame.skiptranslate { display: none !important; }
              body { top: 0px !important; }
              #google_translate_element { display: none; }
              .goog-tooltip { display: none !important; }
              .goog-tooltip:hover { display: none !important; }
              .goog-text-highlight { background-color: transparent !important; border: none !important; box-shadow: none !important; }
            `,
          }}
        />

        {/* Нууц элемент */}
        <div id="google_translate_element"></div>

        {/* Бүх сайтыг сонгосон хэл рүү шууд орчуулах хөдөлгүүр */}
        <Script
          id="google-translate-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              function googleTranslateElementInit() {
                new google.translate.TranslateElement({
                  pageLanguage: 'mn',
                  includedLanguages: 'mn,en,zh-CN,ru,ko,ja',
                  autoDisplay: false
                }, 'google_translate_element');
              }
            `,
          }}
        />
        <Script
          src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          strategy="afterInteractive"
        />
      </body>
      {/* Google Analytics 4: root layout-д нэг л удаа ачаалагдана */}
      <GoogleAnalytics gaId="G-PBZBEDW93X" />
    </html>
  );
}
