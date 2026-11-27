'use client';

import Image from 'next/image';
import Link from 'next/link';

import type { NavItem, NavSection } from '@/lib/navigation';

import Analytics from './Analytics';
import NavItemLink from './NavItemLink';
import { uiModeOf, uiTextAttrs, useSiteLang } from './useSiteLang';

// Баганын холбоосууд lib/navigation.ts-ийн FOOTER_NAVIGATION, FOOTER_LEGAL-аас ирнэ
export default function Footer({
  groups,
  legal,
  aboutHref,
}: {
  groups: NavSection[];
  legal: NavItem[];
  aboutHref?: string;
}) {
  // UI бичвэрийн дүрэм: useSiteLang.ts-ийн uiTextAttrs (MN → монгол, EN → англи translate=no, бусад → англи lang=en)
  const uiMode = uiModeOf(useSiteLang());
  const isEnglish = uiMode === 'en';
  const useEn = uiMode !== 'mn';
  const attrs = uiTextAttrs(uiMode);
  const L = (x: { mn: string; en: string }) => (
    <span key={uiMode} {...attrs}>
      {useEn ? x.en : x.mn}
    </span>
  );
  const badgeClass =
    'ml-2 py-0.5 px-1.5 text-[10px] font-bold rounded-full';

  return (
    <footer className="pt-16 pb-12 text-white bg-[#1a1a1a] border-t border-neutral-800">
      {/* GA4 контентын хэмжилт (docs/analytics.md). Харагдах зүйлгүй. */}
      <Analytics />
      <div className="px-6 mx-auto max-w-7xl sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-10 pb-12 border-b border-neutral-800 md:grid-cols-2 lg:grid-cols-6">
          {/* 1-р багана: Лого, танилцуулга & Сошиал холбоосууд */}
          <div className="space-y-5 lg:col-span-2">
            <Link href="/" className="inline-block">
              <Image
                src="/brand/logo-white-trim.png"
                alt="Travel Hub Mongolia"
                width={976}
                height={274}
                sizes="180px"
                className="w-auto h-11"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-neutral-400">
              Монгол орны онгон дагшин байгаль, нүүдэлчдийн олон зуун жилийн
              баялаг өв соёл, хязгааргүй уудам тал нутгийн аяллыг албан ёсны
              мэдээллээр хүргэж байна.
            </p>

            {/* «Бидний тухай →»: layout liveHref-ээр дамжуулна (SHOW_ABOUT_US false үед production дээр undefined) */}
            {aboutHref && (
              <Link
                href={aboutHref}
                className="inline-block text-xs font-semibold tracking-wider text-neutral-400 uppercase hover:text-white transition-colors"
              >
                {L({ mn: 'Бидний тухай', en: 'About us' })}
                <span aria-hidden="true"> →</span>
              </Link>
            )}

            {/* Сошиал сувгууд */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                Биднийг дагаарай
              </span>
              <div className="flex gap-3 items-center">
                {/* Facebook */}
                <a
                  href="https://www.facebook.com/profile.php?id=61592368934535"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex justify-center items-center w-9 h-9 text-neutral-300 hover:text-white bg-neutral-900 hover:bg-[#15803d] rounded-full border border-neutral-700 hover:border-[#15803d] transition-all"
                  aria-label="Facebook"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                </a>

                {/* Instagram */}
                <a
                  href="https://www.instagram.com/travelhubmongolia/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex justify-center items-center w-9 h-9 text-neutral-300 hover:text-white bg-neutral-900 hover:bg-[#15803d] rounded-full border border-neutral-700 hover:border-[#15803d] transition-all"
                  aria-label="Instagram"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>

                {/* YouTube */}
                <a
                  href="https://www.youtube.com/@TravelHubMongolia"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex justify-center items-center w-9 h-9 text-neutral-300 hover:text-white bg-neutral-900 hover:bg-[#15803d] rounded-full border border-neutral-700 hover:border-[#15803d] transition-all"
                  aria-label="YouTube"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* 2–4-р багана: Төлөвлөх & захиалах, Бүс нутаг, Хэрэгцээт мэдээлэл */}
          {groups.map((group) => (
            <div key={group.id} className="space-y-4">
              <h4 className="text-sm font-bold tracking-wider text-neutral-200 uppercase">
                {L(group)}
              </h4>
              <ul className="space-y-2.5 text-sm text-neutral-400">
                {group.items.map((item) => (
                  <li key={`${item.href}-${item.mn}`}>
                    <NavItemLink
                      item={item}
                      english={isEnglish}
                      className="hover:text-white transition-colors"
                      badgeClassName={badgeClass}
                      tone="dark"
                    >
                      {L(item)}
                    </NavItemLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* 4-р багана: Холбоо барих мэдээлэл */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold tracking-wider text-neutral-200 uppercase">
              Холбоо барих
            </h4>
            <div className="space-y-3 text-sm text-neutral-400">
              {/* Имэйл */}
              <div className="flex gap-2.5 items-start">
                <span className="mt-0.5 text-[#15803d]">✉</span>
                <a
                  href="mailto:contact@joinme.mn"
                  className="hover:text-white transition-colors"
                >
                  contact@joinme.mn
                </a>
              </div>

              {/* Утас */}
              <div className="flex gap-2.5 items-start">
                <span className="mt-0.5 text-[#15803d]">📞</span>
                <a
                  href="tel:+97677443939"
                  className="hover:text-white transition-colors"
                >
                  +976 7744-3939
                </a>
              </div>

              {/* Хаяг */}
              <div className="flex gap-2.5 items-start">
                <span className="mt-0.5 text-[#15803d]">📍</span>
                <span>Улаанбаатар хот, Сүхбаатар дүүрэг, Чонон бөрт төв</span>
              </div>
            </div>
          </div>
        </div>

        {/* Доод хэсэг */}
        <div className="flex flex-col gap-4 justify-between items-center pt-8 text-xs text-neutral-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Mongolia Tourism. Бүх эрх хуулиар
            хамгаалагдсан.
          </p>
          <div className="flex gap-6 items-center">
            {legal.map((item) => (
              <NavItemLink
                key={`${item.href}-${item.mn}`}
                item={item}
                english={isEnglish}
                className="hover:text-neutral-300 transition-colors"
                badgeClassName={badgeClass}
                tone="dark"
              >
                {L(item)}
              </NavItemLink>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
