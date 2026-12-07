// Erzeugt die PNG-Icons für iPhone-Homescreen und PWA aus public/icon.svg
import sharp from 'sharp'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const svg = await readFile(new URL('../public/icon.svg', import.meta.url))
// iOS rundet die Ecken selbst: Vollflächiger Hintergrund ohne eigene Rundung
const square = Buffer.from(svg.toString().replace('rx="112"', 'rx="0"'))
const out = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url))

await sharp(square).resize(180, 180).png().toFile(out('apple-touch-icon.png'))
await sharp(svg).resize(192, 192).png().toFile(out('icon-192.png'))
await sharp(svg).resize(512, 512).png().toFile(out('icon-512.png'))
// Maskable: Motiv mit Sicherheitsabstand auf vollflächigem Hintergrund
const inner = await sharp(square).resize(400, 400).png().toBuffer()
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#0b0b0d' } })
  .composite([{ input: inner, top: 56, left: 56 }]).png().toFile(out('icon-maskable-512.png'))
console.log('Icons erzeugt')
