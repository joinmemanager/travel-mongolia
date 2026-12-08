import type { Access, CollectionConfig, Field, GlobalConfig } from 'payload';

import { AD_PLACEMENTS, AD_PLACEMENT_DEFAULTS, ADS_TAG, type AdPlacement, WIDE_IMAGE_HINT, WIDE_SETTINGS_HINT } from '../lib/adsConfig';

// Сурталчилгааны баннер (өөрсдийн / түншийн, AdSense биш). Сайт lib/ads.ts-ээр Local API-аар уншина,
// components/ads/AdSlot.tsx харуулна. Админы заавар: docs/admin/banner.md.
//
// Эрх: нэвтэрсэн хэрэглэгч л уншина (REST-ээр товлосон / идэвхгүй баннер ил гарахгүй); сайт overrideAccess-ээр.
// Ноорог (versions) байхгүй: «Идэвхтэй» чагт + эхлэх/дуусах огноогоор удирдана.

type Role = 'admin' | 'editor' | 'translator';
const roleOf = (req: any): Role | undefined => req?.user?.role;
const signedIn: Access = ({ req }) => !!req?.user;
const isEditor: Access = ({ req }) => roleOf(req) === 'admin' || roleOf(req) === 'editor';
const isAdmin: Access = ({ req }) => roleOf(req) === 'admin';

const PLACEMENT_LABELS: Record<AdPlacement, string> = {
  'header-below': '1. Цэсний (header) доор',
  'in-content': '2. Текстийн дунд (нийтлэл, аймаг, сум) — бичвэрийн бүтэн өргөн',
  sidebar: '3. Хажуу тал (зөвхөн компьютер)',
  'footer-above': '4. Footer-ийн дээр',
};

// Хадгалах / устгах бүрт: баннерын кэш + бүх хуудас (layout-д байрладаг тул). Импорт, Next-ээс гадуурх скриптэд алгасна.
async function revalidateAds(context?: any) {
  if (context?.skipRevalidate) return;
  try {
    const { revalidatePath, revalidateTag } = await import('next/cache');
    revalidateTag(ADS_TAG, { expire: 0 });
    revalidatePath('/', 'layout');
  } catch (err) {
    if (process.env.NEXT_RUNTIME) console.error('Сурталчилгаа: revalidate алдаа', err);
  }
}

const isUrl = (v: unknown) =>
  typeof v === 'string' && /^(https?:\/\/[^\s]+|\/[^\s]*)$/.test(v.trim())
    ? true
    : 'https://… эсвэл сайтын доторх /… хаяг оруулна уу.';

