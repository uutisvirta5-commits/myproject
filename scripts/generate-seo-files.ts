import fs from 'node:fs';
import path from 'node:path';
import { ALL_TOOLS } from '../src/shared/catalog.ts';
import { SUPPORTED_LANGS } from '../src/shared/i18n.ts';
import type { TrustPageId } from '../src/shared/types.ts';

const TRUST_PAGES: TrustPageId[] = ['about', 'privacy', 'terms', 'contact'];

function resolveSiteUrl(): string {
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

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const base = resolveSiteUrl();
const today = new Date().toISOString().slice(0, 10);
const publicDir = path.resolve(process.cwd(), 'public');

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

const robots = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`;
fs.writeFileSync(path.resolve(publicDir, 'robots.txt'), robots, 'utf-8');

const suffixes: string[] = [
  '',
  ...TRUST_PAGES.map((p) => `/${p}`),
  ...ALL_TOOLS.map((t) => `/${t.category}/${t.slug}`),
];

const urlEntries = suffixes
  .flatMap((suffix) =>
    SUPPORTED_LANGS.map((lang) => {
      const loc = `${base}/${lang}${suffix}`;
      const alternates = SUPPORTED_LANGS.map(
        (alt) =>
          `    <xhtml:link rel="alternate" hreflang="${alt}" href="${escapeXml(`${base}/${alt}${suffix}`)}" />`
      ).join('\n');
      const priority = suffix === '' ? '1.0' : TRUST_PAGES.includes(suffix.slice(1) as TrustPageId) ? '0.6' : '0.8';
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n${alternates}\n  </url>`;
    })
  )
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlEntries}\n</urlset>\n`;
fs.writeFileSync(path.resolve(publicDir, 'sitemap.xml'), sitemap, 'utf-8');

console.log(`Generated robots.txt and sitemap.xml (${suffixes.length * SUPPORTED_LANGS.length} URLs) for ${base}`);
