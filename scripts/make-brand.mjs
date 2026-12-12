// Identité Mandarinette : génère les logos SVG (docs/brand/) et les icônes PWA (public/).
// Lancer avec : NODE_PATH=$(npm root -g) node scripts/make-brand.mjs   (Playwright requis pour les PNG)
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import opentype from 'opentype.js'

export const C = {
  mandarine: '#F28B24',
  zeste: '#FFB463',
  orange: '#B9520B',
  vermillon: '#C0392B',
  jade: '#2E7D5B',
  jadeClair: '#3F9A72',
  encre: '#23201C',
  papier: '#FBF5EC',
  lune: '#FFE3B3',
  joue: '#F7A58C',
}

const strokes = (c) => JSON.parse(readFileSync(`node_modules/hanzi-writer-data/${c}.json`, 'utf8')).strokes
/** Caractère dessiné avec les tracés calligraphiques (boîte de 1024 → size px) */
function glyph(c, x, y, size, fill) {
  const s = size / 1024
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(0 900) scale(1 -1)" fill="${fill}">${strokes(c)
    .map((d) => `<path d="${d}"/>`)
    .join('')}</g>`
}

/** Sceau rouge 吉 (« chance ») */
function seal(x, y, size, rotate = -8) {
  return `<g transform="rotate(${rotate} ${x + size / 2} ${y + size / 2})">
  <rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.16}" fill="${C.vermillon}"/>
  <rect x="${x + size * 0.07}" y="${y + size * 0.07}" width="${size * 0.86}" height="${size * 0.86}" rx="${size * 0.1}" fill="none" stroke="${C.papier}" stroke-width="${size * 0.035}" opacity=".9"/>
  ${glyph('吉', x + size * 0.14, y + size * 0.12, size * 0.72, C.papier)}
</g>`
}

/** La mascotte : une mandarine souriante, feuilles en coup de pinceau (repère 512×512) */
export function mascot({ withSeal = true, mono = null } = {}) {
  const f = (c) => mono ?? c
  const face = mono ? C.papier : C.encre
  return `
  <path d="M258 132 C 296 62, 384 56, 424 88 C 384 138, 312 158, 258 132 Z" fill="${f(C.jade)}"/>
  <path d="M252 130 C 222 88, 168 80, 138 98 C 168 134, 220 144, 252 130 Z" fill="${f(C.jadeClair)}"/>
  <rect x="246" y="108" width="18" height="34" rx="8" fill="${f('#6B4A2B')}"/>
  <ellipse cx="256" cy="302" rx="182" ry="168" fill="${f(C.mandarine)}"/>
  ${mono ? '' : `<ellipse cx="178" cy="214" rx="46" ry="24" transform="rotate(-28 178 214)" fill="${C.zeste}" opacity=".9"/>
  <g fill="#E07610" opacity=".45"><circle cx="330" cy="200" r="5"/><circle cx="360" cy="236" r="4"/><circle cx="150" cy="380" r="5"/><circle cx="120" cy="300" r="4"/><circle cx="380" cy="300" r="4"/></g>`}
  <ellipse cx="200" cy="300" rx="15" ry="20" fill="${face}"/>
  <ellipse cx="312" cy="300" rx="15" ry="20" fill="${face}"/>
  ${mono ? '' : `<circle cx="205" cy="292" r="5" fill="#fff"/><circle cx="317" cy="292" r="5" fill="#fff"/>
  <ellipse cx="158" cy="346" rx="28" ry="15" fill="${C.joue}" opacity=".85"/>
  <ellipse cx="354" cy="346" rx="28" ry="15" fill="${C.joue}" opacity=".85"/>`}
  <path d="M234 340 Q256 364 278 340" fill="none" stroke="${face}" stroke-width="10" stroke-linecap="round"/>
  ${withSeal && !mono ? seal(352, 368, 112) : ''}`
}

const font = opentype.parse(readFileSync('node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff').buffer)
/** Texte converti en tracés (le SVG ne dépend d'aucune police installée) */
function text(str, x, y, size, fill) {
  return `<path d="${font.getPath(str, x, y, size).toPathData(2)}" fill="${fill}"/>`
}
const textWidth = (str, size) => font.getAdvanceWidth(str, size)

function wordmark(x, y, size, mono = null) {
  const w1 = textWidth('Mandarin', size)
  return text('Mandarin', x, y, size, mono ?? C.encre) + text('ette', x + w1, y, size, mono ?? C.orange)
}

const svg = (w, h, body, bg = null) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}${body}</svg>\n`

