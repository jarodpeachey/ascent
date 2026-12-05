// Generates the web app manifest + status-bar color from theme.config.json.
import { readFileSync } from 'node:fs'

const readTheme = () => JSON.parse(readFileSync(new URL('../theme.config.json', import.meta.url), 'utf8'))

const manifest = (theme) =>
  JSON.stringify(
    {
      name: 'Ascent',
      short_name: 'Ascent',
      start_url: '/',
      display: 'standalone',
      background_color: theme.colors.background,
      theme_color: theme.colors.background,
      icons: [
        { src: '/icons/ascent-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/ascent-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    },
    null,
    2,
  )

export default function pwa() {
  return {
    name: 'ascent-pwa',
    configureServer(server) {
      server.middlewares.use('/manifest.webmanifest', (_req, res) => {
        res.setHeader('Content-Type', 'application/manifest+json')
        res.end(manifest(readTheme()))
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: manifest(readTheme()) })
    },
    transformIndexHtml: (html) => html.replaceAll('%BG%', readTheme().colors.background),
  }
}
