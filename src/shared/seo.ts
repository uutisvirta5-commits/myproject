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
import type { Lang, TrustPageId } from './types.ts';

export const TRUST_PAGES: TrustPageId[] = ['about', 'privacy', 'terms', 'contact'];

const SITEMAP_SEO_META: Record<Lang, { title: string; description: string }> = {
  en: {
    title: 'Sitemap',
    description: 'Browse every page, language version, and free online calculator available on calculator.',
  },
  fr: {
    title: 'Plan du site',
    description: 'Parcourez toutes les pages, langues et calculatrices gratuites disponibles sur calculator.',
  },
  es: {
    title: 'Mapa del sitio',
    description: 'Explora todas las páginas, idiomas y calculadoras en línea gratuitas disponibles en calculator.',
  },
  de: {
    title: 'Sitemap',
    description: 'Alle Seiten, Sprachversionen und kostenlosen Online-Rechner von calculator auf einen Blick.',
  },
  ar: {
    title: 'خريطة الموقع',
    description: 'تصفح جميع الصفحات واللغات وجميع الآلات الحاسبة المجانية المتوفرة على calculator.',
  },
};

const OG_LOCALE_MAP: Record<Lang, string> = {
  en: 'en_US',
  fr: 'fr_FR',
  es: 'es_ES',
  de: 'de_DE',
  ar: 'ar_AR',
};

export function resolveSiteUrl(): string {
  const candidates = [
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
    process.env.APP_URL,
  ];
  for (const raw of candidates) {
    if (raw && /^https?:\/\//i.test(raw) && !raw.includes('MY_APP_URL')) {
      return raw.replace(/\/+$/, '');
    }
  }
  return 'https://example.com';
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
      title: `${meta.title} — calculator`,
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
      title: `${content.title} — calculator`,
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
      ],
      bodyHtml: `<main><h1>${escapeHtml(content.title)}</h1><p>${escapeHtml(content.description)}</p>${sectionsHtml}<p><a href="${escapeHtml(`${baseUrl}/${lang}`)}">${escapeHtml(strings.homeLink)}</a></p></main>`,
    };
  }

  // Calculator tool page: /:lang/:category/:slug
  if (rest.length === 2) {
    const tool = getToolBySlug(rest[0], rest[1]);
    if (tool) {
      const toolName = tText(tool.name, lang);
      const toolDesc = tText(tool.description, lang);
      const catLabel = tText(CATEGORY_LABELS[tool.category].label, lang);
      const suffix = `/${tool.category}/${tool.slug}`;
      const jsonLd: unknown[] = [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: toolName,
          description: toolDesc,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          inLanguage: lang,
          url: `${baseUrl}/${lang}${suffix}`,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'calculator', item: `${baseUrl}/${lang}` },
            { '@type': 'ListItem', position: 2, name: catLabel, item: `${baseUrl}/${lang}` },
            { '@type': 'ListItem', position: 3, name: toolName, item: `${baseUrl}/${lang}${suffix}` },
          ],
        },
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
        title: `${toolName} — calculator`,
        description: toolDesc,
        canonicalPath: `/${lang}${suffix}`,
        altPathSuffix: suffix,
        jsonLd,
        bodyHtml: `<main><nav><a href="${escapeHtml(`${baseUrl}/${lang}`)}">calculator</a> / ${escapeHtml(catLabel)}</nav><h1>${escapeHtml(toolName)}</h1><p>${escapeHtml(toolDesc)}</p>${formulaHtml}${faqsHtml}</main>`,
      };
    }
  }

  // Home page: / or /:lang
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
    title: strings.seoHomeTitle,
    description: strings.seoHomeDesc,
    canonicalPath: `/${lang}`,
    altPathSuffix: '',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'calculator',
        url: `${baseUrl}/${lang}`,
        inLanguage: lang,
        description: strings.seoHomeDesc,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'calculator',
        url: baseUrl,
        logo: `${baseUrl}/icon.jpg`,
      },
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
    `    <meta property="og:image:width" content="1200" />`,
    `    <meta property="og:image:height" content="675" />`,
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