const files = {}
files['docs/brand/mascotte.svg'] = svg(512, 512, mascot())
files['docs/brand/mascotte-sans-sceau.svg'] = svg(512, 512, mascot({ withSeal: false }))
files['docs/brand/mascotte-mono.svg'] = svg(512, 512, mascot({ mono: C.encre }))
{
  // Logo horizontal : mascotte + Mandarinette + 小桔
  const size = 120
  const w = 300 + textWidth('Mandarinette', size) + 40
  files['docs/brand/logo-horizontal.svg'] = svg(
    w,
    300,
    `<g transform="translate(10 22) scale(0.5)">${mascot()}</g>` +
      wordmark(290, 160, size) +
      glyph('小', 296, 192, 70, C.vermillon) +
      glyph('桔', 370, 192, 70, C.vermillon) +
      text('le chinois, un quartier à la fois', 460, 240, 26, '#7A6E62'),
  )
  files['docs/brand/logo-horizontal-blanc.svg'] = svg(
    w,
    300,
    `<g transform="translate(10 22) scale(0.5)">${mascot()}</g>` +
      wordmark(290, 160, size, C.papier) +
      glyph('小', 296, 192, 70, C.lune) +
      glyph('桔', 370, 192, 70, C.lune),
  )
}
{
  // Logo vertical
  const size = 96
  const tw = textWidth('Mandarinette', size)
  const w = Math.max(560, tw + 80)
  files['docs/brand/logo-vertical.svg'] = svg(
    w,
    640,
    `<g transform="translate(${(w - 400) / 2} 10) scale(${400 / 512})">${mascot()}</g>` +
      wordmark((w - tw) / 2, 500, size) +
      glyph('小', w / 2 - 66, 530, 62, C.vermillon) +
      glyph('桔', w / 2 + 4, 530, 62, C.vermillon),
  )
}
// Icône d'application (fond papier, coins gérés par le système)
const icon = (pad) => svg(512, 512, `<g transform="translate(${pad} ${pad + 8}) scale(${(512 - 2 * pad) / 512})">${mascot()}</g>`, C.papier)
files['docs/brand/icone-app.svg'] = icon(40)
files['public/favicon.svg'] = svg(512, 512, mascot({ withSeal: false }))
files['public/logo.svg'] = svg(512, 512, mascot())
{
  // Nom seul (écran d'ouverture de l'application)
  const size = 120
  const tw = textWidth('Mandarinette', size)
  const w = Math.ceil(tw + 20)
  files['public/wordmark.svg'] = svg(w, 210, wordmark(10, 120, size) + glyph('小', w / 2 - 68, 138, 64, C.vermillon) + glyph('桔', w / 2 + 4, 138, 64, C.vermillon))
}

for (const [f, content] of Object.entries(files)) writeFileSync(f, content)
console.log('SVG :', Object.keys(files).join(', '))

// PNG (icônes PWA + aperçus de la charte)
const { chromium } = createRequire(import.meta.url)('playwright')
const browser = await chromium.launch()
const page = await browser.newPage()
async function png(content, file, w, h = w) {
  await page.setViewportSize({ width: w, height: h })
  await page.setContent(`<style>*{margin:0}svg{width:${w}px;height:${h}px;display:block}</style>${content}`)
  await page.screenshot({ path: file, omitBackground: true })
}
await png(icon(40), 'public/pwa-192.png', 192)
await png(icon(40), 'public/pwa-512.png', 512)
await png(icon(76), 'public/pwa-512-maskable.png', 512)
await png(icon(40), 'public/apple-touch-icon.png', 180)
await png(icon(40), 'docs/brand/icone-app-1024.png', 1024)
await browser.close()
console.log('PNG générés')
