import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Printer,
} from 'lucide-react';
import { ALL_TOOLS, CATEGORY_IDS, getToolById } from '../shared/catalog';
import { CATEGORY_LABELS, LANGUAGES, TRUST_CONTENT, UI, tText } from '../shared/i18n';
import {
  DEFAULT_SITE_URL,
  HOME_SEO_META,
  buildToolSeoDescription,
  buildToolSeoTitle,
  buildTrustSeoTitle,
} from '../shared/seo';
import { buildSeoIndexPdfString } from '../shared/seoPdf';
import { CatalogTool, CategoryId, Lang, TrustPageId } from '../shared/types';
import { AdSlot } from './AdSlot';

interface SitemapPageProps {
  lang: Lang;
  onGoHome: (category?: CategoryId | 'all') => void;
  onSelectTool: (tool: CatalogTool) => void;
  onOpenTrust: (page: TrustPageId) => void;
  onChangeLang: (lang: Lang) => void;
}

const TRUST_PAGES: TrustPageId[] = ['about', 'privacy', 'terms', 'contact'];

export const SITEMAP_COPY: Record<
  Lang,
  {
    navLabel: string;
    title: string;
    description: string;
    mainPagesHeading: string;
    languagesHeading: string;
    xmlHeading: string;
    xmlHint: string;
    xmlLinkLabel: string;
    priorityLinkLabel: string;
    robotsLinkLabel: string;
    toolsCount: (n: number) => string;
    exportHeading: string;
    exportHint: string;
    domainLabel: string;
    domainPlaceholder: string;
    downloadPdf: string;
    downloadCsv: string;
    downloadTxt: string;
    printPdf: string;
    previewHeading: string;
    previewHint: string;
    copied: string;
    copyUrl: string;
  }
