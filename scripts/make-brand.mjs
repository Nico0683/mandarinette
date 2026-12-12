// Identité Lampion : génère les logos SVG (docs/brand/) et les icônes PWA (public/).
// Lancer avec : NODE_PATH=$(npm root -g) node scripts/make-brand.mjs   (Playwright requis pour les PNG)
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import opentype from 'opentype.js'

export const C = {
  laque: '#D9382C', // rouge lanterne : mascotte, aplats
  laqueClair: '#EF6B4E',
  laqueOmbre: '#A9261C',
  rouge: '#B02A1F', // rouge profond : textes et boutons
  or: '#F4B52F',
  orOmbre: '#C98A12',
  nuit: '#24233F',
  encre: '#23201C',
  papier: '#FBF5EC',
  lueur: '#FFE9B8',
  jade: '#2E7D5B',
  joue: '#FFB3A3',
  muted: '#7A6E62',
}

const strokes = (c) => JSON.parse(readFileSync(`node_modules/hanzi-writer-data/${c}.json`, 'utf8')).strokes
/** Caractère dessiné avec les tracés calligraphiques (boîte de 1024 → size px) */
function glyph(c, x, y, size, fill) {
  const s = size / 1024
  return `<g transform="translate(${x} ${y}) scale(${s}) translate(0 900) scale(1 -1)" fill="${fill}">${strokes(c)
    .map((d) => `<path d="${d}"/>`)
    .join('')}</g>`
}

/** Losange doré 福 (« bonheur »), comme les 斗方 collés aux portes au Nouvel An */
function fu(cx, cy, size) {
  const h = size / 2
  return `<g>
  <rect x="${cx - h}" y="${cy - h}" width="${size}" height="${size}" rx="${size * 0.12}" transform="rotate(45 ${cx} ${cy})" fill="${C.or}" stroke="${C.papier}" stroke-width="${size * 0.06}"/>
  ${glyph('福', cx - size * 0.36, cy - size * 0.36, size * 0.72, C.rouge)}
</g>`
}

/** La mascotte : un lampion rouge souriant, pompon doré (repère 512×512) */
export function mascot({ withSeal = true, mono = null } = {}) {
  const f = (c) => mono ?? c
  const face = mono ? C.papier : C.encre
  return `
  <path d="M256 14 V76" stroke="${f(C.orOmbre)}" stroke-width="8" stroke-linecap="round"/>
  <circle cx="256" cy="22" r="13" fill="none" stroke="${f(C.orOmbre)}" stroke-width="7"/>
  <rect x="180" y="66" width="152" height="42" rx="14" fill="${f(C.or)}"/>
  ${mono ? '' : `<rect x="180" y="92" width="152" height="12" fill="${C.orOmbre}" opacity=".55"/>`}
  <path d="M256 102 C 380 100, 456 170, 456 262 C 456 354, 380 424, 256 424 C 132 424, 56 354, 56 262 C 56 170, 132 104, 256 102 Z" fill="${f(C.laque)}"/>
  ${mono ? '' : `<g fill="none" stroke="${C.laqueOmbre}" stroke-width="7" opacity=".35">
    <path d="M256 104 C 160 140, 140 380, 256 422"/><path d="M256 104 C 352 140, 372 380, 256 422"/>
    <path d="M256 104 C 76 130, 76 396, 256 422"/><path d="M256 104 C 436 130, 436 396, 256 422"/></g>
  <ellipse cx="150" cy="176" rx="44" ry="22" transform="rotate(-32 150 176)" fill="${C.laqueClair}" opacity=".9"/>
  <ellipse cx="120" cy="226" rx="10" ry="8" fill="${C.laqueClair}" opacity=".8"/>`}
  <rect x="190" y="410" width="132" height="34" rx="12" fill="${f(C.or)}"/>
  <circle cx="256" cy="458" r="13" fill="${f(C.orOmbre)}"/>
  <path d="M242 466 H270 L286 508 Q256 514 226 508 Z" fill="${f(C.or)}"/>
  ${mono ? '' : `<path d="M248 472 L242 506 M256 472 V509 M264 472 L270 506" stroke="${C.orOmbre}" stroke-width="4" stroke-linecap="round"/>`}
  <ellipse cx="200" cy="270" rx="16" ry="21" fill="${face}"/>
  <ellipse cx="312" cy="270" rx="16" ry="21" fill="${face}"/>
  ${mono ? '' : `<circle cx="206" cy="262" r="5.5" fill="#fff"/><circle cx="318" cy="262" r="5.5" fill="#fff"/>
  <ellipse cx="158" cy="318" rx="28" ry="15" fill="${C.joue}" opacity=".75"/>
  <ellipse cx="354" cy="318" rx="28" ry="15" fill="${C.joue}" opacity=".75"/>`}
  <path d="M232 312 Q256 338 280 312" fill="none" stroke="${face}" stroke-width="10" stroke-linecap="round"/>
  ${withSeal && !mono ? fu(410, 392, 92) : ''}`
}

