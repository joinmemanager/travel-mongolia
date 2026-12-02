import { rethrowOutage } from '@/lib/contentful';
import { localeByCode, localeByPrefix, localizedPath } from '@/lib/i18n/locales';
import { localizedUrls, type LocalizedUrl } from '@/lib/i18n/localizedUrls';
import { SITE_URL } from '@/lib/seo';

// Хэл бүрийн sitemap: /sitemaps/en.xml, /sitemaps/zh.xml … (robots.txt-д жагсаасан). Зөвхөн тухайн хэлээр
// НИЙТЛЭГДСЭН (publishedLocales) хуудсууд, hreflang-ийн хамт. Үндсэн /sitemap.xml (монгол) өөрчлөгдөөгүй.
// [lang] хувилбартай route-ууд: lib/i18n/localizedUrls.ts (сум, өвийн газар, газар, destination).
export const revalidate = 86400;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const m = (await params).file.match(/^([a-z]{2})\.xml$/);
  const l = m && localeByPrefix(m[1]);
  if (!l) return new Response('Not found', { status: 404 });

  let urls: LocalizedUrl[] = [];
  try {
    urls = (await localizedUrls()).filter((u) => u.locales.includes(l.code));
  } catch (err) {
    rethrowOutage(err);
    console.error(`Sitemap ${l.code}:`, err);
  }

  const body = urls
    .map((u) => {
      const alts = [
        `<xhtml:link rel="alternate" hreflang="mn" href="${esc(SITE_URL + u.path)}"/>`,
        ...u.locales.map((c) => `<xhtml:link rel="alternate" hreflang="${localeByCode(c)?.hreflang || c}" href="${esc(SITE_URL + localizedPath(u.path, c))}"/>`),
        `<xhtml:link rel="alternate" hreflang="x-default" href="${esc(SITE_URL + u.path)}"/>`,
      ].join('');
      return `<url><loc>${esc(SITE_URL + localizedPath(u.path, l.code))}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}${alts}</url>`;
    })
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
}