> = {
  en: {
    navLabel: 'Sitemap',
    title: 'Sitemap & Google Indexing Pack',
    description: 'Browse every page, language version, and free online calculator — ready to submit manually in Google Search Console.',
    mainPagesHeading: 'Main pages',
    languagesHeading: 'Languages',
    xmlHeading: 'Search engine files',
    xmlHint: 'Split into lightweight XML sitemaps for faster Google Search Console crawling.',
    xmlLinkLabel: 'Sitemap Index (sitemap.xml)',
    priorityLinkLabel: 'Priority Starter (sitemap-priority.xml)',
    robotsLinkLabel: 'Robots file (robots.txt)',
    toolsCount: (n) => `${n} calculators`,
    exportHeading: 'Download all 600 URLs for manual indexing',
    exportHint: 'Enter your live domain (optional) to generate clickable PDF, CSV, or TXT files with your exact links.',
    domainLabel: 'Live domain URL',
    domainPlaceholder: 'https://yourdomain.com',
    downloadPdf: 'Download PDF',
    downloadCsv: 'Download CSV',
    downloadTxt: 'Download TXT',
    printPdf: 'Print / Save PDF',
    previewHeading: 'Google Search appearance preview',
    previewHint: 'How your site logo, breadcrumb, title, and description appear in search results.',
    copied: 'Copied',
    copyUrl: 'Copy URL',
  },
  fr: {
    navLabel: 'Plan du site',
    title: 'Plan du site & Indexation Google',
    description: 'Parcourez toutes les pages, langues et calculatrices gratuites — prêtes pour l’indexation manuelle dans Google Search Console.',
    mainPagesHeading: 'Pages principales',
    languagesHeading: 'Langues',
    xmlHeading: 'Fichiers pour moteurs de recherche',
    xmlHint: 'Sitemaps XML légers divisés par langue pour une indexation plus rapide.',
    xmlLinkLabel: 'Index Sitemap (sitemap.xml)',
    priorityLinkLabel: 'Pages prioritaires (sitemap-priority.xml)',
    robotsLinkLabel: 'Fichier Robots (robots.txt)',
    toolsCount: (n) => `${n} calculatrices`,
    exportHeading: 'Télécharger les 600 liens (indexation manuelle)',
    exportHint: 'Saisissez votre domaine final (optionnel) pour générer un PDF cliquable, CSV ou TXT.',
    domainLabel: 'Domaine du site',
    domainPlaceholder: 'https://votredomaine.com',
    downloadPdf: 'Télécharger PDF',
    downloadCsv: 'Télécharger CSV',
    downloadTxt: 'Télécharger TXT',
    printPdf: 'Imprimer / PDF',
    previewHeading: 'Aperçu dans Google',
    previewHint: 'Voici comment le logo, le fil d’Ariane, le titre et la description s’affichent.',
    copied: 'Copié',
    copyUrl: 'Copier le lien',
  },
  es: {
    navLabel: 'Mapa del sitio',
    title: 'Mapa del sitio e Indexación Google',
    description: 'Explora todas las páginas, idiomas y calculadoras gratuitas listas para enviar manualmente a Google Search Console.',
    mainPagesHeading: 'Páginas principales',
    languagesHeading: 'Idiomas',
    xmlHeading: 'Archivos para buscadores',
    xmlHint: 'Sitemaps XML ligeros divididos por idioma para una indexación más rápida.',
    xmlLinkLabel: 'Índice Sitemap (sitemap.xml)',
    priorityLinkLabel: 'Páginas prioritarias (sitemap-priority.xml)',
    robotsLinkLabel: 'Archivo Robots (robots.txt)',
    toolsCount: (n) => `${n} calculadoras`,
    exportHeading: 'Descargar las 600 URLs para indexación manual',
    exportHint: 'Introduce tu dominio real (opcional) para generar PDF clicable, CSV o TXT.',
    domainLabel: 'Dominio en vivo',
    domainPlaceholder: 'https://tudominio.com',
    downloadPdf: 'Descargar PDF',
    downloadCsv: 'Descargar CSV',
    downloadTxt: 'Descargar TXT',
    printPdf: 'Imprimir / PDF',
    previewHeading: 'Vista previa en Google',
    previewHint: 'Así se mostrarán tu logo, ruta, título y descripción en los resultados.',
    copied: 'Copiado',
    copyUrl: 'Copiar enlace',
  },
  de: {
    navLabel: 'Sitemap',
    title: 'Sitemap & Google-Indexierung',
    description: 'Alle Seiten, Sprachversionen und kostenlosen Online-Rechner — bereit für die manuelle Einreichung in Google Search Console.',
    mainPagesHeading: 'Hauptseiten',
    languagesHeading: 'Sprachen',
    xmlHeading: 'Suchmaschinen-Dateien',
    xmlHint: 'In schlanke Sprach-Sitemaps aufgeteilt für schnelleres Crawling in Google.',
    xmlLinkLabel: 'Sitemap-Index (sitemap.xml)',
    priorityLinkLabel: 'Prioritäts-Sitemap (sitemap-priority.xml)',
    robotsLinkLabel: 'Robots-Datei (robots.txt)',
    toolsCount: (n) => `${n} Rechner`,
    exportHeading: 'Alle 600 URLs für die Indexierung herunterladen',
    exportHint: 'Gib optional deine Live-Domain ein, um klickbares PDF, CSV oder TXT zu erstellen.',
    domainLabel: 'Live-Domain',
    domainPlaceholder: 'https://deinedomain.de',
    downloadPdf: 'PDF laden',
    downloadCsv: 'CSV laden',
    downloadTxt: 'TXT laden',
    printPdf: 'Drucken / PDF',
    previewHeading: 'Google-Suchvorschau',
    previewHint: 'So erscheinen Logo, Pfad, Titel und Beschreibung in der Suche.',
    copied: 'Kopiert',
    copyUrl: 'URL kopieren',
  },
  ar: {
    navLabel: 'خريطة الموقع',
    title: 'خريطة الموقع وفهرسة جوجل',
    description: 'تصفح جميع الصفحات واللغات وجميع الآلات الحاسبة المجانية — جاهزة للإضافة يدوياً في Google Search Console.',
    mainPagesHeading: 'الصفحات الرئيسية',
    languagesHeading: 'اللغات المتاحة',
    xmlHeading: 'ملفات محركات البحث',
    xmlHint: 'خرائط XML خفيفة مقسمة حسب اللغة لتسهيل وتسريع الفهرسة في Google Search Console.',
    xmlLinkLabel: 'الفهرس الرئيسي (sitemap.xml)',
    priorityLinkLabel: 'الصفحات المهمة للبداية (sitemap-priority.xml)',
    robotsLinkLabel: 'ملف robots.txt',
    toolsCount: (n) => `${n} حاسبة`,
    exportHeading: 'تحميل جميع الروابط (600 صفحة) للفهرسة اليدوية',
    exportHint: 'أدخل الدومين الحقيقي ديالك (اختياري) باش يتحمل ليك ملف PDF بروابط قابلة للنقر أو CSV أو TXT.',
    domainLabel: 'رابط الدومين الحقيقي',
    domainPlaceholder: 'https://yourdomain.com',
    downloadPdf: 'تحميل PDF',
    downloadCsv: 'تحميل CSV (Excel)',
    downloadTxt: 'تحميل TXT',
    printPdf: 'طباعة / حفظ PDF',
    previewHeading: 'معاينة شكل الموقع في بحث جوجل',
    previewHint: 'هكذا غادي يبان اللوجو، المسار، العنوان، والوصف ديال صفحاتك في نتائج Google.',
    copied: 'تم النسخ',
    copyUrl: 'نسخ الرابط',
  },
};

