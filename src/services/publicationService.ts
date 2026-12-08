import { AutoPublication } from '../types';

const CACHE_PREFIX = 'fast_sugriwa_dosen_pubs_v4_';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 jam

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

function cleanAuthorName(rawName: string): string {
  return rawName
    .replace(/\b(Dr\.?\s*Eng\.?|Dr\.?|Prof\.?|Ir\.?)\s*/gi, '')
    .split(',')[0]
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

function extractBadges(work: any): string[] {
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

async function fetchDirectFromOpenAlex(rawName: string): Promise<AutoPublication[]> {
  const cleanName = cleanAuthorName(rawName);
  const mailto = '&mailto=fast@uhnsugriwa.ac.id';

  const authorRes = await fetch(
    `https://api.openalex.org/authors?search=${encodeURIComponent(cleanName)}&per-page=8&select=id,display_name,display_name_alternatives,raw_author_names,affiliations${mailto}`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (!authorRes.ok) return [];

  const authorData: any = await authorRes.json();
  const candidates: any[] = Array.isArray(authorData?.results) ? authorData.results : [];

  const matchedIds: string[] = [];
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

    if (
      hasNameMatch ||
      (hasUhnAffiliation &&
        namesToCheck.some((n) => normalizeText(n).includes(extractDistinctiveTokens(cleanName)[0] || '')))
    ) {
      const shortId = String(author.id || '').replace('https://openalex.org/', '');
      if (shortId) matchedIds.push(shortId);
    }
  }

  if (matchedIds.length === 0) return [];

  const worksRes = await fetch(
    `https://api.openalex.org/works?filter=author.id:${encodeURIComponent(matchedIds.slice(0, 4).join('|'))}&sort=publication_year:desc&per-page=25&select=id,title,publication_year,doi,primary_location,authorships,cited_by_count,open_access${mailto}`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (!worksRes.ok) return [];

  const worksData: any = await worksRes.json();
  const rawWorks: any[] = Array.isArray(worksData?.results) ? worksData.results : [];

  const seenTitles = new Set<string>();
  return rawWorks
    .map((work): AutoPublication | null => {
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
      const url = doi || work?.primary_location?.landing_page_url || work?.id || 'https://openalex.org/';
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
        authorRole: isFirst ? 'first' : 'coauthor',
        citedByCount: typeof work.cited_by_count === 'number' ? work.cited_by_count : 0,
        badges: extractBadges(work)
      };
    })
    .filter((pub): pub is AutoPublication => {
      if (!pub) return false;
      const key = normalizeText(pub.title);
      if (!key || seenTitles.has(key)) return false;
      seenTitles.add(key);
      return true;
    })
    .slice(0, 20);
}

export async function fetchAutoPublicationsForDosen(
  slug: string,
  shortName: string
): Promise<AutoPublication[]> {
  const cacheKey = `${CACHE_PREFIX}${slug}`;

  // 1. Cek cache browser (berlaku 6 jam) agar perpindahan halaman instan
  if (typeof window !== 'undefined') {
    try {
      const cachedRaw = sessionStorage.getItem(cacheKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && Date.now() - cached.savedAt < CACHE_TTL_MS && Array.isArray(cached.data)) {
          return cached.data;
        }
      }
    } catch {
      // Abaikan error cache
    }
  }

  let results: AutoPublication[] = [];

  // 2. Prioritas 1: Serverless proxy /api/publications (Vercel)
  try {
    const res = await fetch(`/api/publications?name=${encodeURIComponent(shortName)}`, {
      signal: AbortSignal.timeout(9000)
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const payload = await res.json();
      if (Array.isArray(payload?.data)) {
        results = payload.data;
      }
    } else {
      // Fallback langsung ke OpenAlex API (berguna saat preview statis lokal)
      results = await fetchDirectFromOpenAlex(shortName);
    }
  } catch {
    try {
      results = await fetchDirectFromOpenAlex(shortName);
    } catch {
      results = [];
    }
  }

  if (typeof window !== 'undefined') {
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), data: results }));
    } catch {
      // Abaikan quota error
    }
  }

  return results;
}
