// Generates the web app manifest + iOS home-screen tags from theme.config.json,
// so the default icon and status-bar colors always match the theme.
import { readFileSync } from 'node:fs'

const readTheme = () => JSON.parse(readFileSync(new URL('../theme.config.json', import.meta.url), 'utf8'))

function manifest(theme) {
  const icon = theme.appIcon
  return JSON.stringify(
    {
      name: 'The Strength Edit',
      short_name: 'Strength Edit',
      start_url: '/',
      display: 'standalone',
      background_color: theme.colors.light.background,
      theme_color: theme.colors.light.background,
      icons: [
        { src: `/icons/${icon}-192.png`, sizes: '192x192', type: 'image/png' },
        { src: `/icons/${icon}-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    },
    null,
    2,
  )
}

export default function pwa() {
  return {
    name: 'strength-edit-pwa',
    configureServer(server) {
      server.middlewares.use('/manifest.webmanifest', (_req, res) => {
        res.setHeader('Content-Type', 'application/manifest+json')
        res.end(manifest(readTheme()))
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: manifest(readTheme()) })
    },
    transformIndexHtml(html) {
      const t = readTheme()
      return html
        .replaceAll('%APP_ICON%', t.appIcon)
        .replaceAll('%BG_LIGHT%', t.colors.light.background)
        .replaceAll('%BG_DARK%', t.colors.dark.background)
    },
  }
}
