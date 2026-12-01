'use client';

import type React from 'react';
import { createContext, createElement, useContext, useEffect, useSyncExternalStore } from 'react';

import { splitLocalePath } from '@/lib/i18n/locales';

// Сайтын хэл: орчуулсан хуудсанд (/en/…, /zh/… — lib/i18n/locales.ts) URL-ийн хэл, бусад үед Google Translate-ийн
// googtrans cookie-нээс сонгосон хэл (анхдагч: 'mn'). Монгол хуудсанд (угтваргүй URL) өмнөх шигээ зөвхөн cookie.
export function readSiteLang(): string {
  if (typeof document === 'undefined') return 'mn';
  const fromUrl = splitLocalePath(window.location.pathname).code;
  if (fromUrl !== 'mn') return fromUrl;
  const match = document.cookie.match(/googtrans=\/mn\/([a-zA-Z-]+)/);
  return match?.[1] || 'mn';
}

// Хэл зөвхөн хуудас дахин ачаалахад солигддог (Navbar) тул subscribe хоосон.
const subscribe = () => () => {};

// Payload-ын app/(i18n)/[lang]/ route-ууд (feat/payload): хуудас аль хэдийн тухайн хэлээр, Google Translate
// байхгүй. Layout нь <UiLangProvider lang="ru"> гэж ороовол useSiteLang/useUiMode/Ui cookie-г биш үүнийг уншина
// (SSR-ээс зөв, gate хэрэггүй), Ui нь lib/i18n/ui.ts-ийн тухайн хэлний мөрийг translate="no"-той гаргана.
// Одоогийн сайтад (Google Translate) provider байхгүй — null.
const NativeLangContext = createContext<string | null>(null);
export const UiLangProvider = ({ lang, children }: { lang: string; children: React.ReactNode }) =>
  createElement(NativeLangContext.Provider, { value: lang }, children);
export const useNativeLang = () => useContext(NativeLangContext);

// SSR болон hydration-ий эхний render: 'mn' (серверийн HTML-тэй таарна, hydration алдаагүй); React дараа нь
// cookie-ийн утгаар шууд дахин render хийнэ. Hydration-ий дараа mount болсон компонент (client шилжилт)
// эхнээсээ зөв хэлээр render хийнэ — анивчихгүй.
export function useSiteLang(): string {
  const native = useNativeLang();
  const fromCookie = useSyncExternalStore(subscribe, readSiteLang, () => 'mn');
  return native ?? fromCookie;
}

// UI бичвэрийн хэлний дүрэм (цэс, footer, хэсгийн гарчиг, товч, /about-us). Бичвэрүүд: lib/i18n/ui.ts.
//   'mn'    → монгол бичвэр (Google Translate идэвхгүй)
//   'en'    → манай англи бичвэр, translate="no" (Google-ийн орчуулга биш)
//   'other' → (zh-CN, ru, ko, ja) англи бичвэр lang="en"-тэй: Google монголоос биш англиас орчуулна. Монгол
//             кириллийг орос гэж андуурч алгасах эрсдэлгүй, орчуулгын чанар ч илүү.
export type UiMode = 'mn' | 'en' | 'other';

export function uiModeOf(lang: string): UiMode {
  if (lang === 'mn') return 'mn';
  if (lang === 'en') return 'en';
  return 'other';
}

export function uiTextAttrs(mode: UiMode): { lang?: string; translate?: 'no'; className?: string } {
  if (mode === 'en') return { lang: 'en', translate: 'no', className: 'notranslate' };
  if (mode === 'other') return { lang: 'en' };
  return {};
}

// ---------- Анивчилтгүй солих (visibility gate) ----------
// Хэлнээс хамаарах бичвэр бүр data-ui-i18n атрибуттай. Хуудас parse хийгдэх үед (JS bundle-аас өмнө) cookie mn
// биш бол UiLangGate-ийн script тэдгээрийг visibility:hidden болгоно — зай нь хадгалагдана тул layout үсрэхгүй,
// монгол бичвэр анивчихгүй. React хэлээ сольж commit хийсний дараа useUiMode style-ийг устгана. JS ажиллахгүй
// бол 2.5 секундын дараа өөрөө арилна. Gate-ийг Navbar render хийдэг (бүх хуудасны main-ээс өмнө).
export const UI_GATE_ID = 'ui-lang-gate';
// <body data-site-lang> (Payload-ын [lang] layout) үед Google Translate байхгүй тул gate ажиллахгүй.
const GATE_SCRIPT = `(function(){try{if(document.body&&document.body.getAttribute('data-site-lang'))return;var m=document.cookie.match(/googtrans=\\/mn\\/([a-zA-Z-]+)/);if(!m||m[1]==='mn'||document.getElementById('${UI_GATE_ID}'))return;var s=document.createElement('style');s.id='${UI_GATE_ID}';s.textContent='[data-ui-i18n]{visibility:hidden}';document.head.appendChild(s);setTimeout(function(){s.remove()},2500)}catch(e){}})();`;
export const UI_GATE_HTML = { __html: GATE_SCRIPT };

export function useUiMode(): UiMode {
  const lang = useSiteLang();
  useEffect(() => {
    // Hydration-ий эхний commit ('mn') дээр биш, cookie-ийн хэлээр commit хийгдсэний дараа л нуухаа болино
    if (lang === readSiteLang()) document.getElementById(UI_GATE_ID)?.remove();
  }, [lang]);
  return uiModeOf(lang);
}
