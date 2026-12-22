import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import 'dotenv/config';
import { createServer as createViteServer } from 'vite';
import { ALL_TOOLS, getToolBySlug } from './src/shared/catalog.ts';
import {
  CATEGORY_LABELS,
  SUPPORTED_LANGS,
  TRUST_CONTENT,
  UI,
  getLangDir,
  isValidLang,
  tText,
} from './src/shared/i18n.ts';
import type { Lang, TrustPageId } from './src/shared/types.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Confined server-side data directory (outside dist/public)
const DATA_DIR = path.resolve(process.cwd(), 'data');
const CONTACT_FILE = path.resolve(DATA_DIR, 'contact_messages.json');

interface StoredContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  lang: Lang;
  createdAt: string;
}

const TRUST_PAGES: TrustPageId[] = ['about', 'privacy', 'terms', 'contact'];

// Simple in-memory per-IP rate limiter for POST /api/contact (5 req / 10 min)
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX) {
    rateBuckets.set(ip, prev);
    return true;
  }
  prev.push(now);
  rateBuckets.set(ip, prev);
  return false;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function getBaseUrl(req: express.Request): string {
  const envUrl = process.env.APP_URL;
  if (envUrl && /^https?:\/\//i.test(envUrl) && !envUrl.includes('MY_APP_URL')) {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`).split(',')[0].trim();
  return `${proto}://${host}`;
}

function saveContactMessage(entry: StoredContactMessage): void {
  if (!CONTACT_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  let existing: StoredContactMessage[] = [];
  if (fs.existsSync(CONTACT_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(CONTACT_FILE, 'utf-8'));
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = [];
    }
  }
  existing.unshift(entry);
  fs.writeFileSync(CONTACT_FILE, JSON.stringify(existing.slice(0, 500), null, 2), 'utf-8');
}

interface ResolvedSeo {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  title: string;
  description: string;
  canonicalPath: string;
  altPathSuffix: string;
  jsonLd: unknown[];
}

function resolveSeoForPath(pathname: string, baseUrl: string): ResolvedSeo {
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

  // Trust page: /:lang/(about|privacy|terms|contact)
  if (rest.length === 1 && TRUST_PAGES.includes(rest[0] as TrustPageId)) {
    const pageId = rest[0] as TrustPageId;
    const content = TRUST_CONTENT[pageId][lang];
    const suffix = `/${pageId}`;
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
          '@type': pageId === 'about' ? 'AboutPage' : pageId === 'contact' ? 'ContactPage' : 'WebPage',
          name: content.title,
          description: content.description,
          url: `${baseUrl}/${lang}${suffix}`,
          inLanguage: lang,
        },
      ],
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
            { '@type': 'ListItem', position: 1, name: 'calculator', item: `${baseUrl}/${lang}/` },
            { '@type': 'ListItem', position: 2, name: catLabel, item: `${baseUrl}/${lang}/` },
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
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a },
          })),
        });
      }
      return {
        lang,
        dir,
        title: `${toolName} — calculator`,
        description: toolDesc,
        canonicalPath: `/${lang}${suffix}`,
        altPathSuffix: suffix,
        jsonLd,
      };
    }
  }

  // Home page: / or /:lang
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
  };
}

function injectSeo(template: string, seo: ResolvedSeo, baseUrl: string): string {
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
    `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `    <meta property="og:image" content="${escapeHtml(`${baseUrl}/og-image.jpg`)}" />`,
    `    <meta property="og:image:width" content="1200" />`,
    `    <meta property="og:image:height" content="675" />`,
    `    <meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `    <meta name="twitter:image" content="${escapeHtml(`${baseUrl}/og-image.jpg`)}" />`,
    hreflangLinks,
    xDefault,
    scripts,
  ].join('\n');

  return template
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
    )
    .replace('<!--SEO_HEAD_PLACEHOLDER-->', injectedBlock);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  // robots.txt for search crawlers
  app.get('/robots.txt', (req, res) => {
    const base = getBaseUrl(req);
    res
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`);
  });

  // Dynamic multilingual XML sitemap covering all 5 languages × all 114+ tools & trust pages
  app.get('/sitemap.xml', (req, res) => {
    const base = getBaseUrl(req);
    const suffixes: string[] = [
      '',
      ...TRUST_PAGES.map((p) => `/${p}`),
      ...ALL_TOOLS.map((t) => `/${t.category}/${t.slug}`),
    ];
    const today = new Date().toISOString().slice(0, 10);

    const urlEntries = suffixes
      .flatMap((suffix) =>
        SUPPORTED_LANGS.map((lang) => {
          const loc = `${base}/${lang}${suffix}`;
          const alternates = SUPPORTED_LANGS.map(
            (alt) =>
              `    <xhtml:link rel="alternate" hreflang="${alt}" href="${escapeHtml(`${base}/${alt}${suffix}`)}" />`
          ).join('\n');
          const priority = suffix === '' ? '1.0' : TRUST_PAGES.includes(suffix.slice(1) as TrustPageId) ? '0.6' : '0.8';
          return `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n${alternates}\n  </url>`;
        })
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlEntries}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Server-backed Contact Us API endpoint
  app.post('/api/contact', (req, res) => {
    const clientIp = String(req.headers['x-forwarded-for'] || req.ip || 'unknown').split(',')[0].trim();
    if (isRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a few minutes before sending again.' });
      return;
    }

    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const lang: Lang = isValidLang(body.lang) ? body.lang : 'en';

    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ error: 'Please provide a valid name (2–120 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (subject.length > 180) {
      res.status(400).json({ error: 'Subject is too long (max 180 characters).' });
      return;
    }
    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({ error: 'Message must be between 10 and 3000 characters.' });
      return;
    }

    const entry: StoredContactMessage = {
      id: crypto.randomUUID(),
      name,
      email,
      subject,
      message,
      lang,
      createdAt: new Date().toISOString(),
    };

    try {
      saveContactMessage(entry);
      res.status(201).json({ ok: true, id: entry.id });
    } catch {
      res.status(500).json({ error: 'Could not save message right now.' });
    }
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const pathname = url.split('?')[0];
        if (pathname.startsWith('/api/')) {
          res.status(404).json({ error: 'Not found' });
          return;
        }
        let template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        const baseUrl = getBaseUrl(req);
        const seo = resolveSeoForPath(pathname, baseUrl);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(injectSeo(template, seo, baseUrl));
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));

    app.get('*', (req, res) => {
      const pathname = req.originalUrl.split('?')[0];
      if (pathname.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      const template = fs.readFileSync(path.resolve(distDir, 'index.html'), 'utf-8');
      const baseUrl = getBaseUrl(req);
      const seo = resolveSeoForPath(pathname, baseUrl);
      res.status(200).set({ 'Content-Type': 'text/html' }).end(injectSeo(template, seo, baseUrl));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
