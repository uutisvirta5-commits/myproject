import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import 'dotenv/config';
import { createServer as createViteServer } from 'vite';
import { SUPPORTED_LANGS, isValidLang } from './src/shared/i18n.ts';
import {
  buildAllUrlsTxt,
  buildLangSitemapXml,
  buildPrioritySitemapXml,
  buildSitemapIndexXml,
  injectSeo,
  resolveSeoForPath,
} from './src/shared/seo.ts';
import { buildSeoIndexPdfString } from './src/shared/seoPdf.ts';
import type { Lang } from './src/shared/types.ts';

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

function getBaseUrl(req: express.Request): string {
  const envUrl = process.env.URL || process.env.DEPLOY_PRIME_URL || process.env.APP_URL;
  if (
    envUrl &&
    /^https?:\/\//i.test(envUrl) &&
    !envUrl.includes('MY_APP_URL') &&
    !envUrl.includes('ais-dev-') &&
    !envUrl.includes('ais-pre-')
  ) {
    return envUrl.replace(/\/+$/, '');
  }
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (
    host &&
    !host.startsWith('localhost') &&
    !host.startsWith('127.0.0.1') &&
    !host.includes('ais-dev-') &&
    !host.includes('ais-pre-')
  ) {
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
    return `${proto}://${host}`;
  }
  return 'https://calculeonline.netlify.app';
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

  // Lightweight Sitemap Index (points to priority + per-language sitemaps)
  app.get('/sitemap.xml', (req, res) => {
    const base = getBaseUrl(req);
    const today = new Date().toISOString().slice(0, 10);
    res.type('application/xml').send(buildSitemapIndexXml(base, today));
  });

  // Priority starter sitemap (~28 key URLs for fast initial Google indexing)
  app.get('/sitemap-priority.xml', (req, res) => {
    const base = getBaseUrl(req);
    const today = new Date().toISOString().slice(0, 10);
    res.type('application/xml').send(buildPrioritySitemapXml(base, today));
  });

  // Per-language lightweight sitemaps (120 URLs each)
  for (const lang of SUPPORTED_LANGS) {
    app.get(`/sitemap-${lang}.xml`, (req, res) => {
      const base = getBaseUrl(req);
      const today = new Date().toISOString().slice(0, 10);
      res.type('application/xml').send(buildLangSitemapXml(base, lang, today));
    });
  }

  // Direct downloadable clickable PDF of all 600 URLs for manual Google Search Console indexing
  app.get('/calculator-seo-index.pdf', (req, res) => {
    const base = getBaseUrl(req);
    const today = new Date().toISOString().slice(0, 10);
    const pdfBuf = Buffer.from(buildSeoIndexPdfString(base, today), 'latin1');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="calculator-seo-index.pdf"');
    res.send(pdfBuf);
  });

  // Plain text file containing all 600 URLs grouped by language
  app.get('/all-urls.txt', (req, res) => {
    const base = getBaseUrl(req);
    res.type('text/plain; charset=utf-8').send(buildAllUrlsTxt(base));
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
