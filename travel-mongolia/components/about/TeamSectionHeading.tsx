'use client';

import React from 'react';

import type { Localized } from '@/data/team';

import { TeamText, useTeamMode } from './teamLang';

// /about-us-ийн бүлгийн гарчиг + дэд тайлбар (Гүйцэтгэх баг / Executive Team г.м.). Хэлний дүрэм: teamLang.tsx
export default function TeamSectionHeading({ id, title, intro }: { id: string; title: Localized; intro: Localized }) {
  const mode = useTeamMode();
  return (
    <div className="mb-10 text-center md:mb-12">
      <TeamText
        as="h2"
        id={id}
        mode={mode}
        kind="text"
        value={title}
        className="text-2xl font-extrabold tracking-tight text-neutral-900 md:text-3xl"
      />
      <TeamText as="p" mode={mode} kind="text" value={intro} className="mx-auto mt-2 max-w-2xl text-neutral-600" />
    </div>
  );
}