export const ads: CollectionConfig = {
  slug: 'ads',
  labels: { singular: 'Сурталчилгаа', plural: 'Сурталчилгаа' },
  admin: {
    useAsTitle: 'name',
    group: 'Сурталчилгаа',
    defaultColumns: ['name', 'placement', 'active', 'startsAt', 'endsAt', 'order'],
    description:
      'Сайтын баннер. Байрлал бүрт хамгийн бага «Дараалал»-тай идэвхтэй баннер гарна. Хэмжээ, байрлалыг асаах/унтраах: «Баннерын тохиргоо». Заавар: docs/admin/banner.md',
  },
  access: { read: signedIn, create: isEditor, update: isEditor, delete: isAdmin },
  hooks: {
    afterChange: [async ({ doc, context }) => (await revalidateAds(context), doc)],
    afterDelete: [async ({ doc, context }) => (await revalidateAds(context), doc)],
  },
  fields: [
    { name: 'name', label: 'Нэр', type: 'text', required: true, admin: { description: 'Дотоод нэр (жишээ: «Түнш X — 12-р сар»). GA4-ийн ad_click event-д ийм нэрээр орно.' } },
    {
      name: 'placement',
      label: 'Байрлал',
      type: 'select',
      required: true,
      defaultValue: 'header-below',
      options: AD_PLACEMENTS.map((p) => ({ label: PLACEMENT_LABELS[p], value: p })),
      admin: { position: 'sidebar' },
    },
    {
      name: 'imageDesktop',
      label: 'Зураг (компьютер)',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: { description: `Хэмжээ «Баннерын тохиргоо»-ныхтой ижил харьцаатай (жишээ нь 728×90 → 1456×180 зураг). ${WIDE_IMAGE_HINT.desktop}` },
    },
    {
      name: 'imageMobile',
      label: 'Зураг (утас)',
      type: 'upload',
      relationTo: 'media',
      admin: { description: `Заавал биш. Байхгүй бол утсанд компьютерийн зураг (жишээ нь 320×100 → 640×200). ${WIDE_IMAGE_HINT.mobile}` },
    },
    { name: 'href', label: 'Холбоос', type: 'text', required: true, validate: isUrl, admin: { description: 'Баннер дарахад шинэ цонхонд нээгдэх хаяг.' } },
    { name: 'alt', label: 'Alt текст', type: 'text', required: true, localized: true, admin: { description: 'Зургийн тайлбар (харагдахгүй үед, дэлгэц уншигчид). Англи хувилбар нь /en/ хуудсанд.' } },
    {
      name: 'pageScope',
      label: 'Аль хуудсанд',
      type: 'select',
      required: true,
      defaultValue: 'all',
      options: [
        { label: 'Бүх хуудас', value: 'all' },
        { label: 'Тодорхой хэсэг (жишээ нь /province)', value: 'sections' },
        { label: 'Тодорхой хуудсууд', value: 'pages' },
      ],
    },
    {
      name: 'sections',
      label: 'Хэсгүүд (мөр бүрт нэг)',
      type: 'textarea',
      admin: {
        condition: (data) => data?.pageScope === 'sections',
        description: 'Жишээ: /province — бүх аймаг, сумын хуудас. /about/history. /en/ хувилбарт ч мөн адил гарна.',
      },
    },
    {
      name: 'paths',
      label: 'Хуудсууд (мөр бүрт нэг)',
      type: 'textarea',
      admin: {
        condition: (data) => data?.pageScope === 'pages',
        description: 'Яг тэр хаяг: /province/arkhangai эсвэл https://travelhubmongolia.com/province/arkhangai. Нүүр хуудас: /',
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'startsAt', label: 'Эхлэх огноо', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' }, description: 'Хоосон бол шууд.' } },
        { name: 'endsAt', label: 'Дуусах огноо', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' }, description: 'Хоосон бол хугацаагүй.' } },
      ],
    },
    { name: 'active', label: 'Идэвхтэй', type: 'checkbox', defaultValue: true, index: true, admin: { position: 'sidebar' } },
    {
      name: 'showLabel',
      label: 'Шошго харуулах',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Асаавал баннерын дээр жижиг «Сурталчилгаа» (хэлээр: Advertisement г.м.) шошго гарна. Анхдагч: гарахгүй.',
      },
    },
    {
      name: 'order',
      label: 'Дараалал',
      type: 'number',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Нэг байрлалд олон баннер тохирвол хамгийн бага тоотой нь гарна.' },
    },
  ],
};

const placementGroup = (p: AdPlacement, label: string): Field => {
  const d = AD_PLACEMENT_DEFAULTS[p];
  // Бүтэн өргөнтэй байрлалд тоо нь пиксел биш, зөвхөн харьцаа (3 ба 1 = 3:1)
  const unit = d.wide ? '(харьцаа)' : '(px)';
  return {
    name: d.key,
    label,
    type: 'group',
    ...(d.wide && { admin: { description: WIDE_SETTINGS_HINT } }),
    fields: [
      { name: 'enabled', label: 'Асаалттай', type: 'checkbox', defaultValue: d.enabled },
      {
        type: 'row',
        fields: [
          { name: 'desktopWidth', label: `Компьютер: өргөн ${unit}`, type: 'number', defaultValue: d.desktop[0], min: 0.1 },
          { name: 'desktopHeight', label: `Компьютер: өндөр ${unit}`, type: 'number', defaultValue: d.desktop[1], min: 0.1 },
          ...(d.mobile
            ? ([
                { name: 'mobileWidth', label: `Утас: өргөн ${unit}`, type: 'number', defaultValue: d.mobile[0], min: 0.1 },
                { name: 'mobileHeight', label: `Утас: өндөр ${unit}`, type: 'number', defaultValue: d.mobile[1], min: 0.1 },
              ] as Field[])
            : []),
        ],
      },
    ],
  };
};

export const adSettings: GlobalConfig = {
  slug: 'ad-settings',
  label: 'Баннерын тохиргоо',
  admin: { group: 'Сурталчилгаа', description: 'Байрлал бүрийн хэмжээ, асаах/унтраах. Унтраасан байрлалд баннер огт гарахгүй (зай ч үлдэхгүй).' },
  access: { read: signedIn, update: isEditor },
  hooks: { afterChange: [async ({ doc, context }) => (await revalidateAds(context), doc)] },
  fields: AD_PLACEMENTS.map((p) => placementGroup(p, PLACEMENT_LABELS[p] + (p === 'sidebar' ? ' — утсанд харагдахгүй' : ''))),
};
