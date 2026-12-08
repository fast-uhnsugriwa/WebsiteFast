import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';
import { DOSEN_PROFILES } from '../src/data/dosen';
import { DosenProfile } from '../src/types';

export const SITE_ORIGIN = 'https://fast.uhnsugriwa.ac.id';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildDosenJsonLd(dosen: DosenProfile): Record<string, unknown> {
  const jobTitleCombined = dosen.jabatanEn
    ? `${dosen.jabatan} (${dosen.jabatanEn})`
    : dosen.jabatan;

  const sameAs = (dosen.academicLinks || []).map((l) => l.url);
  const alumniOf = (dosen.education || []).map((e) => ({
    '@type': 'CollegeOrUniversity',
    name: e.institution
  }));

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: dosen.name,
    alternateName: dosen.shortName,
    jobTitle: jobTitleCombined,
    description: dosen.researchSummary,
    ...(dosen.email ? { email: `mailto:${dosen.email}` } : {}),
    url: `${SITE_ORIGIN}/dosen/${dosen.slug}`,
    image: `${SITE_ORIGIN}${encodeURI(dosen.foto)}`,
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'Universitas Hindu Negeri I Gusti Bagus Sugriwa Denpasar',
      department: {
        '@type': 'EducationalOrganization',
        name: 'Fakultas Sains dan Teknologi',
        url: `${SITE_ORIGIN}/`
      },
      url: 'https://uhnsugriwa.ac.id/'
    },
    worksFor: {
      '@type': 'EducationalOrganization',
      name: dosen.unitKerja,
      url: `${SITE_ORIGIN}/`
    },
    ...(dosen.researchInterests.length > 0 ? { knowsAbout: dosen.researchInterests } : {}),
    ...(alumniOf.length > 0 ? { alumniOf } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {})
  };
}

export function buildDosenFallbackHtml(dosen: DosenProfile): string {
  const interestsHtml = dosen.researchInterests
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');

  const projectsHtml = (dosen.projectsAndPublications || [])
    .map(
      (p) =>
        `<li><strong>${escapeHtml(p.title)}</strong>${p.year ? ` (${escapeHtml(p.year)})` : ''}: ${escapeHtml(p.description)}</li>`
    )
    .join('');

  const manualPubsHtml = (dosen.manualPublications || [])
    .map(
      (p) =>
        `<li><a href="${escapeHtml(p.url)}" rel="noopener noreferrer"><strong>${escapeHtml(p.title)}</strong></a> — ${escapeHtml(p.journal)}${p.year ? ` (${escapeHtml(String(p.year))})` : ''}</li>`
    )
    .join('');

  const coursesHtml = (dosen.courses || [])
    .map((c) => `<li>${escapeHtml(c)}</li>`)
    .join('');

  const educationHtml = (dosen.education || [])
    .map(
      (e) =>
        `<li>${escapeHtml(e.degree)} ${escapeHtml(e.major)} — ${escapeHtml(e.institution)} (${escapeHtml(e.year)})</li>`
    )
    .join('');

  const linksHtml = (dosen.academicLinks || [])
    .map(
      (l) =>
        `<li><a href="${escapeHtml(l.url)}" rel="noopener noreferrer">${escapeHtml(l.label)}</a></li>`
    )
    .join('');

  return `
<main style="max-width:960px;margin:0 auto;padding:32px 20px;font-family:Inter,system-ui,sans-serif;color:#1c1917;line-height:1.6;">
  <nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:20px;color:#57534e;">
    <a href="/">Beranda</a> &gt; <a href="/dosen">Dosen &amp; Tenaga Pendidik</a> &gt; <span>${escapeHtml(dosen.shortName)}</span>
  </nav>
  <header style="margin-bottom:24px;">
    <h1 style="font-size:28px;font-weight:800;margin:0 0 8px;">${escapeHtml(dosen.name)}</h1>
    <p style="font-size:16px;font-weight:700;color:#c2410c;margin:0 0 4px;">${escapeHtml(dosen.jabatan)}</p>
    ${dosen.jabatanEn ? `<p style="font-size:14px;font-style:italic;color:#44403c;margin:0 0 8px;">${escapeHtml(dosen.jabatanEn)}</p>` : ''}
    <p style="margin:0 0 8px;">${escapeHtml(dosen.unitKerja)}</p>
    ${dosen.email ? `<p style="margin:0 0 6px;">Email Institusi: <a href="mailto:${escapeHtml(dosen.email)}">${escapeHtml(dosen.email)}</a></p>` : ''}
    <p style="font-size:13px;color:#57534e;margin:0;">NIP: ${escapeHtml(dosen.nip)}${dosen.nuptk ? ` | NUPTK: ${escapeHtml(dosen.nuptk)}` : ''}</p>
  </header>
  ${linksHtml ? `<section style="margin-bottom:20px;"><h2>Profil Peneliti</h2><ul>${linksHtml}</ul></section>` : ''}
  <section style="margin-bottom:20px;">
    <h2>Ringkasan Riset (Research Profile)</h2>
    <p>${escapeHtml(dosen.researchSummary)}</p>
  </section>
  ${interestsHtml ? `<section style="margin-bottom:20px;"><h2>Fokus Keilmuan (Research Interests)</h2><ul>${interestsHtml}</ul></section>` : ''}
  ${projectsHtml ? `<section style="margin-bottom:20px;"><h2>Proyek Riset &amp; Publikasi Pilihan</h2><ol>${projectsHtml}</ol></section>` : ''}
  ${manualPubsHtml ? `<section style="margin-bottom:20px;"><h2>Daftar Publikasi Ilmiah</h2><ol>${manualPubsHtml}</ol></section>` : ''}
  ${coursesHtml ? `<section style="margin-bottom:20px;"><h2>Mata Kuliah Diampu</h2><ul>${coursesHtml}</ul></section>` : ''}
  ${educationHtml ? `<section style="margin-bottom:20px;"><h2>Riwayat Pendidikan</h2><ul>${educationHtml}</ul></section>` : ''}
</main>`.trim();
}

