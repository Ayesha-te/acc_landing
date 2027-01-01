import { defineConfig, loadEnv } from 'vite'

/**
 * Fills the %TOKENS% in index.html and writes robots.txt / sitemap.xml.
 * Canonical and social URLs need the real domain, so they are only emitted when it is known.
 */
function seo(env) {
  const host = env.VERCEL_PROJECT_PRODUCTION_URL
  const site = (env.SITE_URL || (host ? `https://${host}` : '')).replace(/\/+$/, '')
  const app = env.APP_URL || 'https://acc-frontend-omega.vercel.app'
  const contact = env.CONTACT_URL || ''

  return {
    name: 'seo',
    transformIndexHtml(html) {
      const urlTags = site
        ? `<link rel="canonical" href="${site}/" />
    <meta property="og:url" content="${site}/" />
    <meta property="og:image" content="${site}/og-image.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:image" content="${site}/og-image.png" />`
        : ''
      return html
        .replaceAll('<!--url-tags-->', urlTags)
        .replaceAll('%APP_URL%', app)
        .replaceAll('%CONTACT_URL%', contact || app)
        .replaceAll('%CONTACT_LABEL%', contact ? 'Contact sales' : 'Get started')
    },
    generateBundle() {
      const robots = `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
      if (!site) return
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>
</urlset>
`,
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [seo(loadEnv(mode, process.cwd(), ''))],
  // Same address as the Vercel rewrite in vercel.json, for local development.
  server: { proxy: { '/api/plans': { target: 'https://api-acc.stride-events.net', changeOrigin: true, rewrite: () => '/api/v1/public/plans/' } } },
}))
