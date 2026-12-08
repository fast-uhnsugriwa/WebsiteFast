import type { VercelRequest, VercelResponse } from '@vercel/node';

const UHN_SUGRIWA_INSTITUTION_ID = 'I4405273538';

const IGNORED_TOKENS = new Set([
  'dr',
  'eng',
  'prof',
  'ir',
  'drs',
  'dra',
  'i',
  'ni',
  'putu',
  'made',
  'nyoman',
  'ketut',
  'wayan',
  'kadek',
  'komang',
  'gede',
  'luh',
  'gusti',
  'ayu',
  'ida',
  'bagus',
  'dewa',
  'anak',
  'agung',
  's',
  'm',
  'kom',
  'mt',
  'mpd',
  'pd',
  'ag',
  'sn',
  'si',
  'se',
  'st',
  'cs',
  'sm',
  'skm',
  'sos',
  'ap',
  'h',
  'ikom',
  'pdh'
]);

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractDistinctiveTokens(cleanName: string): string[] {
  const tokens = normalizeText(cleanName)
    .split(' ')
    .filter((t) => t.length >= 3 && !IGNORED_TOKENS.has(t));
  if (tokens.length > 0) return tokens;
  return normalizeText(cleanName)
    .split(' ')
    .filter((t) => t.length >= 2);
}

function isAuthorNameMatch(candidateName: string, targetCleanName: string): boolean {
  const normCandidate = normalizeText(candidateName);
  const normTarget = normalizeText(targetCleanName);
  if (!normCandidate || !normTarget) return false;
  if (normCandidate === normTarget) return true;

  const candidateWords = new Set(normCandidate.split(' '));
  const distinctive = extractDistinctiveTokens(targetCleanName);
  if (distinctive.length === 0) return false;

  const matched = distinctive.filter((tok) => candidateWords.has(tok));
  if (distinctive.length === 1) {
    return matched.length === 1 && normCandidate.split(' ').length <= 4;
  }
  // Pencocokan nama ketat: semua kata khas nama dosen wajib cocok persis
  return matched.length === distinctive.length;
}

