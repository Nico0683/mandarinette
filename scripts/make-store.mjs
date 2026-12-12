// Visuels de la fiche Google Play (docs/google-play/) : captures mises en forme et bannière 1024×500.
// Lancer avec : NODE_PATH=$(npm root -g) node scripts/make-store.mjs <dossier des captures brutes>
import { createRequire } from 'node:module'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
const { chromium } = createRequire(import.meta.url)('playwright')
const raw = resolve(process.argv[2])
const OUT = 'docs/google-play'
const font = (w) => `data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/fredoka/files/fredoka-latin-${w}-normal.woff2`).toString('base64')}`
const img = (p) => `data:image/png;base64,${readFileSync(p).toString('base64')}`
const svg = (p) => `data:image/svg+xml;base64,${readFileSync(p).toString('base64')}`
const CSS = `@font-face{font-family:F;font-weight:600;src:url(${font(600)})}@font-face{font-family:F;font-weight:500;src:url(${font(500)})}
*{margin:0;box-sizing:border-box}body{font-family:F,sans-serif}`
const CAPTIONS = {
  '1-accueil': ['Votre programme du jour', 'en un coup d’œil', '#F28B24'],
  '2-carte': ['Révisez au bon moment', 'grâce à la répétition espacée', '#FFE3B3'],
  '3-qcm': ['Des QCM pour', 'apprendre en jouant', '#F28B24'],
  '4-pratiquer': ['Sens, tons, pinyin,', 'oral et écriture', '#2E7D5B'],
  '5-ecriture': ['Tracez les caractères', 'au doigt', '#FFE3B3'],
  '6-progres': ['Suivez vos progrès', 'du HSK 1 au HSK 9', '#F28B24'],
  '7-dictionnaire': ['11 470 mots', 'traduits en français', '#23201C'],
}
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } })
for (const f of readdirSync(raw).filter((x) => x.endsWith('.png')).sort()) {
  const key = f.replace(/^capture-|\.png$/g, '')
  const [l1, l2, bg] = CAPTIONS[key]
  const dark = bg === '#2E7D5B' || bg === '#23201C'
  await p.setContent(`<style>${CSS}
  body{width:1080px;height:1920px;background:${bg};position:relative;overflow:hidden}
  h1{position:absolute;top:110px;left:0;right:0;text-align:center;font-size:84px;line-height:1.08;font-weight:600;color:${dark ? '#FBF5EC' : '#23201C'}}
  h1 span{display:block;font-weight:500;font-size:62px;color:${dark ? '#FFE3B3' : bg === '#F28B24' ? '#FBF5EC' : '#B9520B'}}
  .phone{position:absolute;left:140px;top:420px;width:800px;height:1422px;border-radius:72px;background:#23201C;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.25)}
  .phone img{width:100%;height:100%;border-radius:52px;object-fit:cover;object-position:top;display:block}
  .m{position:absolute;width:250px;right:30px;top:1640px}</style>
  <h1>${l1}<span>${l2}</span></h1><div class="phone"><img src="${img(`${raw}/${f}`)}"></div>`)
  await p.screenshot({ path: `${OUT}/${f}` })
}
// Bannière (feature graphic)
await p.setViewportSize({ width: 1024, height: 500 })
await p.setContent(`<style>${CSS}
body{width:1024px;height:500px;background:radial-gradient(circle at 78% 50%,#FFFFFF 0,#FFE3B3 60%);position:relative;overflow:hidden}
.m{position:absolute;right:60px;top:40px;width:420px}
.w{position:absolute;left:64px;top:150px;width:470px;filter:drop-shadow(0 2px 0 rgba(255,255,255,.25))}
p{position:absolute;left:68px;top:330px;font-size:34px;font-weight:500;color:#23201C;max-width:470px;line-height:1.2}</style>
<img class="w" src="${svg('public/wordmark.svg')}"><p>Le chinois depuis le français,<br>un quartier à la fois</p><img class="m" src="${svg('public/logo.svg')}">`)
await p.screenshot({ path: `${OUT}/banniere-1024x500.png` })
await b.close()
console.log('visuels générés dans', OUT)
