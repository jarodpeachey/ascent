// Exports every logo in src/logos/logos.js to PNG (iOS needs PNG touch icons).
// Run: npm run icons
import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { LOGOS } from '../src/logos/logos.js'

const out = new URL('../public/icons/', import.meta.url)
await mkdir(out, { recursive: true })

for (const logo of LOGOS) {
  await writeFile(new URL(`${logo.id}.svg`, out), logo.svg.trim())
  for (const size of [180, 192, 512]) {
    await sharp(Buffer.from(logo.svg)).resize(size, size).png().toFile(fileURLToPath(new URL(`${logo.id}-${size}.png`, out)))
  }
  console.log('✓', logo.id)
}