export function injectDosenHtml(baseHtml: string, dosen: DosenProfile): string {
  const $ = cheerio.load(baseHtml);
  const canonicalUrl = `${SITE_ORIGIN}/dosen/${dosen.slug}`;
  const titleText = `${dosen.name} — Fakultas Sains dan Teknologi UHN I Gusti Bagus Sugriwa`;
  const descriptionText = `${dosen.name} — ${dosen.jabatan}${dosen.jabatanEn ? ` (${dosen.jabatanEn})` : ''}. ${dosen.unitKerja}. ${dosen.researchSummary}`;
  const imageUrl = `${SITE_ORIGIN}${encodeURI(dosen.foto)}`;

  $('title').text(titleText);
  $('meta[name="description"]').attr('content', descriptionText);
  $('meta[property="og:title"]').attr('content', titleText);
  $('meta[property="og:description"]').attr('content', descriptionText);
  $('meta[property="og:type"]').attr('content', 'profile');

  $('link[rel="canonical"]').remove();
  $('meta[property="og:url"]').remove();
  $('meta[property="og:image"]').remove();
  $('script[type="application/ld+json"]').remove();

  $('head').append(
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />\n` +
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />\n` +
      `<meta property="og:image" content="${escapeHtml(imageUrl)}" />\n` +
      `<script type="application/ld+json">${JSON.stringify(buildDosenJsonLd(dosen))}</script>\n`
  );

  $('#root').html(buildDosenFallbackHtml(dosen));
  return $.html();
}

