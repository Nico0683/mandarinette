// Télécharge les sources du vocabulaire (versions figées) dans scripts/sources/.
// Usage : npm run data:fetch puis npm run data:build
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = join(dirname(fileURLToPath(import.meta.url)), 'sources')
mkdirSync(dir, { recursive: true })
const raw = (repo, sha, path) => `https://raw.githubusercontent.com/${repo}/${sha}/${path}`

const HSK = ['drkameleon/complete-hsk-vocabulary', '7ac65bf1a6387d35f1ade478906172a19311c7f9']
const CXDICT = ['licryle/CxDICT', '86710196c0de2393974bc7fc3794785c23b318ff']
const HSK2 = ['clem109/hsk-vocabulary', 'f3dc9d12ae00d04fa3676b0bd4c43cd58de2c264']

async function get(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return r.text()
}

const files = {
  'hsk-complete.json': raw(...HSK, 'complete.json'),
  'cfdict.u8': raw(...CXDICT, 'dictionaries/fr/data/cfdict.u8'),
  'cfdict-llm.json': raw(...CXDICT, 'dictionaries/fr/data/llm_generated.json'),
  // Décomposition et radicaux des caractères (LGPL-3)
  'mmah-dictionary.txt': raw('skishore/makemeahanzi', 'master', 'dictionary.txt'),
}
for (const [name, url] of Object.entries(files)) {
  writeFileSync(join(dir, name), await get(url))
  console.log('✓', name)
}

const hsk2 = {}
for (let level = 1; level <= 6; level++) {
  for (const w of JSON.parse(await get(raw(...HSK2, `hsk-vocab-json/hsk-level-${level}.json`)))) {
    hsk2[w.hanzi] ??= w.pinyin
  }
}
writeFileSync(join(dir, 'hsk2-pinyin.json'), JSON.stringify(hsk2))
console.log('✓ hsk2-pinyin.json')