function extractSintaAndIndexBadges(work: any): string[] {
  const badges: string[] = [];
  const listedIn: string[] = work?.primary_location?.source?.listed_in || [];
  for (const tag of listedIn) {
    const m = /^sinta-s([1-6])$/i.exec(tag);
    if (m) badges.push(`SINTA ${m[1]}`);
    else if (tag.toLowerCase() === 'doaj') badges.push('DOAJ');
  }
  if (work?.open_access?.is_oa && badges.length === 0) {
    badges.push('Open Access');
  }
  return Array.from(new Set(badges));
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rawName = typeof req.query.name === 'string' ? req.query.name.trim() : '';
  if (!rawName || rawName.length < 3) {
    return res.status(400).json({ error: 'Parameter ?name= wajib diisi.' });
  }

  // Bersihkan gelar akademis dari nama jika masih ada
  const cleanName = rawName
    .replace(/\b(Dr\.?\s*Eng\.?|Dr\.?|Prof\.?|Ir\.?)\s*/gi, '')
    .split(',')[0]
    .trim();

  const apiKeyParam = process.env.OPENALEX_API_KEY
    ? `&api_key=${encodeURIComponent(process.env.OPENALEX_API_KEY.trim())}`
    : '';
  const mailtoParam = '&mailto=fast@uhnsugriwa.ac.id';

  try {
    // 1. Cari OpenAlex Author ID yang cocok dengan nama dosen
    const authorSearchUrl = `https://api.openalex.org/authors?search=${encodeURIComponent(cleanName)}&per-page=8&select=id,display_name,display_name_alternatives,raw_author_names,affiliations,works_count${mailtoParam}${apiKeyParam}`;
    const authorRes = await fetch(authorSearchUrl, { signal: AbortSignal.timeout(8000) });

    if (!authorRes.ok) {
      return res.status(502).json({ error: 'Gagal menghubungi OpenAlex API.' });
    }

    const authorData: any = await authorRes.json();
    const candidates: any[] = Array.isArray(authorData?.results) ? authorData.results : [];

    const matchedAuthorIds: string[] = [];
    for (const author of candidates) {
      const namesToCheck: string[] = [
        author.display_name,
        ...(Array.isArray(author.display_name_alternatives) ? author.display_name_alternatives : []),
        ...(Array.isArray(author.raw_author_names) ? author.raw_author_names : [])
      ].filter(Boolean);

      const hasNameMatch = namesToCheck.some((n) => isAuthorNameMatch(n, cleanName));
      const hasUhnAffiliation = Array.isArray(author.affiliations)
        ? author.affiliations.some((aff: any) => aff?.institution?.id?.endsWith(UHN_SUGRIWA_INSTITUTION_ID))
        : false;

      if (hasNameMatch || (hasUhnAffiliation && namesToCheck.some((n) => normalizeText(n).includes(extractDistinctiveTokens(cleanName)[0] || '')))) {
        const shortId = String(author.id || '').replace('https://openalex.org/', '');
        if (shortId) matchedAuthorIds.push(shortId);
      }
    }

    if (matchedAuthorIds.length === 0) {
      res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400');
      return res.status(200).json({ source: 'openalex', count: 0, data: [] });
    }

    // 2. Ambil daftar publikasi dari author IDs yang cocok (maks 4 ID)
    const idFilter = matchedAuthorIds.slice(0, 4).join('|');
    const worksUrl = `https://api.openalex.org/works?filter=author.id:${encodeURIComponent(idFilter)}&sort=publication_year:desc&per-page=25&select=id,title,publication_year,doi,primary_location,authorships,cited_by_count,open_access${mailtoParam}${apiKeyParam}`;
    const worksRes = await fetch(worksUrl, { signal: AbortSignal.timeout(8000) });

    if (!worksRes.ok) {
      return res.status(502).json({ error: 'Gagal mengambil daftar publikasi dari OpenAlex.' });
    }

    const worksData: any = await worksRes.json();
    const rawWorks: any[] = Array.isArray(worksData?.results) ? worksData.results : [];

    // 3. Verifikasi setiap publikasi & deteksi posisi penulis (penulis pertama vs penulis kedua/anggota)
    const seenTitles = new Set<string>();
    const publications = rawWorks
      .map((work) => {
        if (!work?.title) return null;
        const authorships: any[] = Array.isArray(work.authorships) ? work.authorships : [];
        const matchedIndex = authorships.findIndex((a) => {
          const rawAuthor = a?.raw_author_name || a?.author?.display_name || '';
          return isAuthorNameMatch(rawAuthor, cleanName);
        });
        if (matchedIndex === -1) return null;

        const matchedAuthorship = authorships[matchedIndex];
        const isFirst = matchedIndex === 0 || matchedAuthorship?.author_position === 'first';
        const authorOrder = isFirst ? 1 : matchedIndex + 1;

        const title = String(work.title).trim();
        const journal =
          work?.primary_location?.source?.display_name ||
          work?.primary_location?.raw_source_name ||
          'Jurnal Ilmiah Terindeks';
        const doi = work?.doi ? String(work.doi) : undefined;
        const url =
          doi ||
          work?.primary_location?.landing_page_url ||
          work?.id ||
          'https://openalex.org/';
        const authors = authorships
          .map((a: any) => a?.raw_author_name || a?.author?.display_name)
          .filter(Boolean)
          .slice(0, 6);

        return {
          id: String(work.id || title),
          title,
          year: typeof work.publication_year === 'number' ? work.publication_year : null,
          journal,
          url,
          doi,
          authors,
          authorOrder,
          authorRole: isFirst ? ('first' as const) : ('coauthor' as const),
          citedByCount: typeof work.cited_by_count === 'number' ? work.cited_by_count : 0,
          badges: extractSintaAndIndexBadges(work)
        };
      })
      .filter((pub): pub is NonNullable<typeof pub> => {
        if (!pub) return false;
        const key = normalizeText(pub.title);
        if (!key || seenTitles.has(key)) return false;
        seenTitles.add(key);
        return true;
      })
      .slice(0, 20);

    // Cache 6 jam di Vercel CDN agar cepat dan otomatis sinkron bila ada jurnal baru
    res.setHeader('Cache-Control', 'public, s-maxage=21600, stale-while-revalidate=86400');
    return res.status(200).json({
      source: 'openalex',
      count: publications.length,
      data: publications
    });
  } catch (err: any) {
    return res.status(502).json({
      error: err?.message || 'Koneksi ke OpenAlex gagal.'
    });
  }
}
