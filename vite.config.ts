import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { pages } from './src/lib/pages.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const origin = env.VITE_SITE_URL || 'http://localhost:3000'
  const proxy = { '/api': { target: env.API_URL || 'http://127.0.0.1:4000', changeOrigin: true } }
  const routes = [
    '',
    ...Object.keys(pages).filter((k) => !k.startsWith('industries/')),
    'work',
    'calculator',
    'start',
  ]
  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    routes
      .map((path) => '<url><loc>' + new URL('/' + path, origin).href + '</loc></url>')
      .join('') +
    '</urlset>'
  const robots = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /portal',
    'Disallow: /proposal',
    'Disallow: /api/',
    'Sitemap: ' + new URL('/sitemap.xml', origin).href,
  ].join('\n')
  return {
    plugins: [
      react(),
      {
        name: 'oah-public-routes',
        configureServer(server) {
          server.middlewares.use('/sitemap.xml', (_req, res) => {
            res.setHeader('Content-Type', 'application/xml')
            res.end(sitemap)
          })
          server.middlewares.use('/robots.txt', (_req, res) => {
            res.setHeader('Content-Type', 'text/plain')
            res.end(robots)
          })
        },
        generateBundle() {
          this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
          this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
        },
      },
    ],
    server: { port: 3000, strictPort: true, proxy },
    preview: { port: 3000, strictPort: true, proxy },
  }
})
