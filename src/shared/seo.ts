import { ALL_TOOLS, getToolBySlug } from './catalog.ts';
import {
  CATEGORY_LABELS,
  SUPPORTED_LANGS,
  TRUST_CONTENT,
  UI,
  getLangDir,
  isValidLang,
  tText,
} from './i18n.ts';
import { tr } from './translations.ts';
import type { CatalogTool, CategoryId, Lang, TrustPageId } from './types.ts';

export const TRUST_PAGES: TrustPageId[] = ['about', 'privacy', 'terms', 'contact'];

export const ROBOTS_META_CONTENT =
  'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

export const HOME_SEO_META: Record<Lang, { title: string; description: string }> = {
  en: {
    title: '114 Free Online Calculators – Finance, Health, Math & More',
    description:
      'Fast, accurate & free calculators for mortgages, loans, BMI, calories, percentages, dates, and unit conversions. Instant results, no sign-up required.',
  },
  fr: {
    title: '114 Calculatrices Gratuites – Finance, Santé, Maths & Plus',
    description:
      'Calculatrices en ligne rapides et précises : prêt immobilier, crédits, IMC, calories, pourcentages, dates et conversions. Gratuit, sans inscription.',
  },
  es: {
    title: '114 Calculadoras Gratis – Finanzas, Salud, Mates y Más',
    description:
      'Calculadoras en línea rápidas y precisas para hipotecas, préstamos, IMC, calorías, porcentajes, fechas y conversiones. Gratis y sin registro.',
  },
  de: {
    title: '114 Kostenlose Online-Rechner – Finanzen, Gesundheit & Mathe',
    description:
      'Schnelle, genaue Rechner für Hypotheken, Kredite, BMI, Kalorien, Prozentrechnung, Datum und Einheiten. Kostenlos und ohne Anmeldung.',
  },
  ar: {
    title: '114 حاسبة مجانية أونلاين – المالية، الصحة، الرياضيات والمزيد',
    description:
      'آلات حاسبة سريعة ودقيقة للرهن العقاري، القروض، مؤشر كتلة الجسم، السعرات، النسبة المئوية، التواريخ وتحويل الوحدات. مجانية وبدون تسجيل.',
  },
};

export const SITEMAP_SEO_META: Record<Lang, { title: string; description: string }> = {
  en: {
    title: 'Sitemap – All 114 Free Online Calculators & Pages',
    description:
      'Browse every page, language version, and free online calculator organized by category. Includes XML sitemaps and indexing guide.',
  },
  fr: {
    title: 'Plan du site – Les 114 calculatrices gratuites',
    description:
      'Parcourez toutes les pages, versions linguistiques et calculatrices gratuites classées par catégorie sur calculator.',
  },
  es: {
    title: 'Mapa del sitio – Las 114 calculadoras gratuitas',
    description:
      'Explora todas las páginas, idiomas y calculadoras en línea gratuitas organizadas por categoría en calculator.',
  },
  de: {
    title: 'Sitemap – Alle 114 kostenlosen Online-Rechner',
    description:
      'Alle Seiten, Sprachversionen und kostenlosen Online-Rechner von calculator übersichtlich nach Kategorien sortiert.',
  },
  ar: {
    title: 'خريطة الموقع – جميع الـ 114 حاسبة مجانية',
    description:
      'تصفح جميع الصفحات واللغات وجميع الآلات الحاسبة المجانية منظمة حسب الفئة مع ملفات خريطة XML جاهزة لجوجل.',
  },
};

const TOOL_TITLE_SUFFIX: Record<Lang, { short: string; long: string }> = {
  en: { short: 'Free Online Tool', long: 'Free' },
  fr: { short: 'Outil gratuit en ligne', long: 'Gratuit' },
  es: { short: 'Herramienta gratis online', long: 'Gratis' },
  de: { short: 'Kostenloses Online-Tool', long: 'Kostenlos' },
  ar: { short: 'أداة مجانية ودقيقة', long: 'مجاناً' },
};

