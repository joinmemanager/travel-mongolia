import React from 'react';

import { Ui } from '@/components/i18n/Ui';

// Сумын нэр («Цэнхэр сум»): төгсгөлийн « сум»-ыг толиос (lib/i18n/ui.ts `soum.unit`), Google Translate
// «Цэнхэр сум»-ыг «Blue arrow / Синяя стрелка / 蓝色箭头» гэж орчуулж байсан (2026-12-01). Нэрийн хэсэг нь
// Google-ээр орчуулагдана. « сум»-гүй нэр (дүүрэг, [lang] хуудасны орчуулсан нэр) өөрчлөгдөхгүй.
// Агуулга (Payload) хөндөхгүй, зөвхөн харуулах үед хуваана.
export const splitSoumName = (name: string): string | null => name.match(/^(.*\S)\s+сум$/)?.[1] ?? null;

export default function SoumName({ name }: { name: string }) {
  const stem = splitSoumName(name);
  if (!stem) return <>{name}</>;
  return (
    <>
      {stem} <Ui k="soum.unit" />
    </>
  );
}