export function injectDirectoryHtml(baseHtml: string): string {
  const $ = cheerio.load(baseHtml);
  const canonicalUrl = `${SITE_ORIGIN}/dosen`;
  const titleText =
    'Direktori Dosen & Tenaga Pendidik — Fakultas Sains dan Teknologi UHN I Gusti Bagus Sugriwa';
  const descriptionText =
    'Direktori resmi dosen tetap dan tenaga kependidikan Fakultas Sains dan Teknologi Universitas Hindu Negeri I Gusti Bagus Sugriwa Denpasar.';

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Direktori Dosen & Tenaga Pendidik Fakultas Sains dan Teknologi UHN I Gusti Bagus Sugriwa Denpasar',
    url: canonicalUrl,
    itemListElement: DOSEN_PROFILES.map((d, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'Person',
        name: d.name,
        jobTitle: d.jabatanEn ? `${d.jabatan} (${d.jabatanEn})` : d.jabatan,
        ...(d.email ? { email: `mailto:${d.email}` } : {}),
        url: `${SITE_ORIGIN}/dosen/${d.slug}`
      }
    }))
  };

  const listHtml = DOSEN_PROFILES.map(
    (d) =>
      `<li style="margin-bottom:12px;">` +
      `<a href="/dosen/${escapeHtml(d.slug)}"><strong>${escapeHtml(d.name)}</strong></a> — ${escapeHtml(d.jabatan)}` +
      `${d.email ? ` (<a href="mailto:${escapeHtml(d.email)}">${escapeHtml(d.email)}</a>)` : ''}` +
      `</li>`
  ).join('\n');

  $('title').text(titleText);
  $('meta[name="description"]').attr('content', descriptionText);
  $('meta[property="og:title"]').attr('content', titleText);
  $('meta[property="og:description"]').attr('content', descriptionText);
  $('link[rel="canonical"]').remove();
  $('meta[property="og:url"]').remove();
  $('script[type="application/ld+json"]').remove();

  $('head').append(
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />\n` +
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />\n` +
      `<script type="application/ld+json">${JSON.stringify(itemListJsonLd)}</script>\n`
  );

  $('#root').html(
    `<main style="max-width:960px;margin:0 auto;padding:32px 20px;font-family:Inter,system-ui,sans-serif;color:#1c1917;">` +
      `<nav aria-label="Breadcrumb"><a href="/">Beranda</a> &gt; <span>Dosen &amp; Tenaga Pendidik</span></nav>` +
      `<h1>Direktori Dosen &amp; Tenaga Pendidik Fakultas Sains dan Teknologi</h1>` +
      `<p>Universitas Hindu Negeri I Gusti Bagus Sugriwa Denpasar</p>` +
      `<ul>${listHtml}</ul>` +
      `</main>`
  );

  return $.html();
}

export function injectHomeFallbackHtml(baseHtml: string): string {
  const $ = cheerio.load(baseHtml);
  if ($('#root').html()?.trim()) return $.html();

  $('#root').html(
    `<main style="max-width:960px;margin:0 auto;padding:32px 20px;font-family:Inter,system-ui,sans-serif;color:#1c1917;">` +
      `<h1>Fakultas Sains dan Teknologi — UHN I Gusti Bagus Sugriwa Denpasar</h1>` +
      `<nav><a href="/">Beranda</a> | <a href="/dosen">Dosen &amp; Tenaga Pendidik</a> | <a href="/sains-informasi">S1 Sains Informasi</a></nav>` +
      `</main>`
  );
  return $.html();
}

function runPrerender() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const baseIndexPath = path.join(distDir, 'index.html');

  if (!fs.existsSync(baseIndexPath)) {
    throw new Error(`File ${baseIndexPath} tidak ditemukan. Jalankan vite build terlebih dahulu.`);
  }

  const baseHtml = fs.readFileSync(baseIndexPath, 'utf-8');

  // 1. Suntikkan tautan navigasi fallback ringan di root index.html untuk crawler non-JS
  fs.writeFileSync(baseIndexPath, injectHomeFallbackHtml(baseHtml), 'utf-8');

  // 2. Buat halaman direktori statis dist/dosen.html (melayani /dosen dengan 200 OK tanpa redirect)
  const dosenDirectoryPath = path.join(distDir, 'dosen.html');
  fs.writeFileSync(dosenDirectoryPath, injectDirectoryHtml(baseHtml), 'utf-8');

  // 3. Buat halaman detail profil statis dist/dosen/[slug].html untuk setiap dosen
  const dosenSubDir = path.join(distDir, 'dosen');
  fs.mkdirSync(dosenSubDir, { recursive: true });

  for (const dosen of DOSEN_PROFILES) {
    const outFile = path.join(dosenSubDir, `${dosen.slug}.html`);
    fs.writeFileSync(outFile, injectDosenHtml(baseHtml, dosen), 'utf-8');
  }

  console.log(
    `[prerenderDosen] Berhasil membuat dist/dosen.html dan ${DOSEN_PROFILES.length} halaman profil di dist/dosen/[slug].html`
  );
}

// Jalankan hanya saat dieksekusi langsung sebagai script post-build
const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (invokedPath.endsWith('prerenderDosen.ts') || invokedPath.endsWith('prerenderDosen.mjs')) {
  runPrerender();
}
