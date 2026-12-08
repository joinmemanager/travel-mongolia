import React from 'react';

import AdSlot from '@/components/ads/AdSlot';
import ImageCreditLine from '@/components/ImageCreditLine';
import { parseCredit } from '@/lib/imageCredit';
import { cdnImage } from '@/lib/imageUrl';
import { SITE_URL } from '@/lib/seo';

// Contentful Rich Text-ийг энгийн HTML болгон харуулна (догол мөр, гарчиг, жагсаалт, хүснэгт, ишлэл, холбоос,
// оруулсан зураг). Entry оруулгыг алгасна. Текст доторх мөр шилжилт (\n) <br> болно.
function renderText(value: string): React.ReactNode {
  if (!value.includes('\n')) return value;
  return value.split('\n').map((part, i) => (
    <React.Fragment key={i}>
      {i > 0 && <br />}
      {part}
    </React.Fragment>
  ));
}

// Сайтын доторх холбоос шинэ цонхонд нээгдэхгүй
function isInternal(uri: string): boolean {
  return uri.startsWith('/') || uri.startsWith(SITE_URL) || /^https?:\/\/(www\.)?travelhubmongolia\.com/.test(uri);
}

function renderNode(node: any, key: number): React.ReactNode {
  if (!node) return null;
  if (node.nodeType === 'text') {
    let el: React.ReactNode = renderText(node.value);
    for (const mark of node.marks || []) {
      if (mark.type === 'bold') el = <strong>{el}</strong>;
      if (mark.type === 'italic') el = <em>{el}</em>;
      if (mark.type === 'underline') el = <u>{el}</u>;
    }
    return <React.Fragment key={key}>{el}</React.Fragment>;
  }
  const children = (node.content || []).map((c: any, i: number) => renderNode(c, i));
  switch (node.nodeType) {
    case 'document':
      return <React.Fragment key={key}>{children}</React.Fragment>;
    case 'paragraph':
      return <p key={key} className="mb-4 text-base sm:text-lg leading-relaxed text-neutral-700">{children}</p>;
    // Контентын түвшинг HTML-д хадгална (SEO): heading-1/2 → <h2> (хуудас өөрийн H1-тэй тул H1 давхарлахгүй),
    // heading-3 → <h3>, 4–6 → <h4>. Харагдах байдал өмнөхтэй ижил (бүгд нэг загвартай байсан).
    case 'heading-1':
    case 'heading-2':
      return <h2 key={key} className="mt-8 mb-3 text-xl font-black text-neutral-900">{children}</h2>;
    case 'heading-3':
      return <h3 key={key} className="mt-8 mb-3 text-xl font-black text-neutral-900">{children}</h3>;
    case 'heading-4':
    case 'heading-5':
    case 'heading-6':
      return <h4 key={key} className="mt-8 mb-3 text-xl font-black text-neutral-900">{children}</h4>;
    case 'unordered-list':
      return <ul key={key} className="mb-4 space-y-2 list-disc pl-6 text-neutral-700">{children}</ul>;
    case 'ordered-list':
      return <ol key={key} className="mb-4 space-y-2 list-decimal pl-6 text-neutral-700">{children}</ol>;
    case 'list-item':
      return <li key={key}>{children}</li>;
    case 'blockquote':
      return <blockquote key={key} className="my-6 pl-4 border-l-4 border-[#15803d] italic text-neutral-700">{children}</blockquote>;
    case 'table':
      return (
        <div key={key} className="overflow-x-auto mb-6">
          <table className="w-full text-sm border-collapse [&_p]:mb-0 [&_p]:text-sm">
            <tbody>{children}</tbody>
          </table>
        </div>
      );
    case 'table-row':
      return <tr key={key} className="border-b border-neutral-200 align-top">{children}</tr>;
    case 'table-header-cell':
      return <th key={key} scope="col" className="p-3 text-left font-bold bg-neutral-50 [&_p]:font-bold [&_p]:text-neutral-900">{children}</th>;
    case 'table-cell':
      return <td key={key} className="p-3">{children}</td>;
    case 'hr':
      return <hr key={key} className="my-8 border-neutral-200" />;
    case 'hyperlink': {
      const uri = String(node.data?.uri || '');
      const internal = isInternal(uri);
      return (
        <a
          key={key}
          href={internal ? uri.replace(/^https?:\/\/(www\.)?travelhubmongolia\.com/, '') || '/' : uri}
          {...(internal ? {} : { target: '_blank', rel: 'noreferrer' })}
          className="text-[#15803d] underline"
        >
          {children}
        </a>
      );
    }
    case 'embedded-asset-block': {
      // Contentful SDK холбоосыг задалсан бол fields.file байна; задлаагүй (нийтлэгдээгүй asset) бол алгасна
      const f = node.data?.target?.fields;
      const url: string | undefined = f?.file?.url;
      if (!url || !String(f.file.contentType || 'image/').startsWith('image/')) return null;
      const src = url.startsWith('//') ? `https:${url}` : url;
      const dims = f.file.details?.image;
      const credit = parseCredit(f.description);
      return (
        <figure key={key} className="my-8">
          <img
            src={cdnImage(src, 1200)}
            alt={f.title || ''}
            width={dims?.width}
            height={dims?.height}
            loading="lazy"
            // 800px-ээс нарийн зургийг (сүлд, TIC-ийн жижиг зураг) сунгаж бүдгэрүүлэхгүй: өөрийн өргөнөөр, голд
            style={dims?.width && dims.width < 800 ? { maxWidth: dims.width } : undefined}
            className="mx-auto w-full h-auto rounded-2xl bg-neutral-100"
          />
          {credit && (
            <figcaption>
              <ImageCreditLine credit={credit} />
            </figcaption>
          )}
        </figure>
      );
    }
    default:
      return null;
  }
}

