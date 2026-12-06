import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv, Plugin } from 'vite';

const DEFAULT_IG_BUSINESS_ID = '17841448402251396';
const MEDIA_FIELDS =
  'id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,like_count,comments_count,username,children{id,media_type,media_url,thumbnail_url}';

function instagramDevProxyPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'instagram-dev-api-proxy',
    configureServer(server) {
      server.middlewares.use('/api/instagram', async (req, res, next) => {
        if (req.method !== 'GET') return next();

        const token = (env.INSTAGRAM_ACCESS_TOKEN || process.env.INSTAGRAM_ACCESS_TOKEN || '').trim();
        const businessAccountId =
          (env.INSTAGRAM_BUSINESS_ACCOUNT_ID || process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID || DEFAULT_IG_BUSINESS_ID).trim();

        res.setHeader('Content-Type', 'application/json; charset=utf-8');

        if (!token) {
          res.statusCode = 503;
          res.end(JSON.stringify({ error: 'INSTAGRAM_ACCESS_TOKEN belum dikonfigurasi di .env' }));
          return;
        }

        const isInstagramLoginToken = token.startsWith('IG');
        const upstreamUrl = isInstagramLoginToken
          ? `https://graph.instagram.com/me/media?fields=${encodeURIComponent(MEDIA_FIELDS)}&limit=50&access_token=${encodeURIComponent(token)}`
          : `https://graph.facebook.com/v21.0/${encodeURIComponent(businessAccountId)}/media?fields=${encodeURIComponent(MEDIA_FIELDS)}&limit=50&access_token=${encodeURIComponent(token)}`;

        try {
          const upstream = await fetch(upstreamUrl, { signal: AbortSignal.timeout(10000) });
          const payload: any = await upstream.json();

          if (!upstream.ok || payload?.error) {
            res.statusCode = upstream.status >= 400 ? upstream.status : 502;
            res.end(
              JSON.stringify({
                error: payload?.error?.message || 'Gagal mengambil feed dari Meta Graph API.',
                code: payload?.error?.code
              })
            );
            return;
          }

          const items = Array.isArray(payload?.data) ? payload.data : [];
          res.statusCode = 200;
          res.end(JSON.stringify({ source: 'meta_graph_api', count: items.length, data: items }));
        } catch (err: any) {
          res.statusCode = 502;
          res.end(JSON.stringify({ error: err?.message || 'Koneksi ke Meta Graph API gagal.' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), instagramDevProxyPlugin(env)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
