'use client';

import { useEffect, useState } from 'react';

// Google Translate-ийн googtrans cookie-нээс сонгосон хэлийг уншина (анхдагч: 'mn')
export function readSiteLang(): string {
  const match = document.cookie.match(/googtrans=\/mn\/([a-zA-Z-]+)/);
  return match?.[1] || 'mn';
}

// UI бичвэрийн хэлний дүрэм (цэс, footer, хэсгийн гарчиг, /about-us):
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

export function useSiteLang(): string {
  const [lang, setLang] = useState('mn');
  useEffect(() => {
    setLang(readSiteLang());
  }, []);
  return lang;
}
