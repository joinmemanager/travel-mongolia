import Link from 'next/link';

import ComingSoon from '@/components/design/ComingSoon';
import ImageCard from '@/components/design/ImageCard';
import { IMAGES, type SiteImage } from '@/lib/images';
import { liveHref } from '@/lib/navigation';
import { SAMPLE_PREFIX } from '@/lib/localContent';
import { getNewsList, NEWS_BASE, newsDate } from '@/lib/news';
import { metaFor } from '@/lib/pageMeta';
import {
  getStories,
  STORY_CATEGORIES,
  type StoryCard,
  type StoryCategoryId,
} from '@/lib/stories';

// "Түүхүүд" хэсгийн Тойм (Монголыг нээ › Түүхүүд, docs/plan/section-layout.md). Өмнө нь "Түүх & өв" hub (ia-plan.md C10, 5в). Төлөв: live (lib/navigation.ts PAGE_STATUS).
// Сайтад байгаа хуудсуудын карт + Contentful-ын 'story' нийтлэлүүд (lib/stories.ts).
export const metadata = metaFor('/stories');

const CATEGORY_LABEL = Object.fromEntries(
  STORY_CATEGORIES.map((c) => [c.id, c.mn])
) as Record<StoryCategoryId, string>;

const LATEST_COUNT = 6;

// Одоо байгаа хуудсуудын картын зураг (Монголынх нь шалгагдсан, docs/plan/images.md).
// 6-р үед Contentful-ын Story төрлийн coverImage-ээр солигдоно.
const STORY_IMAGES: Record<string, SiteImage> = {
  heritage: IMAGES.chinggisStatue,
  hidden: IMAGES.redCliffs,
  'local-stories': IMAGES.herderBoy,
  magazine: IMAGES.gerStars,
  'top-lists': IMAGES.camels,
  culture: IMAGES.gerCamp,
  traditions: IMAGES.lakeGers,
  nature: IMAGES.whiteHorse,
  'nomadic-life': IMAGES.herdSnow,
  food: IMAGES.gerCamp,
  people: IMAGES.eagleHunter,
};

// Зурагтай карт (components/design/ImageCard)
function StoryCardView({ story }: { story: StoryCard }) {
  return (
    <ImageCard
      href={story.href}
      image={
        STORY_IMAGES[story.id] ||
        (story.imageUrl ? { src: story.imageUrl, alt: story.title } : IMAGES.gerStars)
      }
      eyebrow={CATEGORY_LABEL[story.category]}
      title={story.title}
      desc={story.excerpt}
    />
  );
}

export default async function StoriesHubPage() {
  // Production дээр нийтлэгдээгүй хуудас руу заасан картыг харуулахгүй
  // Мэдээний архив (lib/news.ts): /stories/news-ийн жагсаалттай ижил query → Data Cache-ийг хуваалцана
  const [stories, news] = await Promise.all([
    getStories().then((all) => all.filter((s) => liveHref(s.href))),
    liveHref(NEWS_BASE) ? getNewsList() : Promise.resolve([]),
  ]);
  // Бүх ангилал харагдана. "[ЖИШЭЭ]"-ээс бусад түүхгүй ангилалд "Тун удахгүй" блок.
  const categories = STORY_CATEGORIES;

  const featured = stories.filter((s) => s.featured);
  const latest = stories
    .filter((s) => !s.featured)
    .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))
    .slice(0, LATEST_COUNT);

  return (
    <div className="text-neutral-900">
      <p className="mb-12 max-w-3xl text-base sm:text-lg text-neutral-600 leading-relaxed">
        Монголын соёл, байгаль, нүүдэлчдийн амьдрал, хоол, хүмүүсийн тухай түүхүүд. Сэдвээ сонгоод уншаарай.
      </p>

      <div className="space-y-16">
        {/* Онцлох түүх */}
        {featured.length > 0 && (
          <section>
            <h2 className="mb-6 text-2xl sm:text-3xl font-black text-neutral-900">Онцлох түүх</h2>
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {featured.map((story) => (
                <li key={story.id}>
                  <StoryCardView story={story} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Сүүлийн түүхүүд */}
        {latest.length > 0 && (
          <section>
            <h2 className="mb-6 text-2xl sm:text-3xl font-black text-neutral-900">Сүүлийн түүхүүд</h2>
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {latest.map((story) => (
                <li key={story.id}>
                  <StoryCardView story={story} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Мэдээний архив (TIC): өмнө нь сайтын аль ч хуудаснаас холбоосгүй байсан (docs/plan/menu-orphans.md (а)) */}
        {news.length > 0 && (
          // id-гүй: «Сэдвийн жагсаалт»-д «Мэдээний архив» мөр (SECTION_PAGE_NAV) аль хэдийн бий, anchor давхардахгүй
          <section>
            <div className="flex flex-wrap gap-x-3 gap-y-1 items-baseline mb-2">
              <h2 className="text-2xl sm:text-3xl font-black text-neutral-900">Мэдээний архив</h2>
              <span className="text-sm text-neutral-500">{news.length} мэдээ</span>
            </div>
            <p className="mb-6 max-w-3xl text-neutral-600">
              touristinfocenter.mn сайтаас шилжүүлсэн аялал жуулчлал, соёл, байгалийн мэдээ.
            </p>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {news.slice(0, 3).map((n) => (
                <li key={n.id}>
                  <Link
                    href={`${NEWS_BASE}/${n.slug}`}
                    className="block p-5 h-full rounded-3xl border border-neutral-200 hover:border-[#15803d] transition-colors"
                  >
                    {n.publishedDate && (
                      <span className="block mb-2 text-xs font-semibold text-neutral-500">{newsDate(n.publishedDate)}</span>
                    )}
                    <span className="font-semibold text-neutral-900 line-clamp-3">{n.title}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={NEWS_BASE}
                  className="flex items-center justify-between p-6 h-full rounded-3xl bg-[#15803d] text-white font-bold hover:bg-emerald-800 transition-colors"
                >
                  Бүх мэдээ ({news.length})
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            </ul>
          </section>
        )}

        {/* Ангилал тус бүр */}
        {categories.map((category) => {
          const items = stories.filter((s) => s.category === category.id);
          const isEmpty = !items.some((s) => !s.title.startsWith(SAMPLE_PREFIX));
          return (
            <section key={category.id} id={category.id} className="scroll-mt-8">
              <div className="flex gap-3 items-baseline mb-6">
                <h2 className="text-2xl font-black text-neutral-900">{category.mn}</h2>
                <span className="text-[10px] font-medium tracking-wider text-neutral-400 uppercase">
                  {category.en}
                </span>
              </div>
              {isEmpty && (
                <div className="mb-6">
                  <ComingSoon title={`${category.mn}: түүхүүд удахгүй нэмэгдэнэ.`} />
                </div>
              )}
              <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((story) => (
                  <li key={story.id}>
                    <StoryCardView story={story} />
                  </li>
                ))}
                {category.id === 'photo-video' && liveHref('/stories/photo-video') && (
                  <li>
                    <Link
                      href="/stories/photo-video"
                      className="flex items-center justify-between p-6 h-full rounded-3xl bg-[#15803d] text-white font-bold hover:bg-emerald-800 transition-colors"
                    >
                      Бүх фото/видео түүх
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                )}
              </ul>
            </section>
          );
        })}
      </div>

    </div>
  );
}