const DESC_CTA_BY_CATEGORY: Record<CategoryId, Record<Lang, string>> = {
  financial: {
    en: 'Get instant, accurate estimates — 100% free, private, and no sign-up required.',
    fr: 'Résultats immédiats et précis, 100 % gratuit, confidentiel et sans inscription.',
    es: 'Obtén cálculos precisos al instante: 100 % gratis, privado y sin registro.',
    de: 'Sofortige, genaue Ergebnisse – 100 % kostenlos, privat und ohne Anmeldung.',
    ar: 'احصل على نتائج فورية ودقيقة مجاناً تماماً وبخصوصية كاملة وبدون تسجيل.',
  },
  health: {
    en: 'Clear, instant results based on standard formulas — 100% free and no sign-up.',
    fr: 'Résultats clairs et instantanés basés sur des formules standards, sans inscription.',
    es: 'Resultados claros e instantáneos basados en fórmulas estándar, gratis y sin registro.',
    de: 'Klare Sofortergebnisse nach Standardformeln – kostenlos und ohne Anmeldung.',
    ar: 'نتائج واضحة وفورية وفق المعادلات المعتمدة، مجانية بالكامل وبدون تسجيل.',
  },
  math: {
    en: 'Fast, step-friendly results right in your browser — 100% free and accurate.',
    fr: 'Calculs rapides et fiables directement dans votre navigateur, 100 % gratuit.',
    es: 'Resultados rápidos y precisos directamente en tu navegador, 100 % gratis.',
    de: 'Schnelle, genaue Ergebnisse direkt im Browser – 100 % kostenlos und sofort.',
    ar: 'حسابات سريعة ودقيقة مباشرة في متصفحك، مجانية تماماً وبدون تسجيل.',
  },
  everyday: {
    en: 'Instant, mobile-friendly results — 100% free, no downloads or sign-up needed.',
    fr: 'Résultats instantanés sur mobile et ordinateur, 100 % gratuit et sans inscription.',
    es: 'Resultados al instante en móvil y PC: 100 % gratis y sin registro.',
    de: 'Sofortige Ergebnisse auf Handy und PC – 100 % kostenlos und ohne Anmeldung.',
    ar: 'نتائج فورية متوافقة مع الهاتف والحاسوب، مجانية تماماً وبدون تحميل أو تسجيل.',
  },
};

export function buildToolSeoTitle(tool: CatalogTool, lang: Lang): string {
  const name = tText(tool.name, lang).trim();
  const suffix = TOOL_TITLE_SUFFIX[lang];
  if (lang === 'en') {
    if (name.length <= 36) return `Free ${name} – Instant Online Tool`;
    if (name.length <= 50) return `${name} – ${suffix.long} Online`;
    return name;
  }
  if (lang === 'ar') {
    if (name.length <= 32) return `${name} – ${suffix.short}`;
    if (name.length <= 46) return `${name} (${suffix.long})`;
    return name;
  }
  if (name.length <= 34) return `${name} – ${suffix.short}`;
  if (name.length <= 48) return `${name} – ${suffix.long}`;
  return name;
}

export function buildToolSeoDescription(tool: CatalogTool, lang: Lang): string {
  const base = tText(tool.description, lang).trim();
  if (base.length >= 120) return base;
  const cta = DESC_CTA_BY_CATEGORY[tool.category][lang];
  const sep = base.endsWith('.') || base.endsWith('؟') ? ' ' : '. ';
  const combined = `${base}${sep}${cta}`;
  return combined.length <= 165 ? combined : base;
}

export function buildTrustSeoTitle(pageId: TrustPageId, lang: Lang): string {
  const title = TRUST_CONTENT[pageId][lang].title;
  return `${title} | calculator`;
}

const OG_LOCALE_MAP: Record<Lang, string> = {
  en: 'en_US',
  fr: 'fr_FR',
  es: 'es_ES',
  de: 'de_DE',
  ar: 'ar_AR',
};

export const DEFAULT_SITE_URL = 'https://calculeonline.netlify.app';

