'use client';

import React from 'react';

import type { Localized } from '@/data/team';
import { useUiMode, type UiMode } from '@/components/useSiteLang';

// /about-us-ийн багийн текстийн хэлний дүрэм — сайтын бусад UI-тай нэг (components/useSiteLang.ts):
//   'mn'    → mn нэр, role, bio (Google Translate идэвхгүй)
//   'en'    → манай англи текст, translate="no" (Google-ийн орчуулга биш)
//   'other' → (zh-CN, ru, ko, ja) англи текст lang="en"-тэй: Google монголоос биш англиас орчуулна
// Нэр бүх хэлэнд translate="no": mn үед кирилл, бусад үед латин (data/team.ts-ийн en).
// Анивчилтгүй солих gate (data-ui-i18n): useSiteLang.ts-ийн UiLangGate (Navbar render хийдэг).
export type TeamMode = UiMode;
export const useTeamMode = useUiMode;
// Хэлнээс хамаарах текстийн атрибутууд. key={mode}: хэл солигдоход элементийг бүтнээр нь шинээр үүсгэнэ —
// Google Translate текст node-уудыг <font>-оор сольсон байсан ч React-ийн patch эвдрэхгүй.
export function textProps(mode: TeamMode, kind: 'name' | 'text') {
  if (mode === 'mn') {
    return kind === 'name' ? { translate: 'no' as const, className: 'notranslate' } : { className: '' };
  }
  if (kind === 'name' || mode === 'en') return { lang: 'en', translate: 'no' as const, className: 'notranslate' };
  return { lang: 'en', className: '' };
}

export const pick = (v: Localized, mode: TeamMode) => (mode === 'mn' ? v.mn : v.en);

type Tag = 'span' | 'p' | 'h2' | 'h3';

// Нэг хэлт текст: <TeamText as="p" mode={mode} kind="text" value={m.bio} className="…" />
export function TeamText({
  as = 'span',
  mode,
  kind,
  value,
  className = '',
  id,
}: {
  as?: Tag;
  mode: TeamMode;
  kind: 'name' | 'text';
  value: Localized;
  className?: string;
  id?: string;
}) {
  const { className: extra, ...attrs } = textProps(mode, kind);
  const Component = as;
  return (
    <Component key={mode} id={id} data-ui-i18n="" {...attrs} className={`${extra} ${className}`.trim()}>
      {pick(value, mode)}
    </Component>
  );
}
