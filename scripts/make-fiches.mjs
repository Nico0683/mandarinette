// Fiches PDF à télécharger : vocabulaire HSK par niveau, grammaire, voyage, thèmes, culture, classificateurs.
// Mise en page HTML imprimée en PDF par Chromium (Playwright).
//   node scripts/make-fiches.mjs            → toutes les fiches dans public/fiches/
//   node scripts/make-fiches.mjs hsk3-1     → seulement celles dont l'identifiant commence ainsi
// Polices (Noto Sans SC, Inter, Fredoka) : téléchargées une fois dans scripts/sources/fonts/ (npm pack).
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { annotate } from './pinyin-lib.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const only = process.argv[2]
const OUT = 'public/fiches'
const FONTS = 'scripts/sources/fonts'
const json = (f) => JSON.parse(readFileSync(`public/data/${f}.json`, 'utf8'))

// --- Polices --------------------------------------------------------------
for (const p of ['noto-sans-sc', 'inter', 'fredoka']) {
  if (existsSync(`${FONTS}/${p}/400.css`)) continue
  mkdirSync(`${FONTS}/${p}`, { recursive: true })
  const tgz = execSync(`npm pack @fontsource/${p} --silent`, { cwd: FONTS }).toString().trim().split('\n').pop()
  execSync(`tar xzf ${tgz} -C ${p} --strip-components=1 && rm ${tgz}`, { cwd: FONTS })
}
const fontCss = ['noto-sans-sc/400.css', 'noto-sans-sc/700.css', 'inter/400.css', 'inter/600.css', 'fredoka/600.css']
  .map((f) => `<link rel="stylesheet" href="${pathToFileURL(resolve(FONTS, f)).href}">`)
  .join('')
const logo = pathToFileURL(resolve('public/logo.svg')).href

// --- Données --------------------------------------------------------------
const hsk = json('hsk')
const byHanzi = new Map(hsk.map((w) => [w.h, w]))

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** Texte rédigé : chaque mot chinois suivi de son pinyin, comme dans l'appli */
const rich = (text) =>
  esc(annotate(text)).replace(/\{([^|}]+)\|([^}]+)\}/g, (_, zh, py) => `<span class="han">${zh}</span> <span class="rp">(${py})</span>`)

/** Clé de tri du pinyin : lettres sans accents, puis tons (comme un dictionnaire) */
const TONE = { '̄': 1, '́': 2, '̌': 3, '̀': 4 }
function pyKey(p) {
  let letters = ''
  let tones = ''
  for (const ch of p.toLowerCase().normalize('NFD')) {
    if (TONE[ch]) tones += TONE[ch]
    else if (ch === '̈') letters += 'v'
    else if (/[a-z]/.test(ch)) letters += ch
  }
  return [letters, tones]
}
const byPinyin = (a, b) => {
  const [la, ta] = pyKey(a.p)
  const [lb, tb] = pyKey(b.p)
  return la.localeCompare(lb) || ta.localeCompare(tb) || a.h.localeCompare(b.h, 'zh')
}
const meaning = (f) => {
  let s = f.slice(0, 3).join(' ; ')
  if (s.length > 110) s = `${s.slice(0, 107).replace(/\s+\S*$/, '')}…`
  return s
}

function vocabTable(words, { check = true } = {}) {
  const rows = words
    .map((w, i) => {
      const trad = w.t && w.t !== w.h ? `<small>${esc(w.t)}</small>` : ''
      return `<tr><td class="n">${i + 1}</td>${check ? '<td class="box"><span></span></td>' : ''}<td class="han zh">${esc(w.h)}${trad}</td><td class="py">${esc(w.p)}</td><td class="fr">${esc(meaning(w.f))}</td></tr>`
    })
    .join('')
  return `<table class="voc"><thead><tr><th class="n">N°</th>${check ? '<th class="box"></th>' : ''}<th>Caractères</th><th>Pinyin</th><th>Français</th></tr></thead><tbody>${rows}</tbody></table>`
}

