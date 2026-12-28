import { ALL_TOOLS } from './catalog.ts';
import { SUPPORTED_LANGS } from './i18n.ts';
import type { Lang } from './types.ts';

const TRUST_IDS = ['about', 'privacy', 'terms', 'contact'] as const;

export interface PdfUrlItem {
  label: string;
  url: string;
  category: string;
  priority: string;
}

interface PdfSection {
  heading: string;
  subtitle: string;
  items: PdfUrlItem[];
}

function pdfSafeAscii(raw: string): string {
  // Normalize common punctuation & strip non-WinAnsi chars so built-in Helvetica never garbles
  return raw
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfStr(raw: string): string {
  return pdfSafeAscii(raw)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function truncateText(raw: string, maxChars: number): string {
  const clean = pdfSafeAscii(raw);
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 3)}...`;
}

function buildSections(baseUrl: string): PdfSection[] {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const flagship = ALL_TOOLS.filter((t) => t.custom);

  const priorityItems: PdfUrlItem[] = [
    ...SUPPORTED_LANGS.map((l) => ({
      label: `Home (${l.toUpperCase()})`,
      url: `${cleanBase}/${l}`,
      category: 'home',
      priority: '1.0',
    })),
    {
      label: 'HTML Sitemap (EN)',
      url: `${cleanBase}/en/sitemap`,
      category: 'sitemap',
      priority: '0.7',
    },
    ...TRUST_IDS.map((id) => ({
      label: `${id.charAt(0).toUpperCase() + id.slice(1)} Page (EN)`,
      url: `${cleanBase}/en/${id}`,
      category: 'trust',
      priority: '0.6',
    })),
    ...flagship.map((t) => ({
      label: t.name.en,
      url: `${cleanBase}/en/${t.category}/${t.slug}`,
      category: t.category,
      priority: '0.9',
    })),
  ];

  const langMeta: Record<Lang, string> = {
    en: 'English (EN)',
    fr: 'French (FR)',
    es: 'Spanish (ES)',
    de: 'German (DE)',
    ar: 'Arabic (AR)',
  };

  const langSections: PdfSection[] = SUPPORTED_LANGS.map((lang) => {
    const items: PdfUrlItem[] = [
      {
        label: `Home [${lang.toUpperCase()}]`,
        url: `${cleanBase}/${lang}`,
        category: 'home',
        priority: '1.0',
      },
      {
        label: `HTML Sitemap [${lang.toUpperCase()}]`,
        url: `${cleanBase}/${lang}/sitemap`,
        category: 'sitemap',
        priority: '0.7',
      },
      ...TRUST_IDS.map((id) => ({
        label: `${id.charAt(0).toUpperCase() + id.slice(1)} [${lang.toUpperCase()}]`,
        url: `${cleanBase}/${lang}/${id}`,
        category: 'trust',
        priority: '0.6',
      })),
      ...ALL_TOOLS.map((t) => ({
        label: t.name.en,
        url: `${cleanBase}/${lang}/${t.category}/${t.slug}`,
        category: t.category,
        priority: t.custom ? '0.9' : '0.8',
      })),
    ];

    return {
      heading: `${langMeta[lang]} - All ${items.length} Pages`,
      subtitle: `Sitemap file: ${cleanBase}/sitemap-${lang}.xml`,
      items,
    };
  });

  return [
    {
      heading: `Priority Starter Pack (${priorityItems.length} Key URLs - Submit First!)`,
      subtitle: `Sitemap file: ${cleanBase}/sitemap-priority.xml`,
      items: priorityItems,
    },
    ...langSections,
  ];
}

interface PageDraft {
  commands: string[];
  linkAnnots: { rect: [number, number, number, number]; uri: string }[];
}

export function buildSeoIndexPdfString(baseUrl: string, dateStr?: string): string {
  const cleanBase = (baseUrl || 'https://example.com').replace(/\/+$/, '');
  const today = dateStr || new Date().toISOString().slice(0, 10);
  const sections = buildSections(cleanBase);

  // A4 dimensions in PDF points
  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const MARGIN_X = 36;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;
  const BOTTOM_Y = 44;

  const pages: PageDraft[] = [];
  let current: PageDraft = { commands: [], linkAnnots: [] };
  pages.push(current);

  const newPage = () => {
    current = { commands: [], linkAnnots: [] };
    pages.push(current);
    return PAGE_H - 46;
  };

  let y = PAGE_H - 40;

  // Brand Title Banner on Page 1
  const bannerH = 74;
  current.commands.push('0.145 0.388 0.651 rg'); // #2563A6
  current.commands.push(`${MARGIN_X} ${y - bannerH} ${CONTENT_W} ${bannerH} re f`);
  current.commands.push('1 1 1 rg');
  current.commands.push(`BT /F2 17 Tf ${MARGIN_X + 18} ${y - 30} Td (calculator - Google Search Console URL Index) Tj ET`);
  current.commands.push(`BT /F1 9.5 Tf ${MARGIN_X + 18} ${y - 48} Td (Manual indexing checklist: 600 pages across 5 languages + 28 priority starter URLs) Tj ET`);
  current.commands.push(`BT /F1 8.5 Tf ${MARGIN_X + 18} ${y - 63} Td (Domain: ${escapePdfStr(cleanBase)}  |  Generated: ${escapePdfStr(today)}) Tj ET`);
  y -= bannerH + 16;

  // Quick 3-step guide box
  const guideH = 44;
  current.commands.push('0.965 0.973 0.988 rg'); // #F6F8FC
  current.commands.push('0.882 0.906 0.941 RG 0.7 w'); // #E1E7F0
  current.commands.push(`${MARGIN_X} ${y - guideH} ${CONTENT_W} ${guideH} re B`);
  current.commands.push('0.098 0.137 0.204 rg'); // #192334
  current.commands.push(`BT /F2 8.5 Tf ${MARGIN_X + 12} ${y - 16} Td (How to index fast:) Tj ET`);
  current.commands.push('0.322 0.384 0.467 rg'); // #526277
  current.commands.push(`BT /F1 8 Tf ${MARGIN_X + 12} ${y - 29} Td (1. Submit sitemap-priority.xml first in Google Search Console.   2. Request Indexing for the 28 Priority URLs below.) Tj ET`);
  current.commands.push(`BT /F1 8 Tf ${MARGIN_X + 12} ${y - 39} Td (3. Once indexed, submit sitemap-en.xml, fr, es, de, and ar gradually. Every URL below is clickable.) Tj ET`);
  y -= guideH + 18;

  for (const section of sections) {
    // Ensure space for section heading + at least 3 rows
    if (y < BOTTOM_Y + 95) {
      y = newPage();
    }

    // Section Header Bar
    current.commands.push('0.929 0.957 0.988 rg'); // #EDF4FC
    current.commands.push(`${MARGIN_X} ${y - 28} ${CONTENT_W} 28 re f`);
    current.commands.push('0.145 0.388 0.651 rg'); // left accent strip
    current.commands.push(`${MARGIN_X} ${y - 28} 3.5 28 re f`);
    current.commands.push('0.098 0.137 0.204 rg');
    current.commands.push(`BT /F2 10.5 Tf ${MARGIN_X + 11} ${y - 13} Td (${escapePdfStr(section.heading)}) Tj ET`);
    current.commands.push('0.322 0.384 0.467 rg');
    current.commands.push(`BT /F1 7.5 Tf ${MARGIN_X + 11} ${y - 23} Td (${escapePdfStr(truncateText(section.subtitle, 96))}) Tj ET`);
    y -= 34;

    // Rows
    const rowH = 17.5;
    section.items.forEach((item, idx) => {
      if (y - rowH < BOTTOM_Y) {
        y = newPage();
        // Repeat compact section continuation header
        current.commands.push('0.95 0.96 0.98 rg');
        current.commands.push(`${MARGIN_X} ${y - 16} ${CONTENT_W} 16 re f`);
        current.commands.push('0.322 0.384 0.467 rg');
        current.commands.push(`BT /F2 8 Tf ${MARGIN_X + 8} ${y - 11} Td (${escapePdfStr(`${section.heading} (cont.)`)}) Tj ET`);
        y -= 20;
      }

      if (idx % 2 === 1) {
        current.commands.push('0.973 0.980 0.992 rg');
        current.commands.push(`${MARGIN_X} ${y - rowH} ${CONTENT_W} ${rowH} re f`);
      }

      // Checkbox square [ ]
      current.commands.push('0.72 0.78 0.85 RG 0.6 w');
      current.commands.push(`${MARGIN_X + 5} ${y - 12.5} 7.5 7.5 re S`);

      // Row number + Tool Label
      current.commands.push('0.098 0.137 0.204 rg');
      const titleText = truncateText(`${idx + 1}. ${item.label}`, 34);
      current.commands.push(`BT /F1 7.2 Tf ${MARGIN_X + 18} ${y - 11.2} Td (${escapePdfStr(titleText)}) Tj ET`);

      // Clickable URL
      current.commands.push('0.145 0.388 0.651 rg');
      const displayUrl = truncateText(item.url, 68);
      const urlX = MARGIN_X + 168;
      current.commands.push(`BT /F1 6.7 Tf ${urlX} ${y - 11.2} Td (${escapePdfStr(displayUrl)}) Tj ET`);
      current.linkAnnots.push({
        rect: [urlX, y - rowH + 2, MARGIN_X + CONTENT_W - 26, y - 2],
        uri: item.url,
      });

      // Priority tag
      current.commands.push('0.459 0.522 0.608 rg');
      current.commands.push(`BT /F1 6.5 Tf ${MARGIN_X + CONTENT_W - 20} ${y - 11.2} Td (${escapePdfStr(item.priority)}) Tj ET`);

      y -= rowH;
    });

    y -= 14;
  }

  // Add subtle footers with page numbers
  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    p.commands.push('0.882 0.906 0.941 RG 0.5 w');
    p.commands.push(`${MARGIN_X} 32 m ${MARGIN_X + CONTENT_W} 32 l S`);
    p.commands.push('0.459 0.522 0.608 rg');
    p.commands.push(`BT /F1 7.5 Tf ${MARGIN_X} 21 Td (calculator - SEO Indexing Checklist (${escapePdfStr(cleanBase)})) Tj ET`);
    p.commands.push(`BT /F1 7.5 Tf ${PAGE_W - MARGIN_X - 54} 21 Td (Page ${idx + 1} of ${totalPages}) Tj ET`);
  });

  // Assemble PDF 1.4 objects
  const objects: string[] = [];
  const addObj = (body: string) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObj(''); // 1
  const pagesId = addObj(''); // 2
  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

  const pageObjIds: number[] = [];

  for (const page of pages) {
    const stream = page.commands.join('\n');
    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);

    const annotIds: number[] = [];
    for (const a of page.linkAnnots) {
      const [x1, y1, x2, y2] = a.rect.map((n) => n.toFixed(1));
      const safeUri = a.uri.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      const annotId = addObj(
        `<< /Type /Annot /Subtype /Link /Rect [${x1} ${y1} ${x2} ${y2}] /Border [0 0 0] /A << /S /URI /URI (${safeUri}) >> >>`
      );
      annotIds.push(annotId);
    }

    const annotsEntry = annotIds.length > 0 ? `/Annots [${annotIds.map((id) => `${id} 0 R`).join(' ')}]` : '';
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R ${annotsEntry} >>`
    );
    pageObjIds.push(pageId);
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>`;

  // Build final binary-safe ASCII PDF with byte offsets
  let out = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let i = 0; i < objects.length; i += 1) {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = out.length;
  out += `xref\n0 ${objects.length + 1}\n`;
  out += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return out;
}
