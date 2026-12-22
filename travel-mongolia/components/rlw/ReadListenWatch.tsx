import React from 'react';

import { pageLang } from '@/lib/i18n/page';
import { minutesOf, type RlwMedia } from '@/lib/readListenWatch';

import RlwClient, { type RlwLabels } from './RlwClient';

// «Унших / Сонсох / Үзэх» (2026-11-20-нд батлагдсан загвар). Хуудасны гарчгийн доор, бичвэрийг (children) ороож
// тавина. Бичлэг ч, аудио ч байхгүй бол children-ийг л буцаана — товчны мөр, client JS огт нэмэгдэхгүй.
// Бичвэр үргэлж server HTML-д (Үзэх горимд зөвхөн нуугдана), тиймээс SEO, «Агуулга»-ийн anchor хэвээр.
// Шошго lib/i18n/ui.ts-ийн rlw.* (/en/ хуудсанд англиар).
export default function ReadListenWatch({
  media,
  title,
  barClassName,
  children,
}: {
  media?: RlwMedia;
  title: string;
  // Товчны мөр, тоглуулагчийн хүрээний class (бүтэн өргөнтэй layout-д)
  barClassName?: string;
  children: React.ReactNode;
}) {
  if (!media || (!media.youtubeId && !media.audioUrl)) return <>{children}</>;
  const { t, locale } = pageLang();
  const audioMin = minutesOf(media.audioSeconds);
  const videoMin = minutesOf(media.videoSeconds);
  const labels: RlwLabels = {
    modes: t('rlw.modes'),
    read: t('rlw.read'),
    listen: t('rlw.listen'),
    watch: t('rlw.watch'),
    listenMin: audioMin ? t('rlw.min', { n: String(audioMin) }) : undefined,
    watchMin: videoMin ? t('rlw.min', { n: String(videoMin) }) : undefined,
    readText: t('rlw.readText'),
    playVideo: t('rlw.playVideo'),
    videoTitle: t('rlw.videoTitle', { x: title }),
    player: t('rlw.player'),
    play: t('rlw.play'),
    pause: t('rlw.pause'),
    back15: t('rlw.back15'),
    fwd15: t('rlw.fwd15'),
    seek: t('rlw.seek'),
    speed: t('rlw.speed'),
    contents: t('rlw.contents'),
    // «{n}-р хэсэг» — client-д n-ийг орлуулна
    chapter: t('rlw.chapter', { n: '{n}' }),
    close: t('rlw.close'),
  };
  return (
    <RlwClient media={media} title={title} labels={labels} lang={locale} barClassName={barClassName}>
      {children}
    </RlwClient>
  );
}