// withAd: «Текстийн дунд» сурталчилгааны байрлал (components/ads/AdSlot.tsx) — 2-р догол мөрийн дараа. Тэр догол мөр
// жагсаалт/хүснэгтийн оршил («…уул нурууд:») бол текстийг таслахгүйн тулд дараагийн тохирох догол мөрийн дараа; тохирох
// нь алга бол текстийн төгсгөлд. Хуудас бүрт зөвхөн үндсэн текстэд нэг удаа өгнө. Баннергүй үед юу ч нэмэгдэхгүй.
const inlineAd = <AdSlot placement="in-content" frame="my-8" />;
const LEAD_INTO = new Set(['unordered-list', 'ordered-list', 'table', 'embedded-asset-block']);
const plainText = (n: any): string => (n?.nodeType === 'text' ? String(n.value || '') : (n?.content || []).map(plainText).join(''));

const leadIn = (b: any) => b?.nodeType === 'paragraph' && /[:：]\s*$/.test(plainText(b));

function adPosition(blocks: any[]): number {
  const paragraphs = blocks.flatMap((b, i) => (b?.nodeType === 'paragraph' && plainText(b).trim() ? [i] : []));
  for (const i of paragraphs.slice(1)) {
    if (!LEAD_INTO.has(blocks[i + 1]?.nodeType) && !leadIn(blocks[i])) return i;
  }
  // Төгсгөлд: сүүлийн блок оршил мөр бол (жагсаалт нь дараагийн хэсэгт, жишээ нь «Дэлгэрэнгүй унших»-д) түүний өмнө
  const last = blocks.length - 1;
  return last > 0 && leadIn(blocks[last]) ? last - 1 : last;
}

export default function RichText({ document, withAd = false }: { document: any; withAd?: boolean }) {
  if (!document) return null;
  if (typeof document === 'string') {
    const p = <p className="mb-4 text-base sm:text-lg leading-relaxed whitespace-pre-line text-neutral-700">{document}</p>;
    return withAd ? <>{p}{inlineAd}</> : p;
  }
  const blocks: any[] = Array.isArray(document.content) ? document.content : [];
  if (!withAd || document.nodeType !== 'document' || !blocks.length) return <>{renderNode(document, 0)}</>;
  const after = adPosition(blocks);
  return (
    <>
      {blocks.map((b, i) => (
        <React.Fragment key={i}>
          {renderNode(b, i)}
          {i === after && inlineAd}
        </React.Fragment>
      ))}
    </>
  );
}