// --- Gabarit --------------------------------------------------------------
const CSS = `
@page { size: A4; margin: 14mm 13mm 16mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 10pt/1.4 'Inter', 'Noto Sans SC', sans-serif; color: #23201c; }
.han, .zh { font-family: 'Noto Sans SC', sans-serif; }
.rp { color: #b9520b; }
header.cover { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 14px; background: #fdebd8; margin-bottom: 10px; }
header.cover img { width: 54px; height: 54px; }
header.cover h1 { font: 600 21pt/1.1 'Fredoka', sans-serif; margin: 0; }
header.cover h1 .han { font-weight: 400; color: #b9520b; font-size: 17pt; margin-left: 6px; }
header.cover p { margin: 2px 0 0; color: #5b5047; }
.intro { color: #5b5047; margin: 0 0 10px; font-size: 9pt; }
h2 { font: 600 14pt/1.2 'Fredoka', sans-serif; margin: 16px 0 6px; padding-bottom: 3px; border-bottom: 2px solid #f28b24; break-after: avoid; }
h2 .han { font: 400 12pt 'Noto Sans SC'; color: #b9520b; margin-left: 6px; }
h3 { font: 600 11.5pt 'Fredoka', sans-serif; margin: 12px 0 4px; break-after: avoid; }
h3 .han { font: 400 10.5pt 'Noto Sans SC'; color: #b9520b; margin-left: 5px; }
table { width: 100%; border-collapse: collapse; }
thead { display: table-header-group; }
th { text-align: left; font-size: 8pt; text-transform: uppercase; letter-spacing: .04em; color: #7a6e62; padding: 3px 6px; border-bottom: 1px solid #e3d6c3; }
td { padding: 3.2px 6px; vertical-align: top; border-bottom: 1px solid #f1e8da; }
tr { break-inside: avoid; }
tbody tr:nth-child(even) td { background: #fcf8f2; }
.voc .zh { font-size: 13pt; line-height: 1.25; white-space: nowrap; width: 1%; }
.voc .zh small { font-size: 9pt; color: #9a8d7f; margin-left: 5px; }
.voc .py { color: #b9520b; font-weight: 600; white-space: nowrap; width: 1%; padding-right: 12px; }
.voc .fr { color: #3a332c; }
.n { width: 1%; white-space: nowrap; text-align: right; color: #9a8d7f; font-size: 8.5pt; padding-right: 4px; font-variant-numeric: tabular-nums; padding-top: 6px; }
th.n { text-transform: none; }
.box { width: 18px; padding-right: 0; }
.box span { display: inline-block; width: 10px; height: 10px; border: 1.2px solid #c9b9a3; border-radius: 2px; margin-top: 4px; }
.point { break-inside: avoid; border: 1px solid #ede3d3; border-radius: 12px; padding: 10px 14px; margin: 10px 0; }
.point h3 { margin-top: 0; }
.point .num { display: inline-block; min-width: 20px; height: 20px; border-radius: 10px; background: #f28b24; color: #23201c; font: 600 9pt/20px 'Inter'; text-align: center; margin-right: 6px; }
.pattern { display: inline-block; font-family: 'Noto Sans SC', 'Inter'; font-weight: 700; background: #fdebd8; border-radius: 8px; padding: 3px 10px; margin: 2px 0 6px; }
.tip { background: #fbeeec; border-left: 3px solid #c0392b; padding: 5px 9px; border-radius: 0 8px 8px 0; margin: 6px 0; font-size: 9.3pt; }
.tip b { color: #c0392b; }
.ex { margin: 5px 0 0; padding-left: 10px; border-left: 2px solid #f3dcc4; break-inside: avoid; }
.ex .zh { font-size: 12.5pt; }
.ex .py { color: #b9520b; font-size: 9pt; }
.ex .fr { color: #5b5047; font-size: 9.3pt; }
.ph .zh { font-size: 12.5pt; white-space: nowrap; }
.ph .py { color: #b9520b; }
.ph .note { display: block; color: #7a6e62; font-style: italic; font-size: 8.6pt; }
.cols { columns: 2; column-gap: 18px; }
.cols > * { break-inside: avoid; }
.mw td.zh { font-size: 15pt; width: 1%; white-space: nowrap; }
.mw td.py { color: #b9520b; font-weight: 600; width: 1%; white-space: nowrap; }
.credits { margin-top: 22px; padding-top: 8px; border-top: 1px solid #e3d6c3; font-size: 7.5pt; line-height: 1.45; color: #7a6e62; break-inside: avoid; }
.mw .nouns { font-family: 'Noto Sans SC'; color: #5b5047; font-size: 9.5pt; }
`

