import type { VercelRequest, VercelResponse } from '@vercel/node';

const DEFAULT_IG_BUSINESS_ID = '17841448402251396';
const GRAPH_API_VERSION = 'v21.0';
const MEDIA_FIELDS =
  'id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,like_count,comments_count,username,children{id,media_type,media_url,thumbnail_url}';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
  const businessAccountId =
    process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID?.trim() || DEFAULT_IG_BUSINESS_ID;

  if (!token) {
    return res.status(503).json({
      error: 'INSTAGRAM_ACCESS_TOKEN belum dikonfigurasi di environment server.'
    });
  }

  const limitParam = Number(req.query.limit);
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 100) : 50;

  // Token EAAP/EAA... (Facebook / Business System User) memakai graph.facebook.com/{ig-business-id}/media
  // Token IGAA... (Instagram Login User) memakai graph.instagram.com/me/media
  const isInstagramLoginToken = token.startsWith('IG');
  const upstreamUrl = isInstagramLoginToken
    ? `https://graph.instagram.com/me/media?fields=${encodeURIComponent(MEDIA_FIELDS)}&limit=${limit}&access_token=${encodeURIComponent(token)}`
    : `https://graph.facebook.com/${GRAPH_API_VERSION}/${encodeURIComponent(businessAccountId)}/media?fields=${encodeURIComponent(MEDIA_FIELDS)}&limit=${limit}&access_token=${encodeURIComponent(token)}`;

  try {
    const upstream = await fetch(upstreamUrl, {
      signal: AbortSignal.timeout(10000)
    });
    const payload = await upstream.json();

    if (!upstream.ok || payload?.error) {
      return res.status(upstream.status >= 400 ? upstream.status : 502).json({
        error: payload?.error?.message || 'Gagal mengambil feed dari Meta Graph API.',
        code: payload?.error?.code
      });
    }

    const items = Array.isArray(payload?.data) ? payload.data : [];

    // Edge cache 5 menit di Vercel CDN agar halaman cepat dan aman dari rate limit Meta
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({
      source: 'meta_graph_api',
      count: items.length,
      data: items
    });
  } catch (err: any) {
    return res.status(502).json({
      error: err?.message || 'Koneksi ke Meta Graph API gagal.'
    });
  }
}
