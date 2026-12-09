import type { MetadataRoute } from 'next';

// Хуудаслан татах туслах нь lib/contentfulAll.ts-д (lib/siteStats.ts, localizedUrls-тэй ижил хөнгөн query, ижил кэш)
import { sitemapEntries } from '@/lib/contentfulAll';
import { ACCOMMODATION_BASE, isDirectoryAccommodation } from '@/lib/accommodation';
import { CULTURE_SECTIONS, type CultureSection } from '@/lib/cultureArticles';
import { emptyPages } from '@/lib/emptyPages';
import { entryKey } from '@/lib/entries';
import { REPORTS_BASE } from '@/lib/internationalReports';
import { isUnpublishedPage, REDIRECTED_PATHS } from '@/lib/navigation';
import { SAMPLE_PREFIX } from '@/lib/localContent';
import { NEWS_BASE } from '@/lib/news';
import { PAGE_META } from '@/lib/pageMeta';
import { articleHref, isArticleSection } from '@/lib/sectionArticles';
import { isThinContent, SITE_URL } from '@/lib/seo';
import { allShorts, isAllIndexable, isTopicIndexable, lastAdded, SHORTS_BASE, shortsHref } from '@/lib/shorts';
import { getShortsTopics } from '@/lib/shortsData';
import { SPECIES_SECTION } from '@/lib/species';
import { lastAddedVideo, VIDEOS_BASE } from '@/lib/videos';
import { getVideos } from '@/lib/videosData';
import { CATEGORY_INFO, type PlaceCategory } from '@/lib/tourismPlaces';
import { localeByCode, localizedPath } from '@/lib/i18n/locales';
import { localizedUrls } from '@/lib/i18n/localizedUrls';

const placeBase = (c: PlaceCategory) => CATEGORY_INFO[c]?.base || '/destination/protected';

