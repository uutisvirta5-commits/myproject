import fs from 'node:fs';
import path from 'node:path';
import { ALL_TOOLS } from '../src/shared/catalog.ts';
import { SUPPORTED_LANGS } from '../src/shared/i18n.ts';
import { TRUST_PAGES, injectSeo, resolveSeoForPath, resolveSiteUrl } from '../src/shared/seo.ts';

const distDir = path.resolve(process.cwd(), 'dist');
const templatePath = path.resolve(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  throw new Error(`Missing built template at ${templatePath}. Run "vite build" first.`);
}

const template = fs.readFileSync(templatePath, 'utf-8');
const baseUrl = resolveSiteUrl();

const suffixes: string[] = [
  '',
  '/sitemap',
  ...TRUST_PAGES.map((p) => `/${p}`),
  ...ALL_TOOLS.map((t) => `/${t.category}/${t.slug}`),
];

let written = 0;

for (const lang of SUPPORTED_LANGS) {
  for (const suffix of suffixes) {
    const routePath = `/${lang}${suffix}`;
    const seo = resolveSeoForPath(routePath, baseUrl);
    const html = injectSeo(template, seo, baseUrl, true);
    const targetDir = path.join(distDir, ...routePath.split('/').filter(Boolean));
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
    written += 1;
  }
}

// Also enrich root dist/index.html with English home SEO (canonical -> /en)
const rootSeo = resolveSeoForPath('/', baseUrl);
const rootHtml = injectSeo(template, rootSeo, baseUrl, true);
fs.writeFileSync(templatePath, rootHtml, 'utf-8');

console.log(`Pre-rendered ${written} static SEO HTML pages (+ root index.html) for ${baseUrl}`);
