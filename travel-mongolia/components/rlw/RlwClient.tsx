'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { RlwMedia } from '@/lib/readListenWatch';

// «Унших / Сонсох / Үзэх»-ийн client хэсэг (components/rlw/ReadListenWatch.tsx-ээс). Горим солиход хуудас дахин
// ачаалахгүй (state). CLS: товчны мөр server HTML-д тогтмол өндөртэй; Үзэх/Сонсох нь зөвхөн дарсны дараа гарна
// (хэрэглэгчийн үйлдлээс хойших өөрчлөлт CLS-д тооцогдохгүй), аудио тоглуулагч fixed байрлалтай.

export interface RlwLabels {
  modes: string;
  read: string;
  listen: string;
  watch: string;
  listenMin?: string;
  watchMin?: string;
  readText: string;
  playVideo: string;
  videoTitle: string;
  player: string;
  play: string;
  pause: string;
  back15: string;
  fwd15: string;
  seek: string;
  speed: string;
  contents: string;
  chapter: string;
  close: string;
}

type Mode = 'read' | 'listen' | 'watch';

const GREEN = '#15803d';

// GA4 (сайтын нэг gtag, layout.tsx-д хүрэхгүй): gtag байхгүй бол юу ч хийхгүй
function track(mode: Mode, lang: string) {
  const w = window as any;
  if (typeof w.gtag === 'function') w.gtag('event', 'rlw_mode', { mode, lang });
}

export default function RlwClient({
  media,
  title,
  labels,
  lang,
  barClassName = '',
  children,
}: {
  media: RlwMedia;
  title: string;
  labels: RlwLabels;
  lang: string;
  // Товчны мөр, Үзэх-ийн тоглуулагчийн хүрээ (жишээ нь аймгийн хуудсанд max-w-7xl px-…)
  barClassName?: string;
  children: React.ReactNode;
}) {
  const [mode, setMode] = useState<Mode>('read');
  const bodyRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  const prevMode = useRef<Mode>('read');
  const choose = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    track(next, lang);
  };

  // Үзэх горимд орох/гарахад бичвэр нуугдаж/гарч ирэх тул товчны мөр дэлгэцээс гарсан бол түүн рүү гүйлгэнэ
  // (тоглуулагч эсвэл бичвэрийн эхлэл харагдана). Render-ийн дараа хэмжинэ.
  useEffect(() => {
    const was = prevMode.current;
    prevMode.current = mode;
    if (mode !== 'watch' && was !== 'watch') return;
    const row = rowRef.current;
    if (!row) return;
    const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
    if (row.getBoundingClientRect().top < nav) row.scrollIntoView({ block: 'start' });
  }, [mode]);

  const pill = (m: Mode, label: string, extra: string | undefined, icon: React.ReactNode) => {
    const active = mode === m;
    return (
      <button
        type="button"
        onClick={() => choose(m)}
        aria-pressed={active}
        className={`inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3 sm:px-4 h-9 sm:h-10 text-[13px] sm:text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d] ${
          active ? 'border-[#15803d] bg-[#15803d] text-white' : 'border-neutral-300 bg-white text-neutral-700 hover:border-[#15803d] hover:text-[#15803d]'
        }`}
      >
        <span aria-hidden="true" className="hidden sm:inline-flex">
          {icon}
        </span>
        <span>
          {label}
          {extra && <span className="font-normal opacity-80"> · {extra}</span>}
        </span>
      </button>
    );
  };

  return (
    <>
      <div ref={rowRef} role="group" aria-label={labels.modes} className={`flex gap-2 mb-6 scroll-mt-[calc(var(--nav-h,64px)+1rem)] ${barClassName}`}>
        {pill('read', labels.read, undefined, <IconBook />)}
        {media.audioUrl && pill('listen', labels.listen, labels.listenMin, <IconHeadphones />)}
        {media.youtubeId && pill('watch', labels.watch, labels.watchMin, <IconPlay />)}
      </div>

      {mode === 'watch' && media.youtubeId && (
        <div className={barClassName}>
          <WatchPanel id={media.youtubeId} portrait={!!media.videoPortrait} labels={labels} onRead={() => choose('read')} />
        </div>
      )}

      <div ref={bodyRef} hidden={mode === 'watch'} className={mode === 'listen' ? 'pb-28' : undefined}>
        {children}
      </div>

      {mode === 'listen' && media.audioUrl && (
        <AudioBar media={media} title={title} labels={labels} bodyRef={bodyRef} onClose={() => choose('read')} />
      )}
    </>
  );
}