export function resolveSiteUrl(): string {
  const candidates = [
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    process.env.APP_URL,
  ];
  for (const raw of candidates) {
    if (
      raw &&
      /^https?:\/\//i.test(raw) &&
      !raw.includes('MY_APP_URL') &&
      !raw.includes('ais-dev-') &&
      !raw.includes('ais-pre-')
    ) {
      return raw.replace(/\/+$/, '');
    }
  }
  return DEFAULT_SITE_URL;
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export interface ResolvedSeo {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  title: string;
  description: string;
  canonicalPath: string;
  altPathSuffix: string;
  jsonLd: unknown[];
  bodyHtml: string;
}

function buildOrganizationSchema(baseUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'calculator',
    alternateName: 'Calma',
    url: baseUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/icon-512.png`,
      width: 512,
      height: 512,
    },
  };
}

export function resolveSeoForPath(pathname: string, baseUrl: string): ResolvedSeo {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const segments = clean.split('/').filter(Boolean);

  let lang: Lang = 'en';
  let rest = segments;
  if (segments.length > 0 && isValidLang(segments[0])) {
    lang = segments[0];
    rest = segments.slice(1);
  }

  const dir = getLangDir(lang);
  const strings = UI[lang];

  // HTML Sitemap page: /:lang/sitemap
  if (rest.length === 1 && rest[0] === 'sitemap') {
    const meta = SITEMAP_SEO_META[lang];
    const toolLinks = ALL_TOOLS.map(
      (t) =>
        `<li><a href="${escapeHtml(`${baseUrl}/${lang}/${t.category}/${t.slug}`)}">${escapeHtml(tText(t.name, lang))}</a></li>`
    ).join('');
    const trustLinks = TRUST_PAGES.map(
      (p) =>
        `<li><a href="${escapeHtml(`${baseUrl}/${lang}/${p}`)}">${escapeHtml(strings.trustLinks[p])}</a></li>`
    ).join('');

    return {
      lang,
      dir,
      title: meta.title,
      description: meta.description,
      canonicalPath: `/${lang}/sitemap`,
      altPathSuffix: '/sitemap',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: meta.title,
          description: meta.description,
          url: `${baseUrl}/${lang}/sitemap`,
          inLanguage: lang,
        },
        buildOrganizationSchema(baseUrl),
      ],
      bodyHtml: `<main><h1>${escapeHtml(meta.title)}</h1><p>${escapeHtml(meta.description)}</p><ul>${trustLinks}</ul><ul>${toolLinks}</ul><p><a href="${escapeHtml(`${baseUrl}/sitemap.xml`)}">XML Sitemap</a></p></main>`,
    };
  }

  // Trust page: /:lang/(about|privacy|terms|contact)
  if (rest.length === 1 && TRUST_PAGES.includes(rest[0] as TrustPageId)) {
    const pageId = rest[0] as TrustPageId;
    const content = TRUST_CONTENT[pageId][lang];
    const suffix = `/${pageId}`;
    const sectionsHtml = content.sections
      .map((s) => {
        const paras = s.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
        const bullets = s.bullets
          ? `<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
          : '';
        return `<section><h2>${escapeHtml(s.heading)}</h2>${paras}${bullets}</section>`;
      })
      .join('');

    return {
      lang,
      dir,
      title: buildTrustSeoTitle(pageId, lang),
      description: content.description,
      canonicalPath: `/${lang}${suffix}`,
      altPathSuffix: suffix,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type':
            pageId === 'about'
              ? 'AboutPage'
              : pageId === 'contact'
              ? 'ContactPage'
              : 'WebPage',
          name: content.title,
          description: content.description,
          url: `${baseUrl}/${lang}${suffix}`,
          inLanguage: lang,
        },
        buildOrganizationSchema(baseUrl),
      ],
      bodyHtml: `<main><h1>${escapeHtml(content.title)}</h1><p>${escapeHtml(content.description)}</p>${sectionsHtml}<p><a href="${escapeHtml(`${baseUrl}/${lang}`)}">${escapeHtml(strings.homeLink)}</a></p></main>`,
    };
  }

  // Calculator tool page: /:lang/:category/:slug
  if (rest.length === 2) {
    const tool = getToolBySlug(rest[0], rest[1]);
    if (tool) {
      const toolName = tText(tool.name, lang);
      const seoTitle = buildToolSeoTitle(tool, lang);
      const seoDesc = buildToolSeoDescription(tool, lang);
      const catLabel = tText(CATEGORY_LABELS[tool.category].label, lang);
      const suffix = `/${tool.category}/${tool.slug}`;
      const jsonLd: unknown[] = [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: toolName,
          description: seoDesc,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          browserRequirements: 'Requires JavaScript',
          inLanguage: lang,
          url: `${baseUrl}/${lang}${suffix}`,
          image: `${baseUrl}/icon-512.png`,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'calculator', item: `${baseUrl}/${lang}` },
            {
              '@type': 'ListItem',
              position: 2,
              name: catLabel,
              item: `${baseUrl}/${lang}/sitemap#${tool.category}`,
            },
            { '@type': 'ListItem', position: 3, name: toolName, item: `${baseUrl}/${lang}${suffix}` },
          ],
        },
        buildOrganizationSchema(baseUrl),
      ];
      if (tool.faqs && tool.faqs.length > 0) {
        jsonLd.push({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: tool.faqs.map((faq) => ({
            '@type': 'Question',
            name: tr(faq.q, lang),
            acceptedAnswer: { '@type': 'Answer', text: tr(faq.a, lang) },
          })),
        });
      }

      const faqsHtml =
        tool.faqs && tool.faqs.length > 0
          ? `<section><h2>${escapeHtml(strings.faqHeading)}</h2>${tool.faqs
              .map((f) => `<h3>${escapeHtml(tr(f.q, lang))}</h3><p>${escapeHtml(tr(f.a, lang))}</p>`)
              .join('')}</section>`
          : '';
      const formulaHtml = tool.formula ? `<p>${escapeHtml(tool.formula)}</p>` : '';

      return {
        lang,
        dir,
        title: seoTitle,
        description: seoDesc,
        canonicalPath: `/${lang}${suffix}`,
        altPathSuffix: suffix,
        jsonLd,
        bodyHtml: `<main><nav><a href="${escapeHtml(`${baseUrl}/${lang}`)}">calculator</a> / <a href="${escapeHtml(`${baseUrl}/${lang}/sitemap#${tool.category}`)}">${escapeHtml(catLabel)}</a></nav><h1>${escapeHtml(toolName)}</h1><p>${escapeHtml(seoDesc)}</p>${formulaHtml}${faqsHtml}</main>`,
      };
    }
  }

  // Home page: / or /:lang
  const homeMeta = HOME_SEO_META[lang];
  const toolLinks = ALL_TOOLS.map(
    (t) =>
      `<li><a href="${escapeHtml(`${baseUrl}/${lang}/${t.category}/${t.slug}`)}">${escapeHtml(tText(t.name, lang))}</a> — ${escapeHtml(tText(t.description, lang))}</li>`
  ).join('');
  const trustLinks = TRUST_PAGES.map(
    (p) =>
      `<li><a href="${escapeHtml(`${baseUrl}/${lang}/${p}`)}">${escapeHtml(strings.trustLinks[p])}</a></li>`
  ).join('');

  return {
    lang,
    dir,
    title: homeMeta.title,
    description: homeMeta.description,
    canonicalPath: `/${lang}`,
    altPathSuffix: '',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'calculator',
        alternateName: 'Calma',
        url: `${baseUrl}/${lang}`,
        inLanguage: lang,
        description: homeMeta.description,
      },
      buildOrganizationSchema(baseUrl),
    ],
    bodyHtml: `<main><h1>${escapeHtml(strings.heroTitle)}</h1><p>${escapeHtml(strings.heroSubtitle)}</p><ul>${toolLinks}</ul><nav><ul>${trustLinks}<li><a href="${escapeHtml(`${baseUrl}/${lang}/sitemap`)}">${escapeHtml(SITEMAP_SEO_META[lang].title)}</a></li></ul></nav></main>`,
  };
}

