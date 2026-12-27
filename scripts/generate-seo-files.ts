import fs from 'node:fs';
import path from 'node:path';
import { SUPPORTED_LANGS } from '../src/shared/i18n.ts';
import {
  buildLangSitemapXml,
  buildPrioritySitemapXml,
  buildSitemapIndexXml,
  resolveSiteUrl,
} from '../src/shared/seo.ts';

const base = resolveSiteUrl();
const today = new Date().toISOString().slice(0, 10);
const publicDir = path.resolve(process.cwd(), 'public');

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

const robots = `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`;
fs.writeFileSync(path.resolve(publicDir, 'robots.txt'), robots, 'utf-8');

// Write lightweight sitemap index
fs.writeFileSync(
  path.resolve(publicDir, 'sitemap.xml'),
  buildSitemapIndexXml(base, today),
  'utf-8'
);

// Write priority starter sitemap (best for fast initial Google indexing)
fs.writeFileSync(
  path.resolve(publicDir, 'sitemap-priority.xml'),
  buildPrioritySitemapXml(base, today),
  'utf-8'
);

// Write lightweight per-language sitemaps
for (const lang of SUPPORTED_LANGS) {
  fs.writeFileSync(
    path.resolve(publicDir, `sitemap-${lang}.xml`),
    buildLangSitemapXml(base, lang, today),
    'utf-8'
  );
}

console.log(
  `Generated robots.txt, sitemap.xml index, sitemap-priority.xml, and ${SUPPORTED_LANGS.length} per-language sitemaps for ${base}`
);
