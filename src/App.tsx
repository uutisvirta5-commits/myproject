import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { CatalogTool, CategoryId, Lang, TrustPageId } from './shared/types';
import { ALL_TOOLS, CATEGORY_IDS, getToolById, getToolBySlug } from './shared/catalog';
import {
  CATEGORY_LABELS,
  TRUST_CONTENT,
  UI,
  getLangDir,
  isValidLang,
  tText,
} from './shared/i18n';
import { Header } from './components/Header';
import { Logo } from './components/Logo';
import { ScientificCalculator } from './components/ScientificCalculator';
import { CalculatorWorkspace } from './components/CalculatorWorkspace';
import { TrustPage } from './components/TrustPages';
import { SITEMAP_COPY, SitemapPage } from './components/SitemapPage';
import { AdSlot } from './components/AdSlot';

const RECENT_KEY = 'calma_recent_tools_v2';
const TRUST_PAGES: TrustPageId[] = ['about', 'privacy', 'terms', 'contact'];
const QUICK_PICK_IDS = ['mortgage', 'bmi', 'percentage', 'compound-interest', 'age', 'password-generator'];
const BASE_URL = import.meta.env.BASE_URL || '/';
const BASE_PREFIX = BASE_URL.replace(/\/+$/, '');

function stripBasePath(pathname: string): string {
  if (!BASE_PREFIX) return pathname;
  if (pathname === BASE_PREFIX) return '/';
  if (pathname.startsWith(`${BASE_PREFIX}/`)) {
    return pathname.slice(BASE_PREFIX.length) || '/';
  }
  return pathname;
}

function withBasePath(appPath: string): string {
  const normalized = appPath.startsWith('/') ? appPath : `/${appPath}`;
  return `${BASE_PREFIX}${normalized}`;
}

interface RouteState {
  lang: Lang;
  view: 'home' | 'tool' | 'trust' | 'sitemap';
  tool?: CatalogTool;
  trustPage?: TrustPageId;
}

function parseRoute(pathname: string): RouteState {
  const segments = (pathname.replace(/\/+$/, '') || '/').split('/').filter(Boolean);
  let lang: Lang = 'en';
  let rest = segments;

  if (segments.length > 0 && isValidLang(segments[0])) {
    lang = segments[0];
    rest = segments.slice(1);
  }

  if (rest.length === 1 && rest[0] === 'sitemap') {
    return { lang, view: 'sitemap' };
  }

  if (rest.length === 1 && TRUST_PAGES.includes(rest[0] as TrustPageId)) {
    return { lang, view: 'trust', trustPage: rest[0] as TrustPageId };
  }

  if (rest.length === 2) {
    const tool = getToolBySlug(rest[0], rest[1]);
    if (tool) {
      return { lang, view: 'tool', tool };
    }
  }

  return { lang, view: 'home' };
}

function loadRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string' && Boolean(getToolById(id))).slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseRoute(stripBasePath(window.location.pathname)));
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [recentIds, setRecentIds] = useState<string[]>(loadRecent);
  const toolsRef = useRef<HTMLElement | null>(null);

  const { lang } = route;
  const strings = UI[lang];

  // Keep URL, <html lang dir>, <title>, and meta description synced on SPA transitions
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = getLangDir(lang);

    let title = strings.seoHomeTitle;
    let desc = strings.seoHomeDesc;

    if (route.view === 'tool' && route.tool) {
      title = `${tText(route.tool.name, lang)} — calculator`;
      desc = tText(route.tool.description, lang);
    } else if (route.view === 'trust' && route.trustPage) {
      const content = TRUST_CONTENT[route.trustPage][lang];
      title = `${content.title} — calculator`;
      desc = content.description;
    } else if (route.view === 'sitemap') {
      const sm = SITEMAP_COPY[lang];
      title = `${sm.title} — calculator`;
      desc = sm.description;
    }

    document.title = title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', desc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);
    const canon = document.querySelector('link[rel="canonical"]');
    if (canon) {
      const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
      canon.setAttribute('href', `${window.location.origin}${cleanPath}`);
    }
  }, [route, lang, strings]);

  // Listen to browser back/forward buttons
  useEffect(() => {
    const onPop = () => {
      setRoute(parseRoute(stripBasePath(window.location.pathname)));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [recentIds]);

  const navigate = (path: string, nextRoute: RouteState, scrollTop = true) => {
    const fullPath = withBasePath(path);
    if (window.location.pathname !== fullPath) {
      window.history.pushState({}, '', fullPath);
    }
    setRoute(nextRoute);
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenTool = (tool: CatalogTool) => {
    setRecentIds((prev) => [tool.id, ...prev.filter((id) => id !== tool.id)].slice(0, 5));
    navigate(`/${lang}/${tool.category}/${tool.slug}`, { lang, view: 'tool', tool });
  };

  const handleOpenTrust = (page: TrustPageId) => {
    navigate(`/${lang}/${page}`, { lang, view: 'trust', trustPage: page });
  };

  const handleOpenSitemap = () => {
    navigate(`/${lang}/sitemap`, { lang, view: 'sitemap' });
  };

  const handleGoHome = (category: CategoryId | 'all' = 'all') => {
    setActiveCategory(category);
    const alreadyHome = route.view === 'home';
    navigate(`/${lang}`, { lang, view: 'home' }, category === 'all');
    if (category !== 'all') {
      const delay = alreadyHome ? 0 : 60;
      setTimeout(() => {
        toolsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, delay);
    }
  };

  const handleChangeLang = (nextLang: Lang) => {
    if (route.view === 'tool' && route.tool) {
      navigate(`/${nextLang}/${route.tool.category}/${route.tool.slug}`, {
        lang: nextLang,
        view: 'tool',
        tool: route.tool,
      }, false);
    } else if (route.view === 'trust' && route.trustPage) {
      navigate(`/${nextLang}/${route.trustPage}`, {
        lang: nextLang,
        view: 'trust',
        trustPage: route.trustPage,
      }, false);
    } else if (route.view === 'sitemap') {
      navigate(`/${nextLang}/sitemap`, {
        lang: nextLang,
        view: 'sitemap',
      }, false);
    } else {
      navigate(`/${nextLang}`, { lang: nextLang, view: 'home' }, false);
    }
  };

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_TOOLS.filter((tool) => {
      if (activeCategory !== 'all' && tool.category !== activeCategory) return false;
      if (!q) return true;
      return (
        tool.name.en.toLowerCase().includes(q) ||
        tText(tool.name, lang).toLowerCase().includes(q) ||
        tool.description.en.toLowerCase().includes(q) ||
        tText(tool.description, lang).toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery, lang]);

  const recentTools = useMemo(
    () =>
      recentIds
        .map((id) => getToolById(id))
        .filter((t): t is CatalogTool => Boolean(t)),
    [recentIds]
  );

  const groupedByCategory = useMemo(() => {
    return CATEGORY_IDS.map((catId) => ({
      id: catId,
      meta: CATEGORY_LABELS[catId],
      tools: filteredTools.filter((t) => t.category === catId),
    })).filter((group) => group.tools.length > 0);
  }, [filteredTools]);

  const sciTool = getToolById('scientific')!;

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <Header
        lang={lang}
        activeCategory={
          route.view === 'tool' && route.tool
            ? route.tool.category
            : route.view === 'home'
            ? activeCategory
            : 'all'
        }
        onGoHome={handleGoHome}
        onOpenScientific={() => handleOpenTool(sciTool)}
        onChangeLang={handleChangeLang}
      />

      <main className="flex-1 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,166,0.055),transparent_55%)]">
        {route.view === 'tool' && route.tool ? (
          <CalculatorWorkspace
            tool={route.tool}
            lang={lang}
            onBackHome={handleGoHome}
            onSelectTool={handleOpenTool}
          />
        ) : route.view === 'trust' && route.trustPage ? (
          <TrustPage
            page={route.trustPage}
            lang={lang}
            onGoHome={() => handleGoHome('all')}
          />
        ) : route.view === 'sitemap' ? (
          <SitemapPage
            lang={lang}
            onGoHome={handleGoHome}
            onSelectTool={handleOpenTool}
            onOpenTrust={handleOpenTrust}
            onChangeLang={handleChangeLang}
          />
        ) : (
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            {/* Hero Split */}
            <section className="pt-10 pb-14 sm:pt-14 sm:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-4">
                  <p className="text-xs font-medium text-ink-soft tracking-wide">
                    {strings.heroEyebrow}
                  </p>
                  <h1 className="text-4xl sm:text-[46px] leading-[1.12] font-semibold tracking-tight text-ink [text-wrap:balance]">
                    {strings.heroTitle}
                  </h1>
                  <p className="text-base sm:text-[17px] text-ink-muted leading-relaxed max-w-xl">
                    {strings.heroSubtitle}
                  </p>
                </div>

                {/* Search */}
                <div className="max-w-lg">
                  <div className="relative flex items-center bg-surface border border-border rounded-2xl focus-within:border-accent shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors">
                    <Search className="w-4 h-4 text-ink-soft ms-4 shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && filteredTools.length > 0) {
                          handleOpenTool(filteredTools[0]);
                        }
                      }}
                      placeholder={strings.searchPlaceholder}
                      aria-label={strings.searchPlaceholder}
                      className="w-full py-3.5 px-3 bg-transparent text-sm text-ink placeholder:text-ink-soft focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label={strings.clearSearch}
                        className="me-3 p-1 text-ink-soft hover:text-ink transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Quick picks */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                    <span className="text-ink-soft">{strings.popular}</span>
                    {QUICK_PICK_IDS.map((id) => {
                      const t = getToolById(id);
                      if (!t) return null;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleOpenTool(t)}
                          className="text-ink-muted hover:text-accent underline decoration-border hover:decoration-accent underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {tText(t.name, lang)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5" dir="ltr">
                <ScientificCalculator
                  compact
                  onExpand={() => handleOpenTool(sciTool)}
                />
              </div>
            </section>

            {/* Google AdSense: Home Top Banner */}
            <div className="pb-10">
              <AdSlot placement="home-top" lang={lang} />
            </div>

            {/* Recently Used */}
            {recentTools.length > 0 && !searchQuery && (
              <section className="pb-10">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4 border-y border-border text-sm">
                  <span className="text-xs font-medium text-ink-soft shrink-0">
                    {strings.recentlyOpened}
                  </span>
                  {recentTools.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => handleOpenTool(tool)}
                      className="text-ink hover:text-accent transition-colors cursor-pointer whitespace-nowrap shrink-0 font-medium"
                    >
                      {tText(tool.name, lang)}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Full Directory of 114 Calculators */}
            <section ref={toolsRef} className="pt-4 pb-20 scroll-mt-20">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight text-ink">
                    {strings.browseHeading}
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {strings.toolsReady(filteredTools.length)}
                  </p>
                </div>

                {/* Category Filter Tabs */}
                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-subtle rounded-xl self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setActiveCategory('all')}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeCategory === 'all'
                        ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {strings.allTab}
                  </button>
                  {CATEGORY_IDS.map((catId) => (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => setActiveCategory(catId)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeCategory === catId
                          ? 'bg-surface text-ink shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {tText(CATEGORY_LABELS[catId].shortLabel, lang)}
                    </button>
                  ))}
                </div>
              </div>

              {filteredTools.length === 0 ? (
                <div className="bg-surface border border-border rounded-2xl p-12 text-center">
                  <p className="text-sm font-medium text-ink">
                    {strings.noMatches(searchQuery)}
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">{strings.noMatchesHint}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('all');
                    }}
                    className="mt-5 px-4 py-2 text-sm font-medium text-accent bg-accent-soft hover:bg-[#DFECF9] rounded-lg transition-colors cursor-pointer"
                  >
                    {strings.clearSearch}
                  </button>
                </div>
              ) : (
                <div className="space-y-12">
                  {groupedByCategory.map((group, groupIndex) => (
                    <div key={group.id} className="space-y-12">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-border">
                          <div>
                            <h3 className="text-lg font-semibold text-ink">
                              {tText(group.meta.label, lang)}
                            </h3>
                            <p className="text-xs text-ink-soft mt-0.5">
                              {tText(group.meta.description, lang)}
                            </p>
                          </div>
                          <span className="text-xs font-mono text-ink-soft tabular-nums">
                            {group.tools.length}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                          {group.tools.map((tool) => (
                            <button
                              key={tool.id}
                              type="button"
                              onClick={() => handleOpenTool(tool)}
                              className="group text-start bg-surface border border-border hover:border-accent-border rounded-2xl p-5 transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-3"
                            >
                              <div className="space-y-1.5">
                                <h4 className="text-[15px] font-semibold tracking-tight text-ink group-hover:text-accent transition-colors">
                                  {tText(tool.name, lang)}
                                </h4>
                                <p className="text-xs text-ink-muted leading-relaxed line-clamp-2">
                                  {tText(tool.description, lang)}
                                </p>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft group-hover:text-accent transition-colors">
                                {strings.openBtn}
                                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 transition-transform duration-150 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {((groupedByCategory.length >= 2 && groupIndex === 1) ||
                        (groupedByCategory.length === 1 && groupIndex === 0)) && (
                        <AdSlot placement="home-mid" lang={lang} />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Footer with AdSense Trust Pages & Category Links */}
      <footer className="border-t border-border bg-surface">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <button
              type="button"
              onClick={() => handleGoHome('all')}
              className="cursor-pointer self-start"
            >
              <Logo size="sm" />
            </button>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-muted">
              <button type="button" onClick={() => handleGoHome('all')} className="hover:text-ink transition-colors cursor-pointer">
                {strings.homeLink}
              </button>
              {TRUST_PAGES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleOpenTrust(p)}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  {strings.trustLinks[p]}
                </button>
              ))}
              <button
                type="button"
                onClick={handleOpenSitemap}
                className="hover:text-ink transition-colors cursor-pointer"
              >
                {SITEMAP_COPY[lang].navLabel}
              </button>
            </div>
          </div>

          <div className="pt-5 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-soft">
            <div className="flex flex-wrap gap-x-5 gap-y-1.5">
              {CATEGORY_IDS.map((catId) => (
                <button
                  key={catId}
                  type="button"
                  onClick={() => handleGoHome(catId)}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  {tText(CATEGORY_LABELS[catId].label, lang)}
                </button>
              ))}
            </div>
            <p>{strings.footerNote}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
