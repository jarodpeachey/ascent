import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import netlify from '@netlify/vite-plugin'
import { existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import pwa from './vite-plugins/pwa.js'

export default defineConfig(async ({ command }) => {
  // netlify(): runs the /api functions + a local database during `npm run dev`
  const plugins = [react(), tailwindcss(), pwa(), netlify({ edgeFunctions: { enabled: false } })]

  // The theme dashboard lives in /theme-dashboard, which is git-ignored.
  // It only exists on your machine and only runs with `npm run dev`.
  const dashboard = resolve('theme-dashboard/vite-plugin.js')
  if (command === 'serve' && existsSync(dashboard)) {
    plugins.push((await import(pathToFileURL(dashboard).href)).default())
  }

  return { plugins }
})