const font = opentype.parse(readFileSync('node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff').buffer)
/** Texte converti en tracés (le SVG ne dépend d'aucune police installée) */
function text(str, x, y, size, fill) {
  return `<path d="${font.getPath(str, x, y, size).toPathData(2)}" fill="${fill}"/>`
}
const textWidth = (str, size) => font.getAdvanceWidth(str, size)
const NAME = 'Lampion'
const SLOGAN = 'le chinois, une lanterne à la fois'
const hanName = (x, y, size, fill) => ['小', '灯', '笼'].map((c, i) => glyph(c, x + i * size * 1.04, y, size, fill)).join('')

const svg = (w, h, body, bg = null) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}${body}</svg>\n`

const files = {}
files['docs/brand/mascotte.svg'] = svg(512, 520, mascot())
files['docs/brand/mascotte-sans-sceau.svg'] = svg(512, 520, mascot({ withSeal: false }))
files['docs/brand/mascotte-mono.svg'] = svg(512, 520, mascot({ mono: C.encre }))
{
  // Logo horizontal : mascotte + Lampion + 小灯笼
  const size = 132
  const tw = textWidth(NAME, size)
  const w = Math.max(290 + tw, 290 + textWidth(SLOGAN, 26)) + 40
  const body = (ink, han, sub) =>
    `<g transform="translate(14 18) scale(0.52)">${mascot()}</g>` +
    text(NAME, 290, 160, size, ink) +
    hanName(296, 190, 62, han) +
    (sub ? text(SLOGAN, 296, 290, 26, sub) : '')
  files['docs/brand/logo-horizontal.svg'] = svg(w, 310, body(C.encre, C.rouge, C.muted))
  files['docs/brand/logo-horizontal-blanc.svg'] = svg(w, 310, body(C.papier, C.or, null))
}
{
  // Logo vertical
  const size = 110
  const tw = textWidth(NAME, size)
  const w = Math.max(520, tw + 80)
  files['docs/brand/logo-vertical.svg'] = svg(
    w,
    660,
    `<g transform="translate(${(w - 400) / 2} 6) scale(${400 / 512})">${mascot()}</g>` +
      text(NAME, (w - tw) / 2, 530, size, C.encre) +
      hanName(w / 2 - 96, 556, 62, C.rouge),
  )
}
// Icône d'application : lampion sur fond nuit (lumière dans le noir)
const icon = (pad) =>
  svg(
    512,
    512,
    `<defs><radialGradient id="g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${C.or}" stop-opacity=".45"/><stop offset="1" stop-color="${C.or}" stop-opacity="0"/></radialGradient></defs>` +
      `<circle cx="256" cy="268" r="${250 - pad / 2}" fill="url(#g)"/>` +
      `<g transform="translate(${pad + 4} ${pad}) scale(${(512 - 2 * pad) / 512})">${mascot({ withSeal: false })}</g>`,
    C.nuit,
  )
files['docs/brand/icone-app.svg'] = icon(52)
files['public/favicon.svg'] = svg(512, 520, mascot({ withSeal: false }))
files['public/logo.svg'] = svg(512, 520, mascot())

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
await png(icon(52), 'public/pwa-192.png', 192)
await png(icon(52), 'public/pwa-512.png', 512)
await png(icon(96), 'public/pwa-512-maskable.png', 512)
await png(icon(52), 'public/apple-touch-icon.png', 180)
await png(icon(52), 'docs/brand/icone-app-1024.png', 1024)
await browser.close()
console.log('PNG générés')