// Sources et licence imprimées à la fin de chaque fiche
const HSK_NOTE = '« HSK » désigne le test officiel de Chinese Testing International (CTI) ; Mandarinette est indépendante, ni affiliée à CTI ni approuvée par elle.'
const FONTS_NOTE = 'Polices : Noto Sans SC, Inter et Fredoka (SIL Open Font License 1.1).'
const CREDITS = {
  vocab: `Listes HSK : complete-hsk-vocabulary, drkameleon (MIT). Traductions : CFDICT © Chine Informations (CC BY-SA 3.0, chine.in) et CxDICT, licryle (CC BY-SA 4.0). <b>Cette fiche est diffusée sous licence CC BY-SA 4.0</b> (creativecommons.org/licenses/by-sa/4.0/deed.fr) : vous pouvez la copier, la modifier et la partager, en citant ces sources et sous la même licence. ${HSK_NOTE} ${FONTS_NOTE}`,
  original: `Contenu original créé pour Mandarinette, avec l’aide d’outils d’intelligence artificielle ; pinyin vérifié avec pinyin-pro (MIT). ${HSK_NOTE} ${FONTS_NOTE}`,
  classifiers: `Classificateurs des noms : complete-hsk-vocabulary, drkameleon (MIT) ; explications originales créées pour Mandarinette. ${FONTS_NOTE}`,
}

function page({ title, zh, sub, intro, body, credits = 'original' }) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">${fontCss}<style>${CSS}</style></head><body>
<header class="cover"><img src="${logo}" alt=""><div><h1>${esc(title)}${zh ? `<span class="han">${zh}</span>` : ''}</h1><p>${sub}</p></div></header>
${intro ? `<p class="intro">${intro}</p>` : ''}
${body}
<footer class="credits"><b>Sources et licences.</b> ${CREDITS[credits]} Mandarinette : nico0683.github.io/mandarinette</footer></body></html>`
}

// --- Les fiches -----------------------------------------------------------
const fiches = []
const add = (f) => fiches.push(f)

const SYS = { hsk3: { key: 'n', label: 'HSK 3.0', levels: [1, 2, 3, 4, 5, 6, 7] }, hsk2: { key: 'o', label: 'HSK 2.0', levels: [1, 2, 3, 4, 5, 6] } }
for (const [sys, s] of Object.entries(SYS)) {
  for (const l of s.levels) {
    const lbl = sys === 'hsk3' && l === 7 ? '7–9' : String(l)
    const words = hsk.filter((w) => w[s.key] === l).sort(byPinyin)
    add({
      id: `${sys}-${l === 7 ? '7-9' : l}`,
      group: `Vocabulaire ${s.label}`,
      title: `HSK ${lbl}`,
      desc: `${words.length.toLocaleString('fr-FR')} mots`,
      download: `Mandarinette - Vocabulaire ${s.label} niveau ${lbl}`,
      html: page({
        title: `Vocabulaire HSK ${lbl}`,
        zh: '词汇表',
        sub: `${s.label} · ${words.length.toLocaleString('fr-FR')} mots · classés par ordre alphabétique du pinyin`,
        intro: 'Cochez la case des mots que vous connaissez : les numéros vous aident à compter vos mots appris. Les caractères traditionnels sont indiqués en gris quand ils diffèrent.',
        body: vocabTable(words),
        credits: 'vocab',
      }),
    })
  }
}

const grammar = json('grammar').points
for (const l of [1, 2, 3, 4]) {
  const pts = grammar.filter((p) => p.level === l)
  const body = pts
    .map((p, i) => {
      const ex = p.ex
        .map((e) => {
          const zh = e.tokens.map((t) => t[0]).join('')
          const py = e.tokens
            .map((t) => t[2] || t[0])
            .join(' ')
            .replace(/\s+([。，！？、；：,.!?…])/g, '$1')
            .replace(/[。]/g, '.')
            .replace(/[，]/g, ',')
            .replace(/[！]/g, '!')
            .replace(/[？]/g, '?')
          return `<div class="ex"><div class="zh">${esc(zh)}</div><div class="py">${esc(py)}</div><div class="fr">${esc(e.fr)}</div></div>`
        })
        .join('')
      return `<section class="point"><h3><span class="num">${i + 1}</span>${rich(p.title)}</h3>
