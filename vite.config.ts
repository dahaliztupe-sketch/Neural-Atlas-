import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { generateRobotsTxt, generateSitemapXml, normalizeSiteUrl } from './src/lib/seo.ts';

function neuralAtlasSeoPlugin(siteUrl: string): Plugin {
  const normalizedBase = normalizeSiteUrl(siteUrl);
  let outDir = 'dist';

  return {
    name: 'neural-atlas-seo-build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist';
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/sitemap.xml') {
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.end(generateSitemapXml(normalizedBase));
          return;
        }
        if (req.url === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end(generateRobotsTxt(normalizedBase));
          return;
        }
        next();
      });
    },
    transformIndexHtml(html) {
      if (!normalizedBase) return html;
      // Rewrite whatever URL the template carries, absolute or relative, so the
      // tags stay right when index.html's defaults change, and never add a second
      // canonical when the template already has one.
      const withUrls = html
        .replace(/(<meta property="og:url" content=")[^"]*(" \/>)/, `$1${normalizedBase}/$2`)
        .replace(/(<meta property="og:image" content=")[^"]*(" \/>)/, `$1${normalizedBase}/og-preview.png$2`)
        .replace(/(<meta property="og:image:secure_url" content=")[^"]*(" \/>)/, `$1${normalizedBase}/og-preview.png$2`)
        .replace(/(<meta name="twitter:image" content=")[^"]*(" \/>)/, `$1${normalizedBase}/og-preview.png$2`)
        .replace(/(<link rel="canonical" href=")[^"]*(" \/>)/, `$1${normalizedBase}/$2`);
      return withUrls.includes('rel="canonical"')
        ? withUrls
        : withUrls.replace('</head>', `  <link rel="canonical" href="${normalizedBase}/" />\n  </head>`);
    },
    closeBundle() {
      const resolvedOut = path.resolve(process.cwd(), outDir);
      if (!fs.existsSync(resolvedOut)) return;
      fs.writeFileSync(path.join(resolvedOut, 'sitemap.xml'), generateSitemapXml(normalizedBase), 'utf8');
      fs.writeFileSync(path.join(resolvedOut, 'robots.txt'), generateRobotsTxt(normalizedBase), 'utf8');
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const vercelEnv = env.VERCEL_ENV || process.env.VERCEL_ENV || '';
  const vercelHost =
    vercelEnv === 'production'
      ? env.VERCEL_PROJECT_PRODUCTION_URL ||
        process.env.VERCEL_PROJECT_PRODUCTION_URL ||
        env.VERCEL_URL ||
        process.env.VERCEL_URL ||
        ''
      : env.VERCEL_URL ||
        process.env.VERCEL_URL ||
        env.VERCEL_PROJECT_PRODUCTION_URL ||
        process.env.VERCEL_PROJECT_PRODUCTION_URL ||
        '';
  const normalizedVercelUrl = vercelHost
    ? /^https?:\/\//i.test(vercelHost)
      ? vercelHost
      : `https://${vercelHost}`
    : '';
  // Netlify sets URL and DEPLOY_PRIME_URL on every build. Reading them keeps the
  // sitemap and robots absolute even when VITE_SITE_URL is not configured, which
  // is the difference between a valid sitemap and one full of relative <loc>s.
  const netlifyUrl =
    process.env.URL || process.env.DEPLOY_PRIME_URL || env.URL || env.DEPLOY_PRIME_URL || '';
  const normalizedNetlifyUrl = netlifyUrl
    ? /^https?:\/\//i.test(netlifyUrl)
      ? netlifyUrl
      : `https://${netlifyUrl}`
    : '';
  const DEFAULT_PRODUCTION_SITE_URL = 'https://neural-atlas-abdalrahman.netlify.app';
  const configuredSiteUrl =
    env.VITE_SITE_URL ||
    process.env.VITE_SITE_URL ||
    normalizedNetlifyUrl ||
    normalizedVercelUrl ||
    DEFAULT_PRODUCTION_SITE_URL;

  return {
    plugins: [
      react(),
      tailwindcss(),
      neuralAtlasSeoPlugin(configuredSiteUrl),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'script-defer',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'og-preview.png', 'robots.txt', 'sitemap.xml'],
        devOptions: {
          enabled: true,
        },
        manifest: {
          id: '/',
          name: 'Neural Atlas — Abdalrahman Mostafa',
          short_name: 'Neural Atlas',
          description:
            'Bilingual personal learning portfolio of Abdalrahman Mostafa, Intelligent Computing student at Al-Azhar University.',
          theme_color: '#050811',
          background_color: '#050811',
          display: 'standalone',
          orientation: 'any',
          scope: '/',
          start_url: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
          globPatterns: ['**/*.{html,ico,svg,json,css,js}'],
          globIgnores: [
            '**/404.html',
            '**/KaTeX_*',
            '**/Admin*',
            '**/vendor-katex*',
            '**/vendor-markdown*',
            '**/vendor-three*',
            '**/HeroCanvasScene*',
          ],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//],
          runtimeCaching: [
            {
              urlPattern: /\/assets\/.*\.(?:js|css|woff2|ttf|woff)$/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'app-lazy-assets-cache',
                expiration: {
                  maxEntries: 80,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vendor-react',
                test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 30,
              },
              {
                name: 'vendor-katex',
                test: /[\\/]node_modules[\\/]katex[\\/]/,
                priority: 25,
              },
              {
                name: 'vendor-markdown',
                test: /[\\/]node_modules[\\/](marked|highlight\.js)[\\/]/,
                priority: 24,
              },
              {
                name: 'vendor-three',
                test: /[\\/]node_modules[\\/](three|@react-three)[\\/]/,
                priority: 20,
              },
            ],
          },
        },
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
