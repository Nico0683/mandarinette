// Copie dans public/hanzi-data/ les données de traits (hanzi-writer-data)
// des caractères du lexique, pour que le module d'écriture marche hors ligne.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = readFileSync(join(root, 'src/data/hsk1.ts'), 'utf8')
const chars = new Set()
for (const m of src.matchAll(/hanzi:\s*'([^']+)'/g)) for (const c of m[1]) chars.add(c)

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
console.log(`hanzi-data : ${n} caractères copiés`)
