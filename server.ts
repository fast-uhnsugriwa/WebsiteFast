import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { getDosenBySlug } from './src/data/dosen';
import { getResearchGroupBySlug } from './src/data/researchGroups';
import {
  injectDirectoryHtml,
  injectDosenHtml,
  injectResearchDirectoryHtml,
  injectResearchGroupHtml
} from './scripts/prerenderDosen';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');

function readBaseHtml(): string {
  return fs.readFileSync(INDEX_HTML_PATH, 'utf-8');
}

// Serve static built assets (CSS, JS, images in public/)
app.use(express.static(DIST_DIR, { extensions: ['html'] }));

// Explicit /dosen directory route with Cheerio pre-injection
app.get(['/dosen', '/dosen/'], (_req, res) => {
  const html = injectDirectoryHtml(readBaseHtml());
  res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(html);
});

// Explicit /dosen/:slug profile route with Cheerio + JSON-LD Person pre-injection
app.get('/dosen/:slug', (req, res) => {
  const dosen = getDosenBySlug(req.params.slug);
  if (dosen && dosen.role === 'dosen') {
    const html = injectDosenHtml(readBaseHtml(), dosen);
    return res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(html);
  }
  const directoryHtml = injectDirectoryHtml(readBaseHtml());
  return res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(directoryHtml);
});

// Explicit /riset directory route
app.get(['/riset', '/riset/'], (_req, res) => {
  const html = injectResearchDirectoryHtml(readBaseHtml());
  res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(html);
});

// Explicit /riset/:slug route with Cheerio + JSON-LD ResearchOrganization pre-injection
app.get('/riset/:slug', (req, res) => {
  const group = getResearchGroupBySlug(req.params.slug);
  if (group) {
    const html = injectResearchGroupHtml(readBaseHtml(), group);
    return res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(html);
  }
  const html = injectResearchDirectoryHtml(readBaseHtml());
  return res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(html);
});

// SPA fallback for all other client-side routes
app.get('*', (_req, res) => {
  res.status(200).sendFile(INDEX_HTML_PATH);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[FAST Server] Running on http://localhost:${PORT}`);
});
