// «Унших / Сонсох / Үзэх» горим (2026-11-20-нд батлагдсан загвар, components/rlw/).
// Payload-ийн талбарууд (payload/collections.ts RLW_FIELDS): youtubeUrl, youtubeDuration, audioFile, audioDuration,
// audioChapters — бүгд localized (тухайн хэлээр хоосон бол mn, payloadSource-ийн fallbackLocale).
// lib/cms/payloadSource.ts эдгээрийг entry.fields-д хуулна; энд хуудасны компонентод хэрэгтэй хэлбэрт буулгана.
// React-гүй (сервер, client, Payload-ийн validate хоёуланд).

export interface RlwChapter {
  // Аудионы эхлэх секунд
  start: number;
  // Бүлгийн нэр (байхгүй бол хуудасны тухайн дугаартай H2-ийн бичвэр)
  title?: string;
}

export interface RlwMedia {
  youtubeId?: string;
  // Босоо (9:16) бичлэг: Shorts холбоос эсвэл youtubeAspect = 'portrait'
  videoPortrait?: boolean;
  videoSeconds?: number;
  audioUrl?: string;
  audioType?: string;
  audioSeconds?: number;
  chapters: RlwChapter[];
}

// YouTube-ийн 11 тэмдэгтийн id: watch?v=, youtu.be/, /shorts/, /embed/, /live/ хэлбэрүүд, эсвэл id өөрөө
const YT_ID = /^[A-Za-z0-9_-]{11}$/;
export function youtubeIdOf(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  const s = url.trim();
  if (!s) return undefined;
  if (YT_ID.test(s)) return s;
  try {
    const u = new URL(s);
    const host = u.hostname.replace(/^(www\.|m\.|music\.)/, '');
    let id: string | null | undefined;
    if (host === 'youtu.be') id = u.pathname.split('/')[1];
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = u.searchParams.get('v');
      if (!id) {
        const m = u.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/?#]+)/);
        id = m?.[1];
      }
    }
    return id && YT_ID.test(id) ? id : undefined;
  } catch {
    return undefined;
  }
}

const seconds = (v: unknown): number | undefined => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.round(n) : undefined;
};

// Бичлэгийн харьцаа: youtubeAspect (auto | landscape = 16:9 | portrait = 9:16). auto бол /shorts/ холбоос → 9:16, бусад 16:9.
export const YOUTUBE_ASPECTS = ['auto', 'landscape', 'portrait'] as const;
export function isPortraitVideo(url: unknown, aspect: unknown): boolean {
  if (aspect === 'portrait') return true;
  if (aspect === 'landscape') return false;
  return typeof url === 'string' && /\/shorts\//i.test(url);
}

// Минутаар (товчны «· N мин»): 1-ээс бага бол 1
export const minutesOf = (s?: number) => (s ? Math.max(1, Math.round(s / 60)) : undefined);

// entry.fields → RlwMedia. Бичлэг ч, аудио ч байхгүй бол undefined (товчны мөр огт гарахгүй).
export function rlwOf(fields: any): RlwMedia | undefined {
  if (!fields) return undefined;
  const youtubeId = youtubeIdOf(fields.youtubeUrl);
  const a = fields.audioFile;
  const audioUrl: string | undefined = a && typeof a === 'object' && typeof a.url === 'string' && a.url ? a.url : undefined;
  if (!youtubeId && !audioUrl) return undefined;
  const chapters: RlwChapter[] = (Array.isArray(fields.audioChapters) ? fields.audioChapters : [])
    .map((c: any) => ({ start: Number(c?.start), title: typeof c?.title === 'string' && c.title.trim() ? c.title.trim() : undefined }))
    .filter((c: RlwChapter) => Number.isFinite(c.start) && c.start >= 0)
    .sort((x: RlwChapter, y: RlwChapter) => x.start - y.start);
  return {
    ...(youtubeId ? { youtubeId, videoSeconds: seconds(fields.youtubeDuration), videoPortrait: isPortraitVideo(fields.youtubeUrl, fields.youtubeAspect) } : {}),
    ...(audioUrl ? { audioUrl, audioType: a.mimeType || undefined, audioSeconds: seconds(fields.audioDuration) } : {}),
    chapters: audioUrl ? chapters : [],
  };
}

// Payload-ийн талбарын нэрс (payloadSource энэ жагсаалтаар хуулна)
export const RLW_FIELD_NAMES = ['youtubeUrl', 'youtubeDuration', 'youtubeAspect', 'audioFile', 'audioDuration', 'audioChapters'] as const;

// Энэ горимтой collection-ууд (payload/collections.ts)
export const RLW_COLLECTIONS = ['province', 'soum', 'place', 'heritagePlace', 'historyArticle', 'cultureArticle', 'destination'];
