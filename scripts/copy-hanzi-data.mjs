// Copie dans public/hanzi-data/ les données de traits (hanzi-writer-data)
// de tous les caractères du vocabulaire HSK, pour que le module d'écriture marche hors ligne.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const vocab = JSON.parse(readFileSync(join(root, 'public/data/hsk.json'), 'utf8'))
const chars = new Set()
for (const w of vocab) {
  // simplifié + traditionnel (forme principale et autres lectures)
  for (const c of w.h + (w.t ?? '') + (w.x ?? []).map((x) => x[2] ?? '').join('')) chars.add(c)
}

const dataDir = join(root, 'node_modules/hanzi-writer-data')
const outDir = join(root, 'public/hanzi-data')
mkdirSync(outDir, { recursive: true })
let n = 0
for (const c of chars) {
  const file = join(dataDir, `${c}.json`)
  if (existsSync(file)) {
    copyFileSync(file, join(outDir, `${c}.json`))
    n++
  } else console.warn(`Pas de données de traits pour ${c}`)
}
// Licence des tracés (Arphic Public License) : à redistribuer avec les données
copyFileSync(join(dataDir, 'ARPHICPL.TXT'), join(outDir, 'ARPHICPL.TXT'))
console.log(`hanzi-data : ${n} caractères copiés`)