// Өдөрт нэг удаа үүсгэнэ (ISR). Өмнө нь force-dynamic байсан (revalidate = 3600 үед 10-15-аас өмнөх
// өгөгдлөөр үлдэж байсан, 2026-10-19). Одоо нийтлэх бүрт webhook /sitemap.xml-ийг revalidatePath хийж,
// Contentful-ын Data Cache-ийг (lib/contentful.ts) хүчингүй болгодог тул шинэ хуудас даруй орно.
// force-dynamic үед bot бүрийн дуудлага ~20 CDA хүсэлт зарцуулж байв (2026-10-21, API хязгаар хэтэрсэн).
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [shortsTopics, videos, empty] = await Promise.all([getShortsTopics(), getVideos(), emptyPages()]);
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
    // Production дээр live биш (draft/planned) болон контентгүй (lib/emptyPages.ts) хуудсыг sitemap-д оруулахгүй.
    // Богино бичлэгийн хэсгийг доор.
    ...Object.keys(PAGE_META)
      .filter((path) => !isUnpublishedPage(path) && !REDIRECTED_PATHS[path] && path !== SHORTS_BASE && !empty.has(path))
      .map((path) => ({
        url: `${SITE_URL}${path}`,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })),
    // Богино бичлэг (lib/shorts.ts): «Бүгд» нийт 10+, сэдэв өөрийн 5+ бичлэгтэй бол. lastmod = playlist-д
    // хамгийн сүүлд нэмэгдсэн бичлэгийн огноо.
    ...[
      ...(isAllIndexable(shortsTopics)
        ? [{ path: SHORTS_BASE, lastModified: lastAdded(allShorts(shortsTopics)), priority: 0.6 }]
        : []),
      ...shortsTopics
        .filter((t) => isTopicIndexable(t))
        .map((t) => ({ path: shortsHref(t.slug), lastModified: lastAdded(t.videos), priority: 0.5 })),
      // «Монголын үзэсгэлэн» (lib/videos.ts): бичлэгтэй (API алдаагүй) үед л
      ...(videos?.length ? [{ path: VIDEOS_BASE, lastModified: lastAddedVideo(videos), priority: 0.6 }] : []),
    ].map(({ path, lastModified, priority }) => ({
      url: `${SITE_URL}${path}`,
      ...(lastModified && { lastModified }),
      changeFrequency: 'weekly' as const,
      priority,
    })),
  ];

  const [places, categories, provinces, recommendations, destinations, stories, soums, historyArticles, tourismPlaces, species, events, cultureArticles, providers] =
    await Promise.all([
      sitemapEntries('heritagePlace'),
      sitemapEntries('heritageCategory'),
      sitemapEntries('province'),
      sitemapEntries('recommendation'),
      sitemapEntries('destination'),
      sitemapEntries('story'),
      sitemapEntries('soum'),
      sitemapEntries('historyArticle'),
      sitemapEntries('place'),
      sitemapEntries('species'),
      sitemapEntries('event'),
      sitemapEntries('cultureArticle'),
      sitemapEntries('localProvider'),
    ]);

  // Сайтын холбоосуудтай ижил хаягийг ашиглана (slug байвал slug, үгүй бол id)
  const dynamicPages: MetadataRoute.Sitemap = [
    // Агуулга нимгэн (noindex) өвийн газрыг оруулахгүй (lib/seo.ts isThinContent)
    ...places.filter((e) => !isThinContent(e.fields.description)).map((e) => ({
      url: `${SITE_URL}/destination/heritage/place/${entryKey(e)}`,
      lastModified: e.sys.updatedAt,
      priority: 0.6,
    })),
    ...categories.map((e) => ({
      url: `${SITE_URL}/destination/heritage/${e.fields.slug || e.sys.id}`,
      lastModified: e.sys.updatedAt,
      priority: 0.6,
    })),
    ...provinces.map((e) => ({
      url: `${SITE_URL}/province/${e.fields.slug || e.sys.id}`,
      lastModified: e.sys.updatedAt,
      priority: 0.7,
    })),
    // Тусдаа хуудастай сумд (бусад нь аймгийн хуудсанд жагсаалтаар)
    ...soums
      .filter((e) => e.fields.ownPage === true && e.fields.province?.fields?.slug)
      .map((e) => ({
        url: `${SITE_URL}/province/${e.fields.province.fields.slug}/${e.fields.slug}`,
        lastModified: e.sys.updatedAt,
        priority: 0.5,
      })),
    // «Монголын түүх»-ийн нийтлэлүүд
    ...historyArticles.map((e) => ({
      url: `${SITE_URL}/about/history/${entryKey(e)}`,
      lastModified: e.sys.updatedAt,
      priority: 0.6,
    })),
    // TIC-ийн газрууд (тусгай хамгаалалттай, музей/театр, рашаан), амьтан/ургамал (тусдаа хуудастай нь).
    // Богино (80 үгээс доош, noindex) болон production дээр нийтлэгдээгүй хэсгийн хуудсыг оруулахгүй.
    ...tourismPlaces
      .filter((e) => !isThinContent(e.fields.body))
      .map((e) => ({ path: `${placeBase(e.fields.category)}/${entryKey(e)}`, e }))
      .concat(
        species
          .filter((e) => e.fields.ownPage === true && !isThinContent(e.fields.body))
          .map((e) => ({ path: `/about/nature/${SPECIES_SECTION[e.fields.group] || 'wildlife'}/${entryKey(e)}`, e }))
      )
      .filter(({ path }) => !isUnpublishedPage(path))
      .map(({ path, e }) => ({ url: `${SITE_URL}${path}`, lastModified: e.sys.updatedAt, priority: 0.5 })),
    // TIC-ийн арга хэмжээ (event) мөн /recommendation/<slug> хаягтай. «[ЖИШЭЭ]» entry production дээр 404
    // (lib/localContent.ts isVisible) тул оруулахгүй; Payload-д entry хэвээр.
    ...[...recommendations, ...events]
      .filter((e) => !String(e.fields.title || '').startsWith(SAMPLE_PREFIX))
      .map((e) => ({
      url: `${SITE_URL}/recommendation/${entryKey(e)}`,
      lastModified: e.sys.updatedAt,
      priority: 0.5,
    })),
    // Хуучин /destination/<id> хаяг slug хаяг руу redirect хийдэг тул sitemap-д slug хаяг
    // Өөр хуудас руу redirect хийдэг нь (REDIRECTED_PATHS, жишээ нь /destination/darkhan-uul) орохгүй
    ...destinations.filter((e) => !REDIRECTED_PATHS[`/destination/${entryKey(e)}`]).map((e) => ({
      url: `${SITE_URL}/destination/${entryKey(e)}`,
      lastModified: e.sys.updatedAt,
      priority: 0.7,
    })),
    // Түүх & өв hub-ийн нийтлэлүүд: зөвшөөрөлтэй, "[ЖИШЭЭ]" биш, /stories live үед
    ...stories
      .filter((e) => e.fields.consentObtained === true && !String(e.fields.title || '').startsWith('[ЖИШЭЭ]'))
      .map((e) => `/stories/${entryKey(e)}`)
      .filter((path) => !isUnpublishedPage(path))
      .map((path) => ({ url: `${SITE_URL}${path}`, priority: 0.6 })),
    // TIC 10-р багц: угсаатан, түүхэн хүмүүс, шашин, зан заншил (хэсэг нь live үед, богиныг оруулахгүй)
    ...cultureArticles
      .filter((e) => CULTURE_SECTIONS[e.fields.section as CultureSection] && !isThinContent(e.fields.body))
      .map((e) => ({ path: `${CULTURE_SECTIONS[e.fields.section as CultureSection].base}/${entryKey(e)}`, e }))
      .filter(({ path }) => !isUnpublishedPage(path))
      .map(({ path, e }) => ({ url: `${SITE_URL}${path}`, lastModified: e.sys.updatedAt, priority: 0.5 })),
    // TIC-ийн зочид буудал, жуулчны бааз (/plan/accommodation/<slug>)
    ...providers
      .filter((e) => isDirectoryAccommodation(e.fields) && !isThinContent(e.fields.story))
      .map((e) => ({ path: `${ACCOMMODATION_BASE}/${entryKey(e)}`, e }))
      .filter(({ path }) => !isUnpublishedPage(path))
      .map(({ path, e }) => ({ url: `${SITE_URL}${path}`, lastModified: e.sys.updatedAt, priority: 0.4 })),
    // TIC-ийн мэдээний архив: богино (noindex) мэдээг оруулахгүй, /stories/news live үед
    ...stories
      .filter((e) => e.fields.topic === 'news' && !isThinContent(e.fields.body))
      .map((e) => ({ path: `${NEWS_BASE}/${entryKey(e)}`, e }))
      .filter(({ path }) => !isUnpublishedPage(path))
      .map(({ path, e }) => ({ url: `${SITE_URL}${path}`, lastModified: e.sys.updatedAt, priority: 0.4 })),
    // Нутгийн Монгол, Хүндэтгэлтэй аялал, Үр өгөөж & түншлэлийн нийтлэл, олон улсын тайлангийн хураангуй
    // (/local/<slug> профайлууд noindex тул орохгүй)
    ...stories
      .filter((e) => isArticleSection(e.fields.topic) || e.fields.topic === 'international')
      .map((e) => ({
        path: isArticleSection(e.fields.topic) ? articleHref(e.fields.topic, entryKey(e)) : `${REPORTS_BASE}/${entryKey(e)}`,
        e,
      }))
      .filter(({ path }) => !isUnpublishedPage(path))
      .map(({ path, e }) => ({ url: `${SITE_URL}${path}`, lastModified: e.sys.updatedAt, priority: 0.5 })),
  ];

  // Орчуулгын хуудсууд (/en/..., 2026-12-01): зөвхөн тухайн хэлээр нийтлэгдсэн (publishedLocales), hreflang-ийн хамт.
  // Дээрх монгол мөрүүд өөрчлөгдөөгүй. /sitemaps/<хэл>.xml-д мөн ижил жагсаалт.
  const translated: MetadataRoute.Sitemap = (await localizedUrls()).flatMap((u) => {
    const languages = {
      mn: `${SITE_URL}${u.path}`,
      ...Object.fromEntries(u.locales.map((c) => [localeByCode(c)?.hreflang || c, `${SITE_URL}${localizedPath(u.path, c)}`])),
      'x-default': `${SITE_URL}${u.path}`,
    };
    return u.locales.map((c) => ({
      url: `${SITE_URL}${localizedPath(u.path, c)}`,
      lastModified: u.lastmod,
      priority: 0.5,
      alternates: { languages },
    }));
  });

  return [...staticPages, ...dynamicPages, ...translated];
}
