// Regroupe les tracés en 32 paquets (pour un hébergement limité en nombre de fichiers).
// Usage : node scripts/make-hanzi-shards.mjs <dossier de build>   (avec VITE_HANZI_SHARDS=32 au build)
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SHARDS = 32
const out = process.argv[2]
const src = join(out, 'hanzi-data')
const shards = Array.from({ length: SHARDS }, () => ({}))
for (const f of readdirSync(src).filter((f) => f.endsWith('.json'))) {
  const c = f.slice(0, -5)
  shards[c.codePointAt(0) % SHARDS][c] = JSON.parse(readFileSync(join(src, f), 'utf8'))
}
mkdirSync(join(out, 'hanzi-shards'), { recursive: true })
shards.forEach((s, i) => writeFileSync(join(out, 'hanzi-shards', `${i}.json`), JSON.stringify(s)))
for (const f of readdirSync(src)) if (f.endsWith('.json')) rmSync(join(src, f))
console.log(`${SHARDS} paquets de tracés créés`)
