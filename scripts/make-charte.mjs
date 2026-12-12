// Construit docs/charte-graphique.html en y intégrant les logos SVG de docs/brand/.
import { readFileSync, writeFileSync } from 'node:fs'
const b = (f) => readFileSync(`docs/brand/${f}.svg`, 'utf8').trim()
const sized = (svg, cls, style = '') => svg.replace('<svg ', `<svg ${cls ? `class="${cls}" ` : ''}${style ? `style="${style}" ` : ''}role="img" aria-label="Mandarinette" `)
let html = readFileSync('docs/charte-template.html', 'utf8')
const parts = {
  mascotte: sized(b('mascotte'), ''),
  'logo-horizontal': sized(b('logo-horizontal'), ''),
  'logo-horizontal-blanc': sized(b('logo-horizontal-blanc'), ''),
  'logo-vertical': sized(b('logo-vertical'), '', 'max-width:320px;margin:0 auto'),
  'icone-app': sized(b('icone-app'), '', 'max-width:220px;margin:0 auto;border-radius:22%'),
  'mascotte-mono': sized(b('mascotte-mono'), '', 'max-width:200px;margin:0 auto'),
  'mascotte-sans-sceau-small': sized(b('mascotte-sans-sceau'), '', 'max-width:140px;margin:0 auto'),
  'mascotte-m': sized(b('mascotte'), 'm'),
}
html = html.replace(/\{\{([\w-]+)\}\}/g, (_, k) => {
  if (!(k in parts)) throw new Error(`Gabarit inconnu : ${k}`)
  return parts[k]
})
writeFileSync('docs/charte-graphique.html', html)
console.log(`docs/charte-graphique.html : ${(html.length / 1024).toFixed(0)} Ko`)
