import fs from 'node:fs';
import path from 'node:path';
import { ALL_TOOLS } from '../src/shared/catalog.ts';
import { SUPPORTED_LANGS } from '../src/shared/i18n.ts';
import { TRUST_PAGES, escapeXml, resolveSiteUrl } from '../src/shared/seo.ts';
import type { TrustPageId } from '../src/shared/types.ts';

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
  '/sitemap',
  ...TRUST_PAGES.map((p) => `/${p}`),
  ...ALL_TOOLS.map((t) => `/${t.category}/${t.slug}`),
];

const urlEntries = suffixes
  .flatMap((suffix) =>
    SUPPORTED_LANGS.map((lang) => {
      const loc = `${base}/${lang}${suffix}`;
      const alternates = [
        ...SUPPORTED_LANGS.map(
          (alt) =>
            `    <xhtml:link rel="alternate" hreflang="${alt}" href="${escapeXml(`${base}/${alt}${suffix}`)}" />`
        ),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${base}/en${suffix}`)}" />`,
      ].join('\n');
      const priority =
        suffix === ''
          ? '1.0'
          : suffix === '/sitemap'
          ? '0.7'
          : TRUST_PAGES.includes(suffix.slice(1) as TrustPageId)
          ? '0.6'
          : '0.8';
      return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n${alternates}\n  </url>`;
    })
  )
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlEntries}\n</urlset>\n`;
fs.writeFileSync(path.resolve(publicDir, 'sitemap.xml'), sitemap, 'utf-8');

console.log(`Generated robots.txt and sitemap.xml (${suffixes.length * SUPPORTED_LANGS.length} URLs) for ${base}`);
