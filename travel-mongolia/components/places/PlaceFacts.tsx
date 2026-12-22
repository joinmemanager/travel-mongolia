import Link from 'next/link';
import React from 'react';

import { Ui } from '@/components/i18n/Ui';
import { pageLang } from '@/lib/i18n/page';
import type { UiKey } from '@/lib/i18n/ui';
import { CATEGORY_INFO, provinceAnchor, type PlaceSummary } from '@/lib/tourismPlaces';

// Газрын товч мэдээлэл: ангилал (жагсаалт руу холбоостой), харьяалах аймаг (аймгийн хуудас руу), сум
export default function PlaceFacts({ place }: { place: PlaceSummary }) {
  // /en/... хуудсанд англиар (mn хуудсанд бичвэр, холбоос өмнөхтэй ижил)
  const { t, lp, isMn } = pageLang();
  const cat =
    place.category === 'city-monument' ? undefined
    : place.category === 'heritage-site' ? { label: t('place.heritageSite'), href: '/destination/heritage' }
    : CATEGORY_INFO[place.category] && { ...CATEGORY_INFO[place.category], label: t(`cat.${place.category}` as UiKey) };
  return (
    <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50">
      <h2 data-rlw-skip className="mb-3 text-sm font-bold text-neutral-900">{t('place.facts')}</h2>
      <dl className="space-y-3 text-sm">
        {cat && (
          <div>
            <dt className="text-xs font-bold tracking-wider uppercase text-neutral-500">{t('place.category')}</dt>
            <dd>
              <Link href={lp(cat.href)} className="font-semibold text-[#15803d] hover:underline">
                {cat.label}
              </Link>
            </dd>
          </div>
        )}
        {place.provinceTitle && (
          <div>
            <dt className="text-xs font-bold tracking-wider uppercase text-neutral-500">{t('place.province')}</dt>
            <dd>
              {place.provinceSlug ? (
                <Link href={lp(`/province/${place.provinceSlug}#${provinceAnchor(place.category)}`)} className="font-semibold text-[#15803d] hover:underline">
                  {place.provinceTitle}
                </Link>
              ) : (
                place.provinceTitle
              )}
            </dd>
          </div>
        )}
        {/* Сумын нэр орчуулагдаагүй (кирилл) бол орчуулгын хуудсанд харуулахгүй */}
        {place.soum && (isMn || !/[Ѐ-ӿ]/.test(place.soum)) && (
          <div>
            <Ui k="soum.orDistrict" as="dt" className="text-xs font-bold tracking-wider uppercase text-neutral-500" />
            <dd className="text-neutral-800">{place.soum}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}