export function injectSeo(
  template: string,
  seo: ResolvedSeo,
  baseUrl: string,
  includeBodyFallback = false
): string {
  const canonicalUrl = `${baseUrl}${seo.canonicalPath}`;
  const hreflangLinks = SUPPORTED_LANGS.map(
    (code) =>
      `    <link rel="alternate" hreflang="${code}" href="${escapeHtml(`${baseUrl}/${code}${seo.altPathSuffix}`)}" />`
  ).join('\n');
  const xDefault = `    <link rel="alternate" hreflang="x-default" href="${escapeHtml(`${baseUrl}/en${seo.altPathSuffix}`)}" />`;
  const scripts = seo.jsonLd
    .map((block) => `    <script type="application/ld+json">${escapeJsonLd(block)}</script>`)
    .join('\n');

  const injectedBlock = [
    '<!--SEO_HEAD_START-->',
    `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `    <meta property="og:locale" content="${OG_LOCALE_MAP[seo.lang]}" />`,
    `    <meta property="og:image" content="${escapeHtml(`${baseUrl}/og-image.jpg`)}" />`,
    `    <meta property="og:image:width" content="1376" />`,
    `    <meta property="og:image:height" content="768" />`,
    `    <meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `    <meta name="twitter:image" content="${escapeHtml(`${baseUrl}/og-image.jpg`)}" />`,
    hreflangLinks,
    xDefault,
    scripts,
    '    <!--SEO_HEAD_END-->',
  ].join('\n');

  let out = template
    .replace(/<html\s+lang="[^"]*"(\s+dir="[^"]*")?>/i, `<html lang="${seo.lang}" dir="${seo.dir}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtml(seo.description)}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtml(seo.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtml(seo.description)}" />`
    );

  if (out.includes('<!--SEO_HEAD_PLACEHOLDER-->')) {
    out = out.replace('<!--SEO_HEAD_PLACEHOLDER-->', injectedBlock);
  } else {
    out = out.replace(/<!--SEO_HEAD_START-->[\s\S]*?<!--SEO_HEAD_END-->/, injectedBlock);
  }

  if (includeBodyFallback) {
    out = out.replace(/\s*<noscript>[\s\S]*?<\/noscript>/i, '');
    out = out.replace(
      /<div id="root">[\s\S]*?<\/div>/i,
      `<div id="root"></div>\n    <noscript>${seo.bodyHtml}</noscript>`
    );
  }

  return out;
}

