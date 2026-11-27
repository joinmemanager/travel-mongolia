'use client';

import React, { useEffect, useState } from 'react';

import type { Localized } from '@/data/team';
import { readSiteLang } from '@/components/useSiteLang';

// /about-us-ийн багийн текстийн хэлний дүрэм (сайтын хэл = googtrans cookie, components/useSiteLang.ts):
//   'mn'    → mn нэр, role, bio (одоогийнх шиг; Google Translate идэвхгүй)
//   'en'    → манай англи текст, translate="no" (Google-ийн орчуулга биш)
//   'other' → (zh-CN, ru, ko, ja) англи текст lang="en"-тэй: Google монголоос биш англиас орчуулна
// Нэр бүх хэлэнд translate="no": mn үед кирилл, бусад үед латин (data/team.ts-ийн en).
export type TeamMode = 'mn' | 'en' | 'other';

export function modeOf(lang: string): TeamMode {
  if (lang === 'mn') return 'mn';
  if (lang === 'en') return 'en';
  return 'other';
}

// SSR болон hydration-ий эхний render-т 'mn' (hydration алдаагүй). Дараа нь cookie-нээс уншиж солино.
// Сольсны дараа TEAM_HIDE_ID style-ийг (доорх TeamLangGate) устгаж текстийг харуулна.
export function useTeamMode(): TeamMode {
  // null = cookie хараахан уншаагүй (SSR, hydration): mn-ээр render хийнэ
  const [mode, setMode] = useState<TeamMode | null>(null);
  useEffect(() => {
    setMode(modeOf(readSiteLang()));
  }, []);
  useEffect(() => {
    // Шинэ mode-оор commit хийгдсэний дараа л: текст аль хэдийн солигдсон тул нуухаа болино
    if (mode) document.getElementById(TEAM_HIDE_ID)?.remove();
  }, [mode]);
  return mode ?? 'mn';
}

export const TEAM_HIDE_ID = 'team-lang-hide';
// Анивчилтгүй: хуудас parse хийгдэх үед (JS bundle ачаалагдахаас өмнө) cookie mn биш бол [data-team-i18n]
// текстийг visibility:hidden болгоно — зай нь хадгалагдана тул layout үсрэхгүй, кирилл нэр харагдахгүй.
// React hydrate хийж хэлээ солиход style-ийг устгана. JS ажиллахгүй бол 2.5 секундын дараа өөрөө арилна.
const GATE_SCRIPT = `(function(){try{var m=document.cookie.match(/googtrans=\\/mn\\/([a-zA-Z-]+)/);if(!m||m[1]==='mn'||document.getElementById('${TEAM_HIDE_ID}'))return;var s=document.createElement('style');s.id='${TEAM_HIDE_ID}';s.textContent='[data-team-i18n]{visibility:hidden}';document.head.appendChild(s);setTimeout(function(){s.remove()},2500)}catch(e){}})();`;

export function TeamLangGate() {
  return <script dangerouslySetInnerHTML={{ __html: GATE_SCRIPT }} />;
}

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
    <Component key={mode} id={id} data-team-i18n="" {...attrs} className={`${extra} ${className}`.trim()}>
      {pick(value, mode)}
    </Component>
  );
}
