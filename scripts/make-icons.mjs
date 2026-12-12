// Génère favicon.svg et les icônes PWA (PNG) à partir des tracés de 汉.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
// playwright n'est pas une dépendance du projet : lancer avec NODE_PATH=$(npm root -g)
const { chromium } = createRequire(import.meta.url)('playwright')

const data = JSON.parse(readFileSync('node_modules/hanzi-writer-data/汉.json', 'utf8'))
const glyph = (scale) =>
  `<g transform="translate(256 256) scale(${scale}) translate(-512 -512) translate(0 900) scale(1 -1)" fill="#fff">${data.strokes
    .map((d) => `<path d="${d}"/>`)
    .join('')}</g>`
const svg = (rx, scale) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${rx}" fill="#c2352b"/>${glyph(scale)}</svg>`

writeFileSync('public/favicon.svg', svg(112, 0.4))
const browser = await chromium.launch()
const page = await browser.newPage()
for (const [file, size, rx, scale] of [
  ['public/pwa-192.png', 192, 112, 0.4],
  ['public/pwa-512.png', 512, 112, 0.4],
  ['public/pwa-512-maskable.png', 512, 0, 0.3],
  ['public/apple-touch-icon.png', 180, 0, 0.36],
]) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>*{margin:0}svg{width:${size}px;height:${size}px;display:block}</style>${svg(rx, scale)}`)
  await page.screenshot({ path: file, omitBackground: true })
}
await browser.close()
console.log('icônes générées')
