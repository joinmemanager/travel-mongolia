'use client';

import React from 'react';

import { useNativeLang } from '@/components/useSiteLang';
import type { ImageCredit } from '@/lib/imageCredit';

// Зургийн доорх жижиг зохиогчийн тайлбар («Зураг: Нэр / Wikimedia Commons, CC BY-SA 4.0»)
export default function ImageCreditLine({
  credit,
  className = 'mt-2 text-xs text-neutral-500',
}: {
  credit?: ImageCredit;
  className?: string;
}) {
  // Орчуулгын хуудсанд (/en/..., UiLangProvider) «Зураг:» → «Photo:»; монгол сайтад хэвээр
  const native = useNativeLang();
  if (!credit) return null;
  const text = native && native !== 'mn' ? credit.text.replace(/^Зураг:\s*/, 'Photo: ') : credit.text;
  return (
    <span className={`block ${className}`}>
      {credit.href ? (
        <a href={credit.href} target="_blank" rel="noreferrer" className="underline decoration-dotted underline-offset-2 hover:decoration-solid">
          {text}
        </a>
      ) : (
        text
      )}
    </span>
  );
}
