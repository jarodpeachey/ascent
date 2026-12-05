// Exports the app icon to PNG (iOS needs PNG touch icons). Run: npm run icons
import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { ASCENT_ICON } from '../src/logos/logos.js'

const out = new URL('../public/icons/', import.meta.url)
await mkdir(out, { recursive: true })
await writeFile(new URL('ascent.svg', out), ASCENT_ICON)
for (const size of [180, 192, 512]) {
  await sharp(Buffer.from(ASCENT_ICON)).resize(size, size).png().toFile(fileURLToPath(new URL(`ascent-${size}.png`, out)))
}
console.log('✓ icons written to public/icons')