function normalizeOriginInput(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return typeof window !== 'undefined' ? window.location.origin : 'https://example.com';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function triggerDownload(filename: string, content: BlobPart, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvCell(val: string): string {
  return `"${val.replace(/"/g, '""')}"`;
}

export function SitemapPage({
  lang,
  onGoHome,
  onSelectTool,
  onOpenTrust,
  onChangeLang,
}: SitemapPageProps) {
  const strings = UI[lang];
  const copy = SITEMAP_COPY[lang];
  const basePrefix = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const defaultOrigin = useMemo(() => {
    if (typeof window === 'undefined') return DEFAULT_SITE_URL;
    const h = window.location.hostname;
    if (
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h.includes('ais-dev-') ||
      h.includes('ais-pre-')
    ) {
      return DEFAULT_SITE_URL;
    }
    return window.location.origin;
  }, []);
  const [domainInput, setDomainInput] = useState(defaultOrigin);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const exportOrigin = useMemo(() => normalizeOriginInput(domainInput), [domainInput]);
  const sampleTool = getToolById('mortgage') || ALL_TOOLS[0];
  const previewHost = useMemo(() => {
    try {
      return new URL(exportOrigin).hostname;
    } catch {
      return 'yourdomain.com';
    }
  }, [exportOrigin]);

  const buildHref = (appPath: string) => {
    const normalized = appPath.startsWith('/') ? appPath : `/${appPath}`;
    return `${basePrefix}${normalized}`;
  };

  const handleCopy = async (fullUrl: string) => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedUrl(fullUrl);
      setTimeout(() => setCopiedUrl((prev) => (prev === fullUrl ? null : prev)), 1500);
    } catch {
      // Ignore clipboard failures in restricted iframes
    }
  };

  const handleDownloadPdf = () => {
    const pdfStr = buildSeoIndexPdfString(exportOrigin);
    const bytes = new Uint8Array(pdfStr.length);
    for (let i = 0; i < pdfStr.length; i += 1) {
      bytes[i] = pdfStr.charCodeAt(i) & 0xff;
    }
    triggerDownload('calculator-seo-index.pdf', bytes, 'application/pdf');
  };

  const handleDownloadCsv = () => {
    const rows: string[] = [
      ['Priority', 'Language', 'Category', 'SEO Title', 'Meta Description', 'URL'].map(csvCell).join(','),
    ];
    for (const l of LANGUAGES.map((x) => x.code)) {
      rows.push(
        ['1.0', l, 'home', HOME_SEO_META[l].title, HOME_SEO_META[l].description, `${exportOrigin}/${l}`]
          .map(csvCell)
          .join(',')
      );
      rows.push(
        ['0.7', l, 'sitemap', SITEMAP_COPY[l].title, SITEMAP_COPY[l].description, `${exportOrigin}/${l}/sitemap`]
          .map(csvCell)
          .join(',')
      );
      for (const p of TRUST_PAGES) {
        rows.push(
          [
            '0.6',
            l,
            'trust',
            buildTrustSeoTitle(p, l),
            TRUST_CONTENT[p][l].description,
            `${exportOrigin}/${l}/${p}`,
          ]
            .map(csvCell)
            .join(',')
        );
      }
      for (const t of ALL_TOOLS) {
        rows.push(
          [
            t.custom ? '0.9' : '0.8',
            l,
            t.category,
            buildToolSeoTitle(t, l),
            buildToolSeoDescription(t, l),
            `${exportOrigin}/${l}/${t.category}/${t.slug}`,
          ]
            .map(csvCell)
            .join(',')
        );
      }
    }
    // Prepend UTF-8 BOM so Excel/Google Sheets display Arabic cleanly
    triggerDownload('calculator-seo-urls.csv', `\uFEFF${rows.join('\n')}`, 'text/csv;charset=utf-8');
  };

  const handleDownloadTxt = () => {
    const lines: string[] = [];
    // Priority starter first
    for (const l of LANGUAGES.map((x) => x.code)) {
      lines.push(`${exportOrigin}/${l}`);
    }
    lines.push(`${exportOrigin}/en/sitemap`);
    for (const p of TRUST_PAGES) lines.push(`${exportOrigin}/en/${p}`);
    for (const t of ALL_TOOLS.filter((x) => x.custom)) {
      lines.push(`${exportOrigin}/en/${t.category}/${t.slug}`);
    }
    // All 5 languages complete
    for (const l of LANGUAGES.map((x) => x.code)) {
      if (l !== 'en') {
        lines.push(`${exportOrigin}/${l}/sitemap`);
        for (const p of TRUST_PAGES) lines.push(`${exportOrigin}/${l}/${p}`);
      }
      for (const t of ALL_TOOLS) {
        const url = `${exportOrigin}/${l}/${t.category}/${t.slug}`;
        if (!lines.includes(url)) lines.push(url);
      }
    }
    triggerDownload('calculator-seo-urls.txt', lines.join('\n'), 'text/plain;charset=utf-8');
  };

  return (
    <article className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={() => onGoHome('all')}
        className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
        {strings.homeLink}
      </button>

      <header className="mb-8 pb-8 border-b border-border max-w-3xl">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink [text-wrap:balance]">
          {copy.title}
        </h1>
        <p className="mt-3 text-base text-ink-muted leading-relaxed">
          {copy.description}
        </p>
        <p className="mt-3 text-xs font-mono text-ink-soft tabular-nums">
          {copy.toolsCount(ALL_TOOLS.length)} · {LANGUAGES.length} langs · {(ALL_TOOLS.length + 6) * LANGUAGES.length} URLs
        </p>
      </header>

      {/* Download Pack (PDF / CSV / TXT / Print) */}
      <section className="no-print bg-surface border border-border rounded-2xl p-6 mb-8 space-y-5">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-ink">{copy.exportHeading}</h2>
          <p className="text-xs text-ink-muted leading-relaxed">{copy.exportHint}</p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end gap-4">
          <label className="flex-1 max-w-md space-y-1.5">
            <span className="block text-xs font-medium text-ink-muted">{copy.domainLabel}</span>
            <input
              type="url"
              dir="ltr"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder={copy.domainPlaceholder}
              className="w-full py-2.5 px-3.5 bg-canvas border border-border rounded-xl text-sm font-mono text-ink placeholder:text-ink-soft focus:border-accent focus:bg-surface focus:outline-none transition-colors"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-accent hover:bg-accent-hover rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {copy.downloadPdf}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-ink bg-canvas hover:bg-subtle border border-border rounded-xl transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-sage" />
              {copy.downloadCsv}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-ink bg-canvas hover:bg-subtle border border-border rounded-xl transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-ink-muted" />
              {copy.downloadTxt}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-ink-muted hover:text-ink bg-surface border border-border hover:border-border-strong rounded-xl transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              {copy.printPdf}
            </button>
          </div>
        </div>
      </section>

      {/* Google Search Appearance Preview with real Favicon Logo */}
      <section className="no-print bg-surface border border-border rounded-2xl p-6 mb-8 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-ink">{copy.previewHeading}</h2>
          <p className="text-xs text-ink-muted">{copy.previewHint}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Home Preview */}
          <div className="bg-canvas border border-border rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <img
                src={buildHref('/favicon-96x96.png')}
                alt="calculator"
                width={26}
                height={26}
                className="w-6.5 h-6.5 rounded-full border border-border bg-white shrink-0"
              />
              <div className="min-w-0 leading-tight">
                <p className="text-[13px] text-ink font-medium truncate">calculator</p>
                <p className="text-[11px] text-ink-soft font-mono truncate" dir="ltr">
                  {previewHost} › {lang}
                </p>
              </div>
            </div>
            <p className="text-[17px] leading-snug text-[#1a0dab] font-medium pt-0.5">
              {HOME_SEO_META[lang].title}
            </p>
            <p className="text-[13px] text-ink-muted leading-relaxed line-clamp-2">
              {HOME_SEO_META[lang].description}
            </p>
          </div>

          {/* Sample Calculator Preview */}
          <div className="bg-canvas border border-border rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <img
                src={buildHref('/favicon-96x96.png')}
                alt="calculator"
                width={26}
                height={26}
                className="w-6.5 h-6.5 rounded-full border border-border bg-white shrink-0"
              />
              <div className="min-w-0 leading-tight">
                <p className="text-[13px] text-ink font-medium truncate">calculator</p>
                <p className="text-[11px] text-ink-soft truncate" dir="ltr">
                  {previewHost} › {tText(CATEGORY_LABELS[sampleTool.category].shortLabel, lang)} › {sampleTool.slug}
                </p>
              </div>
            </div>
            <p className="text-[17px] leading-snug text-[#1a0dab] font-medium pt-0.5">
              {buildToolSeoTitle(sampleTool, lang)}
            </p>
            <p className="text-[13px] text-ink-muted leading-relaxed line-clamp-2">
              {buildToolSeoDescription(sampleTool, lang)}
            </p>
          </div>
        </div>
      </section>

      {/* Main Pages, Languages & XML Files */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-surface border border-border rounded-2xl p-6 space-y-3">
          <h2 className="text-sm font-semibold text-ink">{copy.mainPagesHeading}</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                href={buildHref(`/${lang}`)}
                onClick={(e) => {
                  e.preventDefault();
                  onGoHome('all');
                }}
                className="text-ink-muted hover:text-accent transition-colors"
              >
                {strings.homeLink}
              </a>
            </li>
            {TRUST_PAGES.map((p) => (
              <li key={p}>
                <a
                  href={buildHref(`/${lang}/${p}`)}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenTrust(p);
                  }}
                  className="text-ink-muted hover:text-accent transition-colors"
                >
                  {strings.trustLinks[p]}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-6 space-y-3">
          <h2 className="text-sm font-semibold text-ink">{copy.languagesHeading}</h2>
          <ul className="space-y-2 text-sm">
            {LANGUAGES.map((l) => (
              <li key={l.code}>
                <a
                  href={buildHref(`/${l.code}/sitemap`)}
                  onClick={(e) => {
                    e.preventDefault();
                    onChangeLang(l.code);
                  }}
                  className={`inline-flex items-center gap-2 transition-colors ${
                    l.code === lang
                      ? 'text-accent font-semibold'
                      : 'text-ink-muted hover:text-accent'
                  }`}
                >
                  <span className="font-mono text-[11px] uppercase">{l.label}</span>
                  <span dir={l.dir}>{l.nativeName}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-6 space-y-3">
          <h2 className="text-sm font-semibold text-ink">{copy.xmlHeading}</h2>
          <p className="text-xs text-ink-soft leading-relaxed">{copy.xmlHint}</p>
          <ul className="space-y-2 text-sm pt-1">
            <li>
              <a
                href={buildHref('/sitemap.xml')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-accent hover:text-accent-hover font-medium transition-colors"
              >
                {copy.xmlLinkLabel}
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
            <li>
              <a
                href={buildHref('/sitemap-priority.xml')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-accent hover:text-accent-hover font-medium transition-colors"
              >
                {copy.priorityLinkLabel}
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
            <li className="flex flex-wrap gap-2 pt-1">
              {LANGUAGES.map((l) => (
                <a
                  key={l.code}
                  href={buildHref(`/sitemap-${l.code}.xml`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-canvas border border-border text-ink-muted hover:text-accent hover:border-accent-border transition-colors"
                >
                  {l.label}.xml
                </a>
              ))}
            </li>
            <li>
              <a
                href={buildHref('/robots.txt')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-ink-muted hover:text-accent font-medium transition-colors"
              >
                {copy.robotsLinkLabel}
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </li>
          </ul>
        </div>
      </section>

      <AdSlot placement="trust-mid" lang={lang} className="mb-10" />

      {/* Every Calculator Organized by Category with 1-Click Copy URL */}
      <div className="space-y-10">
        {CATEGORY_IDS.map((catId) => {
          const catTools = ALL_TOOLS.filter((t) => t.category === catId);
          const meta = CATEGORY_LABELS[catId];
          return (
            <section key={catId} id={catId} className="space-y-4 scroll-mt-24">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-border">
                <div>
                  <h2 className="text-lg font-semibold text-ink">
                    {tText(meta.label, lang)}
                  </h2>
                  <p className="text-xs text-ink-soft mt-0.5">
                    {tText(meta.description, lang)}
                  </p>
                </div>
                <span className="text-xs font-mono text-ink-soft tabular-nums">
                  {catTools.length}
                </span>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-2">
                {catTools.map((tool) => {
                  const fullUrl = `${exportOrigin}/${lang}/${tool.category}/${tool.slug}`;
                  const isCopied = copiedUrl === fullUrl;
                  return (
                    <li
                      key={tool.id}
                      className="flex items-center justify-between gap-2 py-1 border-b border-border/50"
                    >
                      <a
                        href={buildHref(`/${lang}/${tool.category}/${tool.slug}`)}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectTool(tool);
                        }}
                        className="text-sm text-ink-muted hover:text-accent transition-colors leading-snug truncate"
                      >
                        {tText(tool.name, lang)}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(fullUrl)}
                        title={isCopied ? copy.copied : copy.copyUrl}
                        aria-label={`${copy.copyUrl}: ${tText(tool.name, lang)}`}
                        className={`no-print p-1 rounded-md shrink-0 transition-colors cursor-pointer ${
                          isCopied
                            ? 'text-sage bg-subtle'
                            : 'text-ink-soft hover:text-accent hover:bg-accent-soft'
                        }`}
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </article>
  );
}