// ------------------------------------------------------------------ Үзэх: lite YouTube (facade)
// Дарах хүртэл iframe ачаалахгүй (зөвхөн i.ytimg.com-ийн нэг зураг), дарахад youtube-nocookie-ийн тоглуулагч autoplay.
// Босоо (Shorts, 9:16) бичлэг: 9:16 хүрээ голдоо, өндөр нь дэлгэцийн 80%-иас хэтрэхгүй (өргөн = min(100%, 80svh·9/16)),
// тиймээс хар зурвасгүй. Зураг: босоо oar2, алга бол hqdefault (4:3, хажуудаа хар)-ийг object-cover-оор голоос нь тайрна.
const PORTRAIT_BOX: React.CSSProperties = { width: 'min(100%, calc(80svh * 9 / 16))', aspectRatio: '9 / 16' };
function WatchPanel({ id, portrait, labels, onRead }: { id: string; portrait: boolean; labels: RlwLabels; onRead: () => void }) {
  const [playing, setPlaying] = useState(false);
  // Босоо бичлэгт YouTube-ийн босоо thumbnail (oar2, Shorts-д л байдаг); алга бол (404 эсвэл 120px-ийн саарал орлуулга) hqdefault
  const [thumb, setThumb] = useState(portrait ? 'oar2' : 'hqdefault');
  const fallback = () => setThumb('hqdefault');
  const warm = useRef(false);
  // Хулгана дээр нь очиход холболтыг урьдчилан нээнэ (дарахад хурдан эхэлнэ)
  const preconnect = () => {
    if (warm.current) return;
    warm.current = true;
    for (const href of ['https://www.youtube-nocookie.com', 'https://www.google.com', 'https://i.ytimg.com']) {
      const l = document.createElement('link');
      l.rel = 'preconnect';
      l.href = href;
      document.head.appendChild(l);
    }
  };
  return (
    <div className={portrait ? 'mb-10 flex flex-col items-center' : 'mb-10'}>
      <div
        data-rlw-aspect={portrait ? '9:16' : '16:9'}
        style={portrait ? PORTRAIT_BOX : undefined}
        className={`overflow-hidden relative bg-black rounded-2xl shadow-sm ${portrait ? 'mx-auto' : 'w-full aspect-video'}`}
      >
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
            title={labels.videoTitle}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            onPointerEnter={preconnect}
            onFocus={preconnect}
            aria-label={`${labels.playVideo}: ${labels.videoTitle}`}
            className="group absolute inset-0 w-full h-full cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${id}/${thumb}.jpg`}
              alt=""
              width={portrait ? 270 : 480}
              height={portrait ? 480 : 360}
              onError={thumb !== 'hqdefault' ? fallback : undefined}
              onLoad={(e) => thumb !== 'hqdefault' && e.currentTarget.naturalWidth <= 120 && fallback()}
              decoding="async"
              className="object-cover absolute inset-0 w-full h-full"
            />
            <span className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/10" />
            <span className="flex absolute top-1/2 left-1/2 justify-center items-center w-16 h-16 rounded-full shadow-lg transition-transform -translate-x-1/2 -translate-y-1/2 sm:w-20 sm:h-20 bg-[#15803d] group-hover:scale-105">
              <svg viewBox="0 0 24 24" className="ml-1 w-7 h-7 text-white sm:w-8 sm:h-8" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={onRead}
        className="inline-flex gap-2 items-center px-5 mt-5 h-10 text-sm font-semibold rounded-full border transition-colors border-[#15803d] text-[#15803d] hover:bg-emerald-50"
      >
        <IconBook />
        {labels.readText}
      </button>
    </div>
  );
}

// ------------------------------------------------------------------ Сонсох: доод талын sticky тоглуулагч
const SPEEDS = [1, 1.25, 1.5, 0.75];

const clock = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
};

// «Дэлгэрэнгүй унших»-ийн (components/province/ReadMore) хаалттай хэсэг эсвэл <details> доторх H2 руу үсрэхэд нээнэ
function reveal(el: HTMLElement) {
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (p instanceof HTMLDetailsElement) p.open = true;
    if (p.id && p.classList.contains('hidden')) {
      const btn = document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(p.id)}"][aria-expanded="false"]`);
      btn?.click();
    }
  }
}

