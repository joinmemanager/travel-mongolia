'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  BOOK_NOW_URL,
  MAP_HREF,
  MENU_CHILD_LIMIT,
  SHOW_HEADER_BOOK_BUTTON,
  liveHref,
  type NavItem,
  type NavSection,
} from '@/lib/navigation';
import { localeByCode } from '@/lib/i18n/locales';
import { SITE_LANGUAGES } from '@/lib/languages';
import { Ui } from '@/components/i18n/Ui';
import { UI, ui, type UiKey } from '@/lib/i18n/ui';
import { navText, type NavStringKey } from '@/lib/navStrings';

// Хайлтын цонхны «Түгээмэл хайлтууд» (lib/i18n/ui.ts)
const POPULAR_SEARCHES = ['search.q.khuvsgul', 'search.q.visa', 'search.q.gobi', 'search.q.car', 'search.q.planner', 'search.q.camps', 'search.q.terelj'] as const;

import NavItemLink from './NavItemLink';
import { UI_GATE_HTML, uiTextAttrs, useSiteLang, useUiMode } from './useSiteLang';

// 6 хэлний тохиргоо: lib/languages.ts
const LANGUAGES = SITE_LANGUAGES;

// Цэс hero бичлэг дээр тунгалаг давхарлагддаг хуудсууд. Hero элемент нь data-nav-overlay
// атрибуттай; түүнийг өнгөрөх хүртэл цэс тунгалаг, дараа нь цагаан болно.
const OVERLAY_PATHS = ['/'];

const GREEN = 'text-[#15803d]';

// "Бүгдийг үзэх →": дэд цэсний өөрийн хуудас руу. planned зүйлд холбоос өгөхгүй.
function ViewAllLink({
  item,
  label,
  onClick,
  className,
}: {
  item: NavItem;
  label: React.ReactNode;
  onClick: () => void;
  className: string;
}) {
  if (item.status === 'planned') return null;
  const content = (
    <>
      {label}
      <span aria-hidden="true"> →</span>
    </>
  );
  if (!item.href.startsWith('/')) {
    return (
      <a
        href={item.href}
        onClick={onClick}
        className={className}
        {...(item.external ? { target: '_blank', rel: 'noopener' } : {})}
      >
        {content}
      </a>
    );
  }
  return (
    <Link href={item.href} onClick={onClick} className={className}>
      {content}
    </Link>
  );
}

// Mega menu-д харуулах 3-р түвшний холбоосууд: MENU_CHILD_LIMIT-ээс олон бол featured-ийг (байхгүй бол
// эхний хэсгийг), цэсийн дарааллаар. Гар утасны цэс бүгдийг харуулна.
function desktopChildren(children: NavItem[]): NavItem[] {
  if (children.length <= MENU_CHILD_LIMIT) return children;
  const featured = children.filter((c) => c.featured);
  return (featured.length ? featured : children).slice(0, MENU_CHILD_LIMIT);
}