export function getSitemapFilenames(): string[] {
  return ['sitemap-priority.xml', ...SUPPORTED_LANGS.map((l) => `sitemap-${l}.xml`)];
}

function buildUrlEntry(loc: string, lastmod: string, changefreq: string, priority: string): string {
  return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

export function buildSitemapIndexXml(baseUrl: string, today: string): string {
  const entries = getSitemapFilenames()
    .map(
      (file) =>
        `  <sitemap>\n    <loc>${escapeXml(`${baseUrl}/${file}`)}</loc>\n    <lastmod>${today}</lastmod>\n  </sitemap>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>\n`;
}

export function buildPrioritySitemapXml(baseUrl: string, today: string): string {
  const flagshipTools = ALL_TOOLS.filter((t) => t.custom);
  const entries = [
    ...SUPPORTED_LANGS.map((l) => buildUrlEntry(`${baseUrl}/${l}`, today, 'weekly', '1.0')),
    buildUrlEntry(`${baseUrl}/en/sitemap`, today, 'weekly', '0.7'),
    ...TRUST_PAGES.map((p) => buildUrlEntry(`${baseUrl}/en/${p}`, today, 'monthly', '0.6')),
    ...flagshipTools.map((t) =>
      buildUrlEntry(`${baseUrl}/en/${t.category}/${t.slug}`, today, 'weekly', '0.9')
    ),
  ].join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export function buildLangSitemapXml(baseUrl: string, lang: Lang, today: string): string {
  const entries = [
    buildUrlEntry(`${baseUrl}/${lang}`, today, 'weekly', '1.0'),
    buildUrlEntry(`${baseUrl}/${lang}/sitemap`, today, 'weekly', '0.7'),
    ...TRUST_PAGES.map((p) => buildUrlEntry(`${baseUrl}/${lang}/${p}`, today, 'monthly', '0.6')),
    ...ALL_TOOLS.map((t) =>
      buildUrlEntry(
        `${baseUrl}/${lang}/${t.category}/${t.slug}`,
        today,
        'weekly',
        t.custom ? '0.9' : '0.8'
      )
    ),
  ].join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

export function buildAllUrlsTxt(baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const langNames: Record<Lang, string> = {
    en: 'ENGLISH (EN)',
    fr: 'FRENCH (FR)',
    es: 'SPANISH (ES)',
    de: 'GERMAN (DE)',
    ar: 'ARABIC (AR)',
  };

  const blocks: string[] = [
    `# ALL URLS FOR ${cleanBase}`,
    `# Total: ${(ALL_TOOLS.length + TRUST_PAGES.length + 2) * SUPPORTED_LANGS.length} pages across ${SUPPORTED_LANGS.length} languages`,
    '',
    '# === PRIORITY STARTER (SUBMIT FIRST IN GOOGLE SEARCH CONSOLE) ===',
    ...SUPPORTED_LANGS.map((l) => `${cleanBase}/${l}`),
    `${cleanBase}/en/sitemap`,
    ...TRUST_PAGES.map((p) => `${cleanBase}/en/${p}`),
    ...ALL_TOOLS.filter((t) => t.custom).map((t) => `${cleanBase}/en/${t.category}/${t.slug}`),
  ];

  for (const lang of SUPPORTED_LANGS) {
    blocks.push('');
    blocks.push(`# === ${langNames[lang]} (${ALL_TOOLS.length + TRUST_PAGES.length + 2} pages) ===`);
    blocks.push(`${cleanBase}/${lang}`);
    blocks.push(`${cleanBase}/${lang}/sitemap`);
    for (const p of TRUST_PAGES) blocks.push(`${cleanBase}/${lang}/${p}`);
    for (const t of ALL_TOOLS) blocks.push(`${cleanBase}/${lang}/${t.category}/${t.slug}`);
  }

  return `${blocks.join('\n')}\n`;
}