<div class="pattern">${esc(p.pattern)}</div>
<div>${rich(p.text)}</div>
${p.tip ? `<div class="tip"><b>Attention :</b> ${rich(p.tip)}</div>` : ''}
${ex}</section>`
    })
    .join('')
  add({
    id: `grammaire-hsk${l}`,
    group: 'Grammaire',
    title: `Grammaire HSK ${l}`,
    desc: `${pts.length} points expliqués`,
    download: `Mandarinette - Grammaire HSK ${l}`,
    html: page({ title: `Grammaire HSK ${l}`, zh: '语法', sub: `${pts.length} points : structure, explication, piège à éviter et exemples avec pinyin`, body }),
  })
}

const travel = json('travel').topics
add({
  id: 'voyage',
  group: 'Autres fiches',
  title: 'Phrases de voyage',
  desc: `${travel.reduce((n, t) => n + t.phrases.length, 0)} phrases utiles`,
  download: 'Mandarinette - Phrases de voyage',
  html: page({
    title: 'Phrases de voyage',
    zh: '旅游用语',
    sub: `${travel.length} thèmes · ${travel.reduce((n, t) => n + t.phrases.length, 0)} phrases à emporter`,
    body: travel
      .map(
        (t) =>
          `<h2>${esc(t.label)}<span class="han">${t.zh}</span></h2><table class="ph"><tbody>${t.phrases
            .map((p) => `<tr><td class="zh">${esc(p.zh)}</td><td><span class="py">${esc(p.py)}</span><br>${esc(p.fr)}${p.note ? `<span class="note">${rich(p.note)}</span>` : ''}</td></tr>`)
            .join('')}</tbody></table>`,
      )
      .join(''),
  }),
})

const themes = json('themes').themes
add({
  id: 'themes',
  group: 'Autres fiches',
  title: 'Vocabulaire par thème',
  desc: `${themes.length} thèmes`,
  download: 'Mandarinette - Vocabulaire par thème',
  html: page({
    title: 'Vocabulaire par thème',
    zh: '主题词汇',
    sub: `${themes.length} thèmes du quotidien, mots les plus courants d’abord`,
    credits: 'vocab',
    body: themes
      .map((t) => {
        const words = t.words.map((h) => byHanzi.get(h)).filter(Boolean)
        return `<h2>${esc(t.label)}<span class="han">${t.zh}</span></h2>${vocabTable(words)}`
      })
      .join(''),
  }),
})

const culture = json('culture')
add({
  id: 'culture',
  group: 'Autres fiches',
  title: 'Vocabulaire de la culture',
  desc: `${culture.lessons.length} leçons`,
  download: 'Mandarinette - Vocabulaire de la culture',
  html: page({
    title: 'Vocabulaire de la culture',
    zh: '文化词汇',
    sub: `Les mots des ${culture.lessons.length} leçons de culture`,
    body: culture.categories
      .map((c) => {
        const ls = culture.lessons.filter((l) => l.cat === c.id)
        return `<h2>${esc(c.label)}<span class="han">${c.zh}</span></h2>${ls
          .map(
            (l) =>
              `<h3>${esc(l.title)}<span class="han">${l.zh}</span></h3>${vocabTable(
                l.words.map(([h, p, f]) => ({ h, p, f: [f] })),
                { check: false },
              )}`,
          )
          .join('')}`
      })
      .join(''),
  }),
})

const cls = json('classifiers')
const nounsOf = new Map()
for (const [n, ms] of Object.entries(cls.nouns)) for (const m of ms) nounsOf.set(m, [...(nounsOf.get(m) ?? []), n])
add({
  id: 'classificateurs',
  group: 'Autres fiches',
  title: 'Classificateurs',
  desc: `${Object.keys(cls.measures).length} classificateurs`,
  download: 'Mandarinette - Classificateurs',
  html: page({
    title: 'Les classificateurs',
    credits: 'classifiers',
    zh: '量词',
    sub: `${Object.keys(cls.measures).length} classificateurs, du plus courant au plus rare, avec des noms qui les emploient`,
    intro: 'Entre un nombre (ou 这, 那) et un nom, le chinois place un classificateur : 一<b>本</b>书 « un livre », 两<b>只</b>猫 « deux chats ».',
    body: `<table class="mw"><thead><tr><th></th><th>Pinyin</th><th>Emploi</th></tr></thead><tbody>${Object.entries(cls.measures)
      .map(([m, [p, d]]) => {
        const ns = (nounsOf.get(m) ?? []).sort((a, b) => (byHanzi.get(a)?.q ?? 1e9) - (byHanzi.get(b)?.q ?? 1e9)).slice(0, 10)
        return `<tr><td class="zh han">${m}</td><td class="py">${esc(p)}</td><td>${esc(d)}${ns.length ? `<div class="nouns">一${m}${ns.join(`、一${m}`)}</div>` : ''}</td></tr>`
      })
      .join('')}</tbody></table>`,
  }),
})

// --- Impression -----------------------------------------------------------
mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const tab = await browser.newPage()
const manifestPath = `${OUT}/fiches.json`
const prev = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')).fiches : []
const footer = (title) =>
  `<div style="font-family:Helvetica,Arial,sans-serif;font-size:8px;letter-spacing:0;color:#9a8d7f;width:100%;padding:0 13mm;display:flex;justify-content:space-between"><span>Mandarinette · ${esc(title)}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`
const manifest = []
for (const f of fiches) {
  const file = `${f.id}.pdf`
  if (only && !f.id.startsWith(only)) {
    const old = prev.find((p) => p.id === f.id)
    if (old) manifest.push(old)
    continue
  }
  const tmp = resolve(`scripts/sources/fiche-${f.id}.html`)
  writeFileSync(tmp, f.html)
  await tab.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' })
  await tab.evaluate(() => document.fonts.ready)
  await tab.pdf({
    path: `${OUT}/${file}`,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: footer(f.download.replace('Mandarinette - ', '') + (f.group.startsWith('Vocabulaire') || f.id === 'themes' ? ' · CC BY-SA 4.0' : '')),
  })
  const buf = readFileSync(`${OUT}/${file}`)
  const pages = (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length
  const size = statSync(`${OUT}/${file}`).size
  manifest.push({ id: f.id, file, group: f.group, title: f.title, desc: f.desc, download: `${f.download}.pdf`, pages, size, v: createHash('sha1').update(buf).digest('hex').slice(0, 8) })
  console.log(`${file.padEnd(26)} ${String(pages).padStart(4)} p. ${(size / 1024).toFixed(0).padStart(6)} Ko`)
}
await browser.close()
writeFileSync(manifestPath, JSON.stringify({ fiches: manifest }, null, 1) + '\n')