function Chevron({ open, className = '' }: { open: boolean; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`w-3 h-3 transition-transform duration-200 ${open ? 'rotate-180' : ''} ${className}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

// Цэсний бүтэц lib/navigation.ts-д байна. Layout нь production/preview-ийн дагуу шүүгээд
// дамжуулна. Бүх холбоос (компьютерийн самбар, утасны цэс) серверийн HTML-д <a href>
// хэлбэрээр гарна, хаалттай үед зөвхөн CSS-ээр нуугдана, ингэснээр Google цэсийг уншина.
export default function Navbar({ sections }: { sections: NavSection[] }) {
  const pathname = usePathname();
  // Сайтын хэл (googtrans cookie, useSiteLang.ts). Сонгоход хуудас дахин ачаалагдана; хооронд нь сонголтыг харуулна.
  const siteLang = useSiteLang();
  const [pickedLang, setSelectedLang] = useState<string | null>(null);
  const selectedLang = pickedLang ?? siteLang;
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [pastHero, setPastHero] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [mobileItem, setMobileItem] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  // Гараар (Enter/Space) нээсэн бол самбарын эхний холбоос руу focus шилжүүлнэ
  const focusPanelRef = useRef(false);

  const overlayPage = OVERLAY_PATHS.includes(pathname);
  // Цэс v2: 5 хэсэг бүгд дээд цэсэнд (≥1280px). Цэсний бичиг 15px, ≥1536px-д 16px (header 1440px болж өргөснө)
  const desktopSections = sections;
  const mapHref = liveHref(MAP_HREF);

  // Хэл солих үед сайтын бүх текстийг нэгэн зэрэг орчуулах
  const clearGoogTransCookie = () => {
    const hostname = window.location.hostname;
    const bareHost = hostname.replace(/^www\./, '');
    const domains = [hostname, `.${hostname}`, bareHost, `.${bareHost}`];
    domains.forEach((domain) => {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${domain}`;
    });
    document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  };

  // Хэл солих (2026-12-01): тухайн хуудасны жинхэнэ орчуулга (/en/...) нийтлэгдсэн бол түүн рүү шилжинэ. Үүнийг
  // хуудасны hreflang <link> (lib/i18n/seo.ts — зөвхөн нийтлэгдсэн хэлүүд) -ээс уншина. Орчуулгагүй бол өмнөх шигээ
  // Google Translate (googtrans cookie). /en/... хуудаснаас (body[data-site-lang]) MN эсвэл орчуулгагүй хэл сонгоход
  // монгол хувилбар руу очиж (Google Translate-тэй) нээнэ.
  const handleLanguageChange = (langCode: string) => {
    setSelectedLang(langCode);
    setIsLangOpen(false);

    // hreflang нь үргэлж production домэйнтэй (metadataBase) — preview/локалд тэр домэйн рүү үсрэхгүйн тулд зөвхөн зам
    const alternate = (hreflang: string) => {
      const href = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${hreflang}"]`)?.href;
      if (!href) return undefined;
      const u = new URL(href, window.location.href);
      return `${u.pathname}${u.search}${window.location.hash}`;
    };
    const pageLang = document.body.dataset.siteLang; // зөвхөн app/(i18n)/[lang] layout тавина
    const ownPage = alternate(langCode === 'mn' ? 'mn' : localeByCode(langCode)?.hreflang || langCode);

    clearGoogTransCookie();

    if (ownPage && (langCode !== 'mn' || pageLang)) {
      // Жинхэнэ хувилбар: Google Translate-гүй (монгол руу буцахад cookie-г mn болгоно)
      if (langCode === 'mn') document.cookie = 'googtrans=/mn/mn; path=/;';
      window.location.href = ownPage;
      return;
    }

    if (langCode === 'mn') {
      document.cookie = 'googtrans=/mn/mn; path=/;';
    } else {
      document.cookie = `googtrans=/mn/${langCode}; path=/;`;
    }
    // Орчуулгын хуудаснаас (/en/...) орчуулгагүй хэл: монгол хувилбарыг Google Translate-ээр
    if (pageLang && pageLang !== 'mn') {
      window.location.href = alternate('mn') || '/';
      return;
    }
    window.location.reload();
  };

  // Hero-г өнгөрсөн эсэх: hero-гийн доод ирмэг цэсний доод ирмэгээс дээш гарвал цэс цагаан болно
  useEffect(() => {
    if (!overlayPage) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const hero = document.querySelector('[data-nav-overlay]');
      const navBottom = headerRef.current?.offsetHeight ?? 80;
      setPastHero(!hero || hero.getBoundingClientRect().bottom <= navBottom);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [overlayPage, pathname]);

  const closeMenu = useCallback(() => {
    setActiveMenu(null);
    setIsMobileOpen(false);
  }, []);

  // Хуудас солигдоход бүх цэсийг хаана
  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  // Самбар нээгдсэний дараа гараар нээсэн бол эхний холбоос руу focus
  useEffect(() => {
    if (!activeMenu || !focusPanelRef.current) return;
    focusPanelRef.current = false;
    panelRef.current
      ?.querySelector<HTMLElement>(`#nav-panel-${activeMenu} a, #nav-panel-${activeMenu} button`)
      ?.focus();
  }, [activeMenu]);

  // Esc дарах эсвэл цэсний гадна дарахад хаана. Esc-ийн дараа focus нээсэн товч руугаа буцна.
  useEffect(() => {
    if (!activeMenu && !isMobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (activeMenu) triggerRefs.current[activeMenu]?.focus();
      else burgerRef.current?.focus();
      closeMenu();
    };
    const onPointer = (e: MouseEvent) => {
      if (headerRef.current?.contains(e.target as Node)) return;
      closeMenu();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointer);
    };
  }, [activeMenu, isMobileOpen, closeMenu]);

  // Утасны бүтэн дэлгэцийн цэс нээлттэй үед ар талын хуудас гүйлгэгдэхгүй
  useEffect(() => {
    if (!isMobileOpen) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [isMobileOpen]);

  // Tab-аар цэсээс бүр гарвал (focus header-ээс гадна шилжвэл) самбарыг хаана
  const handleBlur = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (activeMenu && next && !headerRef.current?.contains(next)) setActiveMenu(null);
  };

  const toggleSection = (id: string, e: React.MouseEvent) => {
    if (activeMenu === id) {
      setActiveMenu(null);
      return;
    }
    // detail === 0: гарын Enter/Space-ээр дарсан
    focusPanelRef.current = e.detail === 0;
    setActiveMenu(id);
  };

  const closePanel = () => {
    if (activeMenu) triggerRefs.current[activeMenu]?.focus();
    setActiveMenu(null);
  };

  const currentLang =
    LANGUAGES.find((l) => l.code === selectedLang) || LANGUAGES[0];

  // Цэсний бичвэр (useSiteLang.ts-ийн uiTextAttrs): MN → монгол; EN → манай англи нэр translate="no";
  // бусад хэл → англи нэр lang="en" (Google англиас орчуулна). key={uiMode}: хэл тодорхой болоход span-ийг
  // шинээр үүсгэнэ — Google Translate текст node-ийг <font>-оор сольсон байсан ч React-ийн patch эвдрэхгүй.
  const uiMode = useUiMode();
  const useEn = uiMode !== 'mn';
  const labelOf = (x: { mn: string; en: string }) => (useEn ? x.en : x.mn);
  const text = (key: NavStringKey) => navText(useEn ? 'en' : 'mn', key);
  const t = (key: UiKey) => ui(useEn ? 'en' : 'mn')(key);
  const labelProps = uiTextAttrs(uiMode);
  const label = (x: { mn: string; en: string }, className = '') => (
    <span
      key={uiMode}
      data-ui-i18n=""
      {...labelProps}
      className={`${className} ${labelProps.className || ''}`.trim() || undefined}
    >
      {labelOf(x)}
    </span>
  );
  const textLabel = (key: NavStringKey) => (
    <span key={uiMode} data-ui-i18n="" {...labelProps}>
      {text(key)}
    </span>
  );

  // Hero дээр (самбар, утасны цэс хаалттай үед) тунгалаг дэвсгэр, цагаан бичиг
  const onHero = overlayPage && !pastHero && !activeMenu && !isMobileOpen;
  const iconBtn = `flex justify-center items-center w-10 h-10 rounded-full outline-none transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-current ${
    onHero ? 'text-white hover:bg-white/15' : 'text-gray-800 hover:bg-gray-100'
  }`;

  return (
    <>
      {/* Анивчилтгүй хэл солих gate (useSiteLang.ts): main-ээс өмнө parse хийгдэнэ. Hydration үед React энэ node-ийг хэвээр авна */}
      <script dangerouslySetInnerHTML={UI_GATE_HTML} suppressHydrationWarning />
      <header
        ref={headerRef}
        onBlur={handleBlur}
        className={`top-0 z-50 w-full transition-[background-color,box-shadow,border-color] duration-300 ${
          overlayPage ? 'fixed inset-x-0' : 'sticky'
        } ${
          onHero
            ? 'bg-transparent border-b border-transparent'
            : 'bg-white border-b border-gray-100 shadow-sm'
        }`}
      >
        <div className="flex gap-4 justify-between items-center px-4 mx-auto max-w-7xl h-(--nav-h) sm:px-10 min-[1280px]:px-6 min-[1536px]:max-w-[1440px]">
          {/* 1. LOGO */}
          <Link
            href="/"
            onClick={closeMenu}
            className="relative block shrink-0 h-9 aspect-[976/274] sm:h-11"
          >
            {/* Хоёр хувилбар давхар, opacity-оор зөөлөн солигдоно (цэсний өнгөтэй адил 300ms) */}
            <Image
              src="/brand/logo-white-trim.png"
              alt={onHero ? 'Travel Hub Mongolia' : ''}
              fill
              priority
              sizes="160px"
              aria-hidden={!onHero}
              className={`object-contain transition-opacity duration-300 ${onHero ? 'opacity-100' : 'opacity-0'}`}
            />
            <Image
              src="/brand/logo-color-trim.png"
              alt={onHero ? '' : 'Travel Hub Mongolia'}
              fill
              priority
              sizes="160px"
              aria-hidden={onHero}
              className={`object-contain transition-opacity duration-300 ${onHero ? 'opacity-0' : 'opacity-100'}`}
            />
          </Link>

          {/* 2. ҮНДСЭН ЦЭС. Нэр дээр ДАРАХАД доор бүтэн өргөнтэй самбар нээгдэнэ */}
          <nav
            aria-label={text('mainNav')}
            className="hidden gap-5 items-center h-full min-[1280px]:flex min-[1440px]:gap-6 min-[1536px]:gap-7"
          >
            {desktopSections.map((section) => {
              const isActive = activeMenu === section.id;
              return (
                <button
                  key={section.id}
                  ref={(el) => {
                    triggerRefs.current[section.id] = el;
                  }}
                  type="button"
                  aria-expanded={isActive}
                  aria-controls={`nav-panel-${section.id}`}
                  onClick={(e) => toggleSection(section.id, e)}
                  className={`relative flex gap-1.5 items-center h-full ${
                    // Google орчуулсан хэлүүд (RU г.м.) англиас урт болдог: 2 мөрт багтааж хэл сонгогчийг түлхэхгүй
                    uiMode === 'other'
                      ? 'max-w-[11rem] text-left text-[14px] leading-tight'
                      : 'whitespace-nowrap text-[15px] min-[1536px]:text-[16px]'
                  } font-semibold rounded-md outline-none transition-colors duration-300 cursor-pointer focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#15803d] after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-t after:bg-[#15803d] after:transition-opacity ${
                    isActive ? 'after:opacity-100' : 'after:opacity-0'
                  } ${
                    onHero
                      ? 'text-white hover:text-white/80'
                      : isActive
                        ? GREEN
                        : 'text-gray-900 hover:text-black'
                  }`}
                >
                  {label(section)}
                  <Chevron open={isActive} className={onHero ? 'text-white/80' : isActive ? GREEN : 'text-gray-400'} />
                </button>
              );
            })}
          </nav>

          {/* 3. БАРУУН ТАЛ: ХАЙЛТ, ГАЗРЫН ЗУРАГ, ЗАХИАЛАХ, ХЭЛ, УТАСНЫ ЦЭС */}
          <div className="flex gap-1 items-center shrink-0 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label={text('search')}
              title={text('search')}
              className={iconBtn}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            {/* Газрын зураг (/destination/map) */}
            {mapHref && (
              <Link
                href={mapHref}
                onClick={closeMenu}
                aria-label={text('map')}
                title={text('map')}
                className={iconBtn}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z" />
                  <circle cx="12" cy="10" r="2.5" strokeWidth={2} />
                </svg>
              </Link>
            )}

            {/* «Захиалах» (joinme.mn): цэсний гадна жижиг товч. Нарийн дэлгэцэнд утасны цэсийн доод талд.
                SHOW_HEADER_BOOK_BUTTON (lib/navigation.ts)-аар унтраасан */}
            {SHOW_HEADER_BOOK_BUTTON && (
              <a
                href={BOOK_NOW_URL}
                target="_blank"
                rel="noopener"
                className={`hidden sm:inline-flex items-center py-1.5 px-3.5 text-xs font-bold rounded-full transition-colors ${
                  onHero
                    ? 'text-white border border-white/70 hover:bg-white/15'
                    : 'text-white bg-[#15803d] hover:bg-[#166534]'
                }`}
              >
                {textLabel('book')}
              </a>
            )}

            {/* ХЭЛ СОНГОГЧ */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsLangOpen(!isLangOpen)}
                aria-expanded={isLangOpen}
                aria-label={text('language')}
                className={`flex gap-1.5 items-center py-1.5 px-3 text-xs font-bold rounded-full transition-colors cursor-pointer ${
                  onHero
                    ? 'text-white bg-white/15 hover:bg-white/25'
                    : 'text-gray-800 bg-gray-100 hover:bg-gray-200'
                }`}
              >
                <span className={`font-black ${onHero ? 'text-white' : GREEN}`}>
                  {currentLang.label}
                </span>
                <Chevron open={isLangOpen} className={onHero ? 'text-white/80' : 'text-gray-500'} />
              </button>

              {isLangOpen && (
                <div
                  // Хэл бүр өөрийн нэрээр: Google Translate орчуулахгүй (EN горимд «Монгол» → «Mongolia» болж байсан)
                  translate="no"
                  onMouseLeave={() => setIsLangOpen(false)}
                  className="notranslate absolute right-0 z-50 py-2 mt-2 w-40 bg-white rounded-2xl border border-gray-100 shadow-xl"
                >
                  {LANGUAGES.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => handleLanguageChange(item.code)}
                      className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left hover:bg-neutral-50 transition-colors cursor-pointer ${
                        selectedLang === item.code
                          ? 'text-[#15803d] font-bold bg-green-50/60'
                          : 'text-neutral-700'
                      }`}
                    >
                      <span>{item.name}</span>
                      <span className="text-[10px] font-bold text-neutral-400 uppercase">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ☰ Нарийн дэлгэц (< 1280px; EN горимд цэсний нэрс урт тул 1280-аас нарийнд багтахгүй) дээр бүтэн дэлгэцийн цэс */}
            <button
              ref={burgerRef}
              type="button"
              onClick={() => (isMobileOpen ? closeMenu() : setIsMobileOpen(true))}
              aria-label={isMobileOpen ? text('closeMenu') : text('openMenu')}
              aria-expanded={isMobileOpen}
              aria-controls="nav-mobile"
              className={`${iconBtn} min-[1280px]:hidden`}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={isMobileOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'}
                />
              </svg>
            </button>
          </div>
        </div>

        {/* 4. КОМПЬЮТЕРИЙН САМБАР. Дэд цэс бүр нэг багана, мөрөнд 4. 3-р түвшний холбоос хамгийн ихдээ MENU_CHILD_LIMIT (featured), илүүг «Бүгдийг үзэх (N)».
            Хаалттай үед ч HTML-д байна, зөвхөн CSS-ээр нуугдана (SEO). */}
        <div
          ref={panelRef}
          className={`overflow-y-auto absolute inset-x-0 top-full max-h-[calc(100svh-var(--nav-h))] bg-[#f3f3f3] border-t border-gray-200 shadow-xl max-[1279px]:hidden ${
            activeMenu ? '' : 'hidden'
          }`}
        >
          <div className="relative py-8 px-6 mx-auto max-w-7xl sm:px-10">
            <button
              type="button"
              onClick={closePanel}
              aria-label={text('closePanel')}
              title={text('closePanel')}
              className="flex absolute top-4 right-4 justify-center items-center w-10 h-10 text-gray-700 hover:text-black hover:bg-black/5 rounded-full transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            {desktopSections.map((section) => (
              <div
                key={section.id}
                id={`nav-panel-${section.id}`}
                role="region"
                aria-label={labelOf(section)}
                className={activeMenu === section.id ? '' : 'hidden'}
              >
                <ul className="grid grid-cols-4 gap-x-8 gap-y-8 pr-10">
                  {section.items.map((item) => {
                    const allChildren = item.children || [];
                    const shown = desktopChildren(allChildren);
                    const more = allChildren.length > shown.length;
                    return (
                    <li
                      key={`${item.href}-${item.mn}`}
                      className="flex flex-col min-w-0"
                    >
                      <NavItemLink
                        item={item}
                        onClick={closeMenu}
                        className="block text-[20px] font-bold leading-tight text-gray-900 hover:text-[#15803d] transition-colors xl:text-[21px]"
                        badgeClassName="inline-block ml-2 py-0.5 px-2 align-middle text-[10px] font-bold rounded-full"
                      >
                        {label(item)}
                      </NavItemLink>
                      {shown.length > 0 && (
                        <ul className="mt-2.5 space-y-1.5">
                          {shown.map((child) => (
                            <li key={`${child.href}-${child.mn}`}>
                              <NavItemLink
                                item={child}
                                onClick={closeMenu}
                                className="group flex gap-2 items-baseline text-[15px] leading-snug text-gray-600 hover:text-gray-900 transition-colors"
                                badgeClassName="ml-1 py-0.5 px-1.5 text-[10px] font-bold rounded-full"
                              >
                                <span aria-hidden="true" className={`font-bold ${GREEN}`}>›</span>
                                {label(child, 'group-hover:underline')}
                              </NavItemLink>
                            </li>
                          ))}
                        </ul>
                      )}
                      <ViewAllLink
                        item={item}
                        label={
                          <span key={uiMode} data-ui-i18n="" {...labelProps}>
                            {text('viewAll')}
                            {/* viewAllCount: бодит агуулгын тоо (lib/navCounts.ts), үгүй бол нуугдсан холбоосын тоо */}
                            {item.viewAllCount != null ? ` (${item.viewAllCount})` : more ? ` (${allChildren.length})` : ''}
                          </span>
                        }
                        onClick={closeMenu}
                        className={`inline-block mt-3 text-[15px] font-bold ${GREEN} hover:underline`}
                      />
                    </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* 5. УТАСНЫ БҮТЭН ДЭЛГЭЦИЙН ЦЭС. Хэсэг, дэд цэс бүр дарахад доош задарна (accordion).
            «Захиалах» товч доод талд. Хаалттай үед ч HTML-д байна (SEO). */}
        <nav
          id="nav-mobile"
          aria-label={text('mainNav')}
          className={`overflow-y-auto fixed inset-x-0 bottom-0 top-(--nav-h) bg-white border-t border-gray-100 overscroll-contain min-[1280px]:hidden ${
            isMobileOpen ? '' : 'hidden'
          }`}
        >
          <ul className="px-4 pt-2 pb-6 mx-auto max-w-3xl sm:px-10">
            {sections.map((section) => {
              const sectionOpen = mobileSection === section.id;
              return (
                <li key={section.id} className="border-b border-gray-200">
                  <button
                    type="button"
                    aria-expanded={sectionOpen}
                    aria-controls={`nav-m-${section.id}`}
                    onClick={() => setMobileSection(sectionOpen ? null : section.id)}
                    className={`flex justify-between items-center py-4 w-full text-left text-xl font-bold cursor-pointer ${
                      sectionOpen ? GREEN : 'text-gray-900'
                    }`}
                  >
                    {label(section)}
                    <Chevron open={sectionOpen} className="w-4 h-4" />
                  </button>
                  <ul id={`nav-m-${section.id}`} className={`pb-3 ${sectionOpen ? '' : 'hidden'}`}>
                    {section.items.map((item) => {
                      const key = `${section.id}:${item.href}:${item.mn}`;
                      const hasChildren = !!item.children?.length;
                      const itemOpen = mobileItem === key;
                      const id = `nav-m-${section.id}-${section.items.indexOf(item)}`;
                      return (
                        <li key={key}>
                          {hasChildren ? (
                            <button
                              type="button"
                              aria-expanded={itemOpen}
                              aria-controls={id}
                              onClick={() => setMobileItem(itemOpen ? null : key)}
                              className="flex justify-between items-center py-2.5 pl-3 w-full text-left text-[17px] font-semibold text-gray-800 cursor-pointer"
                            >
                              {label(item)}
                              <Chevron open={itemOpen} className="text-gray-400" />
                            </button>
                          ) : (
                            <NavItemLink
                              item={item}
                              onClick={closeMenu}
                              className="block py-2.5 pl-3 text-[17px] font-semibold text-gray-800"
                              badgeClassName="ml-2 py-0.5 px-1.5 text-[10px] font-bold rounded-full"
                            >
                              {label(item)}
                            </NavItemLink>
                          )}
                          {hasChildren && (
                            <ul
                              id={id}
                              className={`py-3 pr-3 pl-6 mb-1 space-y-2 bg-[#f3f3f3] rounded-xl ${itemOpen ? '' : 'hidden'}`}
                            >
                              {item.children!.map((child) => (
                                <li key={`${child.href}-${child.mn}`}>
                                  <NavItemLink
                                    item={child}
                                    onClick={closeMenu}
                                    className="flex gap-2 items-baseline py-1 text-base text-gray-600"
                                    badgeClassName="ml-1 py-0.5 px-1.5 text-[10px] font-bold rounded-full"
                                  >
                                    <span aria-hidden="true" className={`font-bold ${GREEN}`}>›</span>
                                    {label(child)}
                                  </NavItemLink>
                                </li>
                              ))}
                              <li>
                                <ViewAllLink
                                  item={item}
                                  label={
                                    <>
                                      {textLabel('viewAll')}
                                      {item.viewAllCount != null ? ` (${item.viewAllCount})` : ''}
                                    </>
                                  }
                                  onClick={closeMenu}
                                  className={`inline-block pt-1 text-base font-bold ${GREEN}`}
                                />
                              </li>
                            </ul>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>
          {/* Унтраасан үед ч доод зай (pb-16) үлдэнэ */}
          <div className="px-4 pb-16 mx-auto max-w-3xl sm:px-10">
            {SHOW_HEADER_BOOK_BUTTON && (
              <a
                href={BOOK_NOW_URL}
                target="_blank"
                rel="noopener"
                onClick={closeMenu}
                className="inline-flex items-center py-2.5 px-5 text-base font-bold text-white bg-[#15803d] rounded-full"
              >
                {textLabel('book')}
                <span aria-hidden="true">&nbsp;→</span>
              </a>
            )}
          </div>
        </nav>
      </header>

      {/* Самбар нээлттэй үед ард талыг бүдэгрүүлнэ, дарахад хаагдана (header-ээс гадна дарсан тул) */}
      {activeMenu && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/25 max-[1279px]:hidden"
        />
      )}

      {/* 5. ХАЙЛТЫН ЦОНХ (MODAL) - ШҮҮГДДЭГ СИСТЕМТЭЙ */}
      {isSearchOpen && (
        <div
          className="flex fixed inset-0 z-50 justify-center items-start px-4 pt-20 bg-black/60 backdrop-blur-sm sm:pt-28"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className="flex flex-col p-6 w-full max-w-2xl max-h-[80vh] bg-white rounded-3xl border border-neutral-100 shadow-2xl duration-200 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Толгой хэсэг */}
            <div className="flex justify-between items-center pb-3 mb-4 border-b border-neutral-100">
              <Ui k="search.title" className="font-mono text-xs font-bold tracking-widest text-neutral-400 uppercase" />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label={t('search.close')}
                className="flex justify-center items-center w-8 h-8 text-xs text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-full cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Хайлтын Оруулах Талбар */}
            <div className="relative mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('search.placeholder')}
                className="py-3.5 px-5 w-full text-sm font-medium text-neutral-900 placeholder:text-neutral-400 bg-neutral-50 focus:bg-white rounded-2xl border border-neutral-200 focus:border-[#15803d] outline-none transition-all"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-4 text-xs font-bold text-neutral-400 hover:text-neutral-700 -translate-y-1/2 cursor-pointer"
                >
                  <Ui k="search.clear" />
                </button>
              )}
            </div>

            {/* ИЛЭРЦҮҮДИЙГ ХАРУУЛАХ ХЭСЭГ */}
            <div className="overflow-y-auto flex-1 pr-1 space-y-2">
              {searchQuery.trim() === '' ? (
                /* 1. Юу ч бичээгүй үед гарч ирэх бэлэн товчнууд */
                <div className="py-4">
                  <Ui k="search.popular" className="block mb-2 font-mono text-xs font-bold text-neutral-400" />
                  <div className="flex flex-wrap gap-2">
                    {/* Хайлтын индекс монгол тул товч дарахад mn түлхүүрээр хайна; шошго нь хэлээрээ */}
                    {POPULAR_SEARCHES.map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSearchQuery(UI[key].mn)}
                        className="py-1.5 px-3 text-xs font-medium text-neutral-700 hover:text-white bg-neutral-100 hover:bg-[#15803d] rounded-xl transition-colors cursor-pointer"
                      >
                        <Ui k={key} />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* 2. Үг бичих үед сайт дээрх бүх хуудсуудаас шүүж гаргах хэсэг */
                (() => {
                  const q = searchQuery.toLowerCase().trim();
                  const results = [
                    {
                      id: 'visa',
                      title: 'Визний шаардлага & E-Visa',
                      category: 'Аяллаа төлөвлөх',
                      desc: '60 гаруй орны визгүй зорчих журам, цахим виз мэдүүлэг.',
                      href: '/plan/before-you-travel#visa',
                      keys: ['виз', 'visa', 'evisa', 'паспорт'],
                    },
                    {
                      id: 'weather',
                      title: 'Цаг агаарын төлөв & Саруудын температур',
                      category: 'Аяллаа төлөвлөх',
                      desc: 'Улирлын онцлог, сар бүрийн дундаж градус.',
                      href: '/plan/before-you-travel#weather',
                      keys: [
                        'цаг агаар',
                        'температур',
                        'зун',
                        'өвөл',
                        'хавар',
                        'намар',
                      ],
                    },
                    {
                      id: 'packing',
                      title: 'Юу авчрах вэ? (Хээрийн чеклист)',
                      category: 'Аяллаа төлөвлөх',
                      desc: 'Хувцаслалт, эмийн сан, шаардлагатай техникийн жагсаалт.',
                      href: '/plan/before-you-travel#packing',
                      keys: ['чеклист', 'юу авах', 'ачаа', 'гутал', 'куртка'],
                    },
                    {
                      id: 'flights',
                      title: 'Олон улсын нислэг & Чингис Хаан буудал',
                      category: 'Аяллаа төлөвлөх',
                      desc: 'Шууд нислэгүүд, нисэх буудлаас хот орох тээвэр.',
                      href: '/plan/getting-to-mongolia#flights',
                      keys: [
                        'нислэг',
                        'тийз',
                        'онгоц',
                        'буудал',
                        'ubn',
                        'миат',
                      ],
                    },
                    {
                      id: 'getting-around',
                      title: 'Монгол дотор аялах (Тээвэр, Зай, Хугацаа)',
                      category: 'Аяллаа төлөвлөх',
                      desc: '4x4 автомашин, дотоод нислэг, галт тэрэг, зайн тооцоо.',
                      href: '/plan/getting-around',
                      keys: [
                        'машин',
                        'жолооч',
                        'автобус',
                        'галт тэрэг',
                        'дотоодын нислэг',
                        'түрээс',
                        'зай',
                      ],
                    },
                    {
                      id: 'accommodation',
                      title: 'Байрлах газар (Зочид буудал, Бааз, Гэр кэмп)',
                      category: 'Аяллаа төлөвлөх',
                      desc: 'Буудлууд, жуулчны баазуудын лавлах, шууд холбогдох холбоосууд.',
                      href: '/plan/accommodation',
                      keys: ['буудал', 'бааз', 'гэр кэмп', 'хостел', 'байрлах'],
                    },
                    {
                      id: 'services',
                      title: 'Аяллын үйлчилгээ (Компани, Хөтөч, Жолооч)',
                      category: 'Аяллаа төлөвлөх',
                      desc: 'Албан ёсны тур операторууд, хөтөч, орон нутгийн үйлчилгээ.',
                      href: '/plan/services',
                      keys: ['компани', 'хөтөч', 'жолооч', 'тур', 'оператор'],
                    },
                    {
                      id: 'safety',
                      title: 'Аюулгүй байдал & Emergency лавлах',
                      category: 'Аяллаа төлөвлөх',
                      desc: 'Шуурхай дуудлагын утас, дүрэм журам, соёлын ёс зүй.',
                      href: '/plan/safety-info',
                      keys: [
                        'аюулгүй',
                        'утас',
                        'түргэн',
                        'цагдаа',
                        'дүрэм',
                        'ёс зүй',
                        'faq',
                      ],
                    },
                    {
                      id: 'planner',
                      title: 'Аяллын интерактив төлөвлөгч хэрэгсэл',
                      category: 'Интерактив систем',
                      desc: 'Газраа сонгож өдрөөр хуваарилан газрын зураг дээр төлөвлөх систем.',
                      href: '/planner',
                      keys: ['төлөвлөгч', 'маршрут', 'өдрөөр', 'planner'],
                    },
                    {
                      id: 'khuvsgul',
                      title: 'Хөвсгөл нуур (Далай ээж)',
                      category: 'Зорих газар',
                      desc: 'Хамгийн гүн цэнгэг нуур, Хатгал, тайгын байгаль.',
                      href: '/destination/landscapes?section=mountains-lakes-rivers',
                      keys: ['хөвсгөл', 'нуурын эрэг', 'хатгал', 'хөх сувд'],
                    },
                    {
                      id: 'terelj',
                      title: 'Горхи-Тэрэлжийн БЦГ',
                      category: 'Зорих газар',
                      desc: 'УБ-аас 60 км, хад цохио, амралтын баазууд.',
                      href: '/destination/protected#national-parks',
                      keys: ['тэрэлж', 'мэлхий хад', 'ариябал'],
                    },
                    {
                      id: 'gobi',
                      title: 'Хонгорын элс & Говийн бүс',
                      category: 'Зорих газар',
                      desc: 'Үлэг гүрвэлийн өлгий Баянзаг, дуут манхан, Ёлын ам.',
                      href: '/destination/landscapes?section=gobi-dunes',
                      keys: ['говь', 'хонгорын элс', 'баянзаг', 'ёлын ам'],
                    },
                  ].filter(
                    (item) =>
                      item.title.toLowerCase().includes(q) ||
                      item.desc.toLowerCase().includes(q) ||
                      item.category.toLowerCase().includes(q) ||
                      item.keys.some((k) => k.includes(q))
                  );

                  if (results.length === 0) {
                    return (
                      <div className="py-12 text-xs text-center text-neutral-400">
                        <span className="block mb-2 text-2xl">🔍</span>
                        <span key={uiMode} data-ui-i18n="" {...labelProps}>
                          {ui(useEn ? 'en' : 'mn')('search.noResults', { q: searchQuery })}
                        </span>
                      </div>
                    );
                  }

                  return results.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => {
                        setIsSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="group block p-3.5 bg-neutral-50 hover:bg-emerald-50/60 rounded-2xl border border-neutral-100 hover:border-emerald-200 transition-all"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-neutral-900 group-hover:text-[#15803d] transition-colors">
                          {item.title}
                        </span>
                        <span className="py-0.5 px-2 font-mono text-[10px] font-bold text-neutral-600 group-hover:text-[#15803d] bg-neutral-200/60 group-hover:bg-emerald-100 rounded transition-colors">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-500 group-hover:text-neutral-700 line-clamp-1">
                        {item.desc}
                      </p>
                    </Link>
                  ));
                })()
              )}
            </div>

            {/* Доод хөл хэсэг */}
            <div className="flex justify-between items-center pt-3 mt-3 font-mono text-[11px] text-neutral-400 border-t border-neutral-100">
              <Ui k="search.hintType" />
              <Ui k="search.hintClick" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
