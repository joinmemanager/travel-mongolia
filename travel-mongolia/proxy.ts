// Next 16 proxy (хуучин middleware):
// 1) /admin: payload-totp-ийн admin provider одоогийн замыг серверт мэдэхийн тулд `x-pathname` request header хэрэгтэй
//    (эс бөгөөс 2FA хуудас руу үүрд redirect хийнэ). Хэрэглэгчийн илгээсэн x-pathname-ийг дарж бичнэ.
// 2) /en, /zh, /ru, /ko, /ja (2026-12-02): орчуулгын route-гүй хаяг (нүүр, аймаг, түүх, соёл, амьтан, буудал, мэдээ г.м.)
//    → монгол хувилбар руу 307 (lib/i18n/page.ts requireTranslation-тэй ижил дүрэм). Хуудсаар биш энд хийснээр layout
//    (цэс, footer-ийн статистик) render хийгдэхгүй. Орчуулгын route (LOCALIZED_ROUTES) хэвээр app/(i18n)/[lang] руу.
// Бусад сайтын хуудсуудад огт ажиллахгүй (matcher).
import { NextResponse, type NextRequest } from 'next/server';

import { LOCALIZED_ROUTES, splitLocalePath } from '@/lib/i18n/locales';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const headers = new Headers(request.headers);
    headers.set('x-pathname', pathname);
    return NextResponse.next({ request: { headers } });
  }
  const { code, path } = splitLocalePath(pathname);
  if (code !== 'mn' && (path === '/' || !LOCALIZED_ROUTES.some((r) => r.test(path)))) {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = search;
    return NextResponse.redirect(url, 307);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/(en|zh|ru|ko|ja)', '/(en|zh|ru|ko|ja)/:path*'],
};