interface Chapter {
  start: number;
  title: string;
  el?: HTMLElement;
}

function AudioBar({
  media,
  title,
  labels,
  bodyRef,
  onClose,
}: {
  media: RlwMedia;
  title: string;
  labels: RlwLabels;
  bodyRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(media.audioSeconds || 0);
  const [speed, setSpeed] = useState(1);
  const [showToc, setShowToc] = useState(false);
  const [chapters, setChapters] = useState<Chapter[]>([]);

  // Бүлэг ↔ бичвэрийн H2 (дарааллаар). Нэргүй бүлэгт H2-ийн бичвэр, H2 ч алга бол «N-р хэсэг».
  useEffect(() => {
    // Бичвэрийн H2 л: хуудасны бүтцийн гарчиг (data-rlw-skip — «Товч мэдээлэл», аймгийн хэсгийн гарчиг г.м.) тооцохгүй
    // H2 байхгүй бичвэрт (TIC-ээс шилжсэн зарим нийтлэл H4-өөр бүлэглэсэн) хамгийн дээд түвшний гарчиг
    const headsOf = (tag: string) =>
      Array.from(bodyRef.current?.querySelectorAll<HTMLElement>(tag) || []).filter((h) => !h.closest('[data-rlw-skip]'));
    const heads = ['h2', 'h3', 'h4'].map(headsOf).find((list) => list.length) || [];
    setChapters(
      media.chapters.map((c, i) => ({
        start: c.start,
        title: c.title || heads[i]?.textContent?.trim() || labels.chapter.replace('{n}', String(i + 1)),
        el: heads[i],
      }))
    );
  }, [bodyRef, media.chapters, labels.chapter]);

  const current = useMemo(() => {
    let idx = -1;
    chapters.forEach((c, i) => {
      if (time + 0.25 >= c.start) idx = i;
    });
    return idx;
  }, [chapters, time]);

  // Одоо сонсож буй H2-ийг тодруулна (layout өөрчлөхгүй: өнгө, box-shadow)
  useEffect(() => {
    const el = chapters[current]?.el;
    if (!el) return;
    const prev = { color: el.style.color, background: el.style.backgroundColor, shadow: el.style.boxShadow, radius: el.style.borderRadius };
    el.style.color = GREEN;
    el.style.backgroundColor = '#ecfdf5';
    el.style.boxShadow = '0 0 0 6px #ecfdf5';
    el.style.borderRadius = '4px';
    el.setAttribute('data-rlw-current', '');
    return () => {
      el.style.color = prev.color;
      el.style.backgroundColor = prev.background;
      el.style.boxShadow = prev.shadow;
      el.style.borderRadius = prev.radius;
      el.removeAttribute('data-rlw-current');
    };
  }, [chapters, current]);

  // Горим нээгдмэгц тоглуулна (товч дарсан үйлдлийн дараа тул браузер зөвшөөрнө)
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.play().catch(() => setPlaying(false));
    if ('mediaSession' in navigator && typeof (window as any).MediaMetadata === 'function') {
      navigator.mediaSession.metadata = new (window as any).MediaMetadata({ title, artist: 'Travel Hub Mongolia' });
    }
    return () => a.pause();
  }, [title]);

  // Esc → хаах
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showToc) setShowToc(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showToc, onClose]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  };
  const seekTo = useCallback((s: number) => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = Math.max(0, Math.min(s, a.duration || s));
    setTime(a.currentTime);
  }, []);
  const jump = (c: Chapter) => {
    seekTo(c.start);
    audioRef.current?.play().catch(() => {});
    const el = c.el;
    if (el) {
      reveal(el);
      el.style.scrollMarginTop = 'calc(var(--nav-h, 64px) + 1.5rem)';
      // reveal()-ийн дараах React render-ийг хүлээнэ (хаалттай байсан хэсэг нээгдсэний дараа гүйлгэнэ)
      setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }
    setShowToc(false);
  };
  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  const pct = duration ? Math.min(100, (time / duration) * 100) : 0;
  const iconBtn =
    'inline-flex shrink-0 items-center justify-center rounded-full w-9 h-9 text-neutral-700 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-[#15803d]';

  return (
    <div role="region" aria-label={labels.player} className="fixed inset-x-0 bottom-0 z-50">
      {showToc && chapters.length > 0 && (
        <div className="mx-auto mb-2 max-w-3xl px-3">
          <nav aria-label={labels.contents} className="overflow-y-auto p-2 max-h-[50vh] bg-white rounded-2xl border shadow-xl border-neutral-200">
            <p className="px-3 pt-2 pb-1 text-xs font-bold tracking-wide uppercase text-neutral-500">{labels.contents}</p>
            <ol>
              {chapters.map((c, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => jump(c)}
                    aria-current={i === current ? 'true' : undefined}
                    className={`flex gap-3 justify-between items-baseline px-3 py-2 w-full text-left rounded-lg text-sm ${
                      i === current ? 'bg-emerald-50 font-semibold text-[#15803d]' : 'text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    <span>{c.title}</span>
                    <span className="text-xs tabular-nums text-neutral-500">{clock(c.start)}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      )}

      <div className="bg-white border-t shadow-[0_-4px_20px_rgba(0,0,0,0.08)] border-neutral-200 pb-[env(safe-area-inset-bottom)]">
        {/* Явц: дарж/чирж байрлал сонгоно */}
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={1}
          value={Math.min(time, duration || 0)}
          onChange={(e) => seekTo(Number(e.target.value))}
          aria-label={labels.seek}
          aria-valuetext={`${clock(time)} / ${clock(duration)}`}
          className="block w-full h-1.5 appearance-none cursor-pointer accent-[#15803d]"
          style={{ background: `linear-gradient(to right, ${GREEN} ${pct}%, #e5e5e5 ${pct}%)` }}
        />
        <div className="flex gap-1 items-center px-2 mx-auto max-w-3xl h-14 sm:gap-2 sm:px-4">
          <button type="button" onClick={() => seekTo(time - 15)} aria-label={labels.back15} className={iconBtn}>
            <IconBack15 />
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? labels.pause : labels.play}
            className="inline-flex justify-center items-center w-11 h-11 text-white rounded-full shrink-0 bg-[#15803d] hover:bg-[#166534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d]"
          >
            {playing ? <IconPause /> : <IconPlay className="ml-0.5 w-5 h-5" />}
          </button>
          <button type="button" onClick={() => seekTo(time + 15)} aria-label={labels.fwd15} className={iconBtn}>
            <IconFwd15 />
          </button>

          <div className="flex-1 px-1 min-w-0 sm:px-2">
            <p className="text-sm font-semibold truncate text-neutral-900">
              {current >= 0 && chapters[current] ? chapters[current].title : title}
            </p>
            <p className="text-xs tabular-nums text-neutral-500">
              {clock(time)} / {clock(duration)}
            </p>
          </div>

          <button
            type="button"
            onClick={cycleSpeed}
            aria-label={`${labels.speed}: ${speed}×`}
            className="px-2 h-9 text-xs font-bold tabular-nums rounded-full shrink-0 text-neutral-700 hover:bg-neutral-100"
          >
            {speed}×
          </button>
          {chapters.length > 0 && (
            <button
              type="button"
              onClick={() => setShowToc((v) => !v)}
              aria-expanded={showToc}
              aria-label={labels.contents}
              className={`${iconBtn} ${showToc ? 'bg-emerald-50 text-[#15803d]' : ''}`}
            >
              <IconList />
            </button>
          )}
          <button type="button" onClick={onClose} aria-label={labels.close} className={iconBtn}>
            <IconClose />
          </button>
        </div>
      </div>

      <audio
        ref={audioRef}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setDuration(e.currentTarget.duration)}
      >
        <source src={media.audioUrl} type={media.audioType} />
      </audio>
    </div>
  );
}

// ------------------------------------------------------------------ Дүрс (inline SVG, 16–20px)
const svg = 'w-4 h-4';
function IconBook() {
  return (
    <svg viewBox="0 0 24 24" className={svg} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}
function IconHeadphones() {
  return (
    <svg viewBox="0 0 24 24" className={svg} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
      <path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z" />
    </svg>
  );
}
function IconPlay({ className = svg }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
function IconPause() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
      <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
    </svg>
  );
}
function IconBack15() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <text x="12" y="15.5" textAnchor="middle" fontSize="7.5" fill="currentColor" stroke="none" fontWeight="700">15</text>
    </svg>
  );
}
function IconFwd15() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <text x="12" y="15.5" textAnchor="middle" fontSize="7.5" fill="currentColor" stroke="none" fontWeight="700">15</text>
    </svg>
  );
}
function IconList() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}
function IconClose() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
