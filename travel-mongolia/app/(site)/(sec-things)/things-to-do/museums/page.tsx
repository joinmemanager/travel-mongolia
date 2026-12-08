import Link from 'next/link';
import { connection } from 'next/server';
import React from 'react';

import PlaceList from '@/components/places/PlaceList';
import { ShortsRow } from '@/components/shorts/Shorts';
import { isPreviewEnv } from '@/lib/navigation';
import { metaFor } from '@/lib/pageMeta';
import { MUSEUMS_SHORTS_SLUG, shortsHref } from '@/lib/shorts';
import { getShortsTopic } from '@/lib/shortsData';
import { CATEGORY_INFO, CULTURE_CATEGORIES, getPlacesByCategory } from '@/lib/tourismPlaces';

// «Үзэх, хийх зүйлс → Музей, театр» (TIC cate17: музей, театр/урлагийн чуулга, соёлын төв/номын сан).
// «Түүх, соёлын аялал» (/things-to-do/culture) нь туршлагын картууд тул байгууллагын жагсаалтыг тусад нь.
// Ангилал бүр section[id] тул «Сэдвийн жагсаалт» дэд мөрөөр харуулна.
// Оршлын дараа «Музейн бичлэгүүд» (#videos): YouTube-ийн музейн playlist (lib/shorts.ts `museums`), бичлэггүй бол
// хэсэг гарахгүй. Бичлэг 24 цагийн fetch кэшээс; /api/revalidate?tag=shorts энэ хуудсыг ч шинэчилнэ.
export const revalidate = 604800;
export const metadata = metaFor('/things-to-do/museums');

export default async function MuseumsPage() {
  if (isPreviewEnv()) await connection();
  const [all, videos] = await Promise.all([
    getPlacesByCategory(CULTURE_CATEGORIES),
    getShortsTopic(MUSEUMS_SHORTS_SLUG).then((t) => t?.videos || []),
  ]);
  return (
    <div className="space-y-16">
      <p className="max-w-[70ch] text-base leading-relaxed sm:text-lg text-neutral-700">
        Улаанбаатар болон аймгийн төвүүдийн музей, театр, урлагийн чуулга, соёлын төв, номын сангууд: түүх,
        үзмэр, байршил.
      </p>
      {videos.length > 0 && (
        <section id="videos" data-toc="Музейн бичлэгүүд">
          <div className="flex flex-wrap gap-x-4 gap-y-1 justify-between items-baseline mb-5">
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl text-neutral-900">Музейн бичлэгүүд</h2>
            <Link href={shortsHref(MUSEUMS_SHORTS_SLUG)} className="text-sm font-bold text-[#15803d] hover:underline">
              Бүх бичлэг <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ShortsRow videos={videos} topic={MUSEUMS_SHORTS_SLUG} />
        </section>
      )}
      {CULTURE_CATEGORIES.map((c) => {
        const items = all.filter((p) => p.category === c);
        if (items.length === 0) return null;
        return (
          <section key={c} id={c} data-toc={CATEGORY_INFO[c].plural}>
            <h2 className="mb-6 text-2xl font-black tracking-tight sm:text-3xl text-neutral-900">
              {CATEGORY_INFO[c].plural} <span className="text-neutral-400">({items.length})</span>
            </h2>
            <PlaceList places={items} columns={2} />
          </section>
        );
      })}
    </div>
  );
}
