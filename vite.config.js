import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import pwa from './vite-plugins/pwa.js'

export default defineConfig(async ({ command }) => {
  const plugins = [react(), tailwindcss(), pwa()]

  // The theme dashboard lives in /theme-dashboard, which is git-ignored.
  // It only exists on your machine and only runs with `npm run dev`.
  const dashboard = resolve('theme-dashboard/vite-plugin.js')
  if (command === 'serve' && existsSync(dashboard)) {
    plugins.push((await import(pathToFileURL(dashboard).href)).default())
  }

  return { plugins }
})
