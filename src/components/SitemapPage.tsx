import { ArrowLeft, ExternalLink } from 'lucide-react';
import { ALL_TOOLS, CATEGORY_IDS } from '../shared/catalog';
import { CATEGORY_LABELS, LANGUAGES, UI, tText } from '../shared/i18n';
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
  }
> = {
  en: {
    navLabel: 'Sitemap',
    title: 'Sitemap',
    description: 'Browse every page, language version, and free online calculator available on calculator.',
    mainPagesHeading: 'Main pages',
    languagesHeading: 'Languages',
    xmlHeading: 'Search engine files',
    xmlHint: 'Split into lightweight XML sitemaps for faster Google Search Console crawling.',
    xmlLinkLabel: 'Sitemap Index (sitemap.xml)',
    priorityLinkLabel: 'Priority Starter (sitemap-priority.xml)',
    robotsLinkLabel: 'Robots file (robots.txt)',
    toolsCount: (n) => `${n} calculators`,
  },
  fr: {
    navLabel: 'Plan du site',
    title: 'Plan du site',
    description: 'Parcourez toutes les pages, langues et calculatrices gratuites disponibles sur calculator.',
    mainPagesHeading: 'Pages principales',
    languagesHeading: 'Langues',
    xmlHeading: 'Fichiers pour moteurs de recherche',
    xmlHint: 'Sitemaps XML légers divisés par langue pour une indexation plus rapide.',
    xmlLinkLabel: 'Index Sitemap (sitemap.xml)',
    priorityLinkLabel: 'Pages prioritaires (sitemap-priority.xml)',
    robotsLinkLabel: 'Fichier Robots (robots.txt)',
    toolsCount: (n) => `${n} calculatrices`,
  },
  es: {
    navLabel: 'Mapa del sitio',
    title: 'Mapa del sitio',
    description: 'Explora todas las páginas, idiomas y calculadoras en línea gratuitas disponibles en calculator.',
    mainPagesHeading: 'Páginas principales',
    languagesHeading: 'Idiomas',
    xmlHeading: 'Archivos para buscadores',
    xmlHint: 'Sitemaps XML ligeros divididos por idioma para una indexación más rápida.',
    xmlLinkLabel: 'Índice Sitemap (sitemap.xml)',
    priorityLinkLabel: 'Páginas prioritarias (sitemap-priority.xml)',
    robotsLinkLabel: 'Archivo Robots (robots.txt)',
    toolsCount: (n) => `${n} calculadoras`,
  },
  de: {
    navLabel: 'Sitemap',
    title: 'Sitemap',
    description: 'Alle Seiten, Sprachversionen und kostenlosen Online-Rechner von calculator auf einen Blick.',
    mainPagesHeading: 'Hauptseiten',
    languagesHeading: 'Sprachen',
    xmlHeading: 'Suchmaschinen-Dateien',
    xmlHint: 'In schlanke Sprach-Sitemaps aufgeteilt für schnelleres Crawling in Google.',
    xmlLinkLabel: 'Sitemap-Index (sitemap.xml)',
    priorityLinkLabel: 'Prioritäts-Sitemap (sitemap-priority.xml)',
    robotsLinkLabel: 'Robots-Datei (robots.txt)',
    toolsCount: (n) => `${n} Rechner`,
  },
  ar: {
    navLabel: 'خريطة الموقع',
    title: 'خريطة الموقع',
    description: 'تصفح جميع الصفحات واللغات وجميع الآلات الحاسبة المجانية المتوفرة على calculator.',
    mainPagesHeading: 'الصفحات الرئيسية',
    languagesHeading: 'اللغات المتاحة',
    xmlHeading: 'ملفات محركات البحث',
    xmlHint: 'خرائط XML خفيفة مقسمة حسب اللغة لتسهيل وتسريع الفهرسة في Google Search Console.',
    xmlLinkLabel: 'الفهرس الرئيسي (sitemap.xml)',
    priorityLinkLabel: 'الصفحات المهمة للبداية (sitemap-priority.xml)',
    robotsLinkLabel: 'ملف robots.txt',
    toolsCount: (n) => `${n} حاسبة`,
  },
};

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

  const buildHref = (appPath: string) => {
    const normalized = appPath.startsWith('/') ? appPath : `/${appPath}`;
    return `${basePrefix}${normalized}`;
  };

  return (
    <article className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={() => onGoHome('all')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
        {strings.homeLink}
      </button>

      <header className="mb-10 pb-8 border-b border-border max-w-3xl">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink [text-wrap:balance]">
          {copy.title}
        </h1>
        <p className="mt-3 text-base text-ink-muted leading-relaxed">
          {copy.description}
        </p>
        <p className="mt-3 text-xs font-mono text-ink-soft tabular-nums">
          {copy.toolsCount(ALL_TOOLS.length)} · {LANGUAGES.length} langs
        </p>
      </header>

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

      {/* Every Calculator Organized by Category */}
      <div className="space-y-10">
        {CATEGORY_IDS.map((catId) => {
          const catTools = ALL_TOOLS.filter((t) => t.category === catId);
          const meta = CATEGORY_LABELS[catId];
          return (
            <section key={catId} className="space-y-4">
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

              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5">
                {catTools.map((tool) => (
                  <li key={tool.id}>
                    <a
                      href={buildHref(`/${lang}/${tool.category}/${tool.slug}`)}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectTool(tool);
                      }}
                      className="text-sm text-ink-muted hover:text-accent transition-colors leading-snug block py-0.5"
                    >
                      {tText(tool.name, lang)}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </article>
  );
}
