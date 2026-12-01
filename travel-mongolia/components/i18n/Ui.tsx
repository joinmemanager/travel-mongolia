'use client';

import React from 'react';

import { pickLocalized, UI, ui, uiLangOf, type UiKey, type UiLocalized } from '@/lib/i18n/ui';
import { uiTextAttrs, useNativeLang, useUiMode, type UiMode } from '@/components/useSiteLang';

// Хэлнээс хамаарах UI бичвэр (lib/i18n/ui.ts). Сервер компонентоос ч шууд хэрэглэнэ:
//   <Ui k="home.shorts" as="h2" id="shorts-heading" className="…" />
//   <Ui v={{ mn: item.mn, en: item.en }} />            // lib/navigation.ts г.м. өөр эх сурвалжийн mn/en
// MN → монгол; EN → англи translate="no"; бусад → англи lang="en" (Google англиас орчуулна).
// SSR/hydration-д монгол (серверийн HTML-тэй таарна), дараа нь cookie-ийн хэлээр. data-ui-i18n: Navbar-ийн gate
// JS ачаалагдах хүртэл зайтай нь нууна (анивчилтгүй). key={mode}: Google <font>-оор сольсон node-ийг React
// patch хийхгүй, элементийг шинээр үүсгэнэ.

type Tag = 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'div' | 'li' | 'strong' | 'dt' | 'dd';

export function Ui({
  k,
  v,
  as = 'span',
  className,
  id,
  suffix,
}: {
  k?: UiKey;
  v?: UiLocalized;
  as?: Tag;
  className?: string;
  id?: string;
  // Орчуулахгүй төгсгөл (жишээ нь « →», тоо): Google-ийн орчуулгад оруулахгүй
  suffix?: React.ReactNode;
}) {
  const mode = useUiMode();
  const native = useNativeLang();
  const Component = as;
  const lang = mode === 'mn' ? 'mn' : 'en';
  // Payload-ын [lang] хуудас (UiLangProvider): тухайн хэлний мөр (байхгүй бол англи), Google байхгүй
  if (native && native !== 'mn') {
    const row = k ? (UI[k] as Record<string, string>) : null;
    const own = row?.[native];
    return (
      <Component id={id} lang={own ? native : 'en'} translate="no" className={className}>
        {own ?? (k ? ui('en')(k) : v ? v.en : '')}
        {suffix}
      </Component>
    );
  }
  const { className: extra, ...attrs } = uiTextAttrs(mode);
  const text = k ? ui(lang)(k) : v ? pickLocalized(v, lang) : '';
  const cls = [className, extra].filter(Boolean).join(' ') || undefined;
  return (
    <Component key={mode} id={id} data-ui-i18n="" {...attrs} className={cls}>
      {text}
      {suffix}
    </Component>
  );
}

// aria-label, alt, placeholder зэрэг атрибутад: Google атрибутыг найдвартай орчуулдаггүй тул бусад хэлэнд англи
export function useUi(): { mode: UiMode; t: (k: UiKey) => string; pick: (v: UiLocalized) => string } {
  const mode = useUiMode();
  const lang = mode === 'mn' ? 'mn' : 'en';
  return { mode, t: (k) => ui(lang)(k), pick: (v) => pickLocalized(v, uiLangOf(lang)) };
}
