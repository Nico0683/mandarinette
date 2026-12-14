// Licences des composants distribués avec l'appli (code JavaScript, service worker, polices) → public/licences-tierces.txt
// Usage : node scripts/make-licences.mjs (après npm install ; polices des fiches PDF : scripts/sources/fonts, voir make-fiches.mjs)
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

const PARTS = [
  ['react', 'Interface', 'node_modules/react'],
  ['react-dom', 'Interface', 'node_modules/react-dom'],
  ['scheduler', 'Interface (dépendance de React)', 'node_modules/scheduler'],
  ['hanzi-writer', 'Écriture au doigt', 'node_modules/hanzi-writer'],
  ['pinyin-pro', 'Pinyin', 'node_modules/pinyin-pro'],
  ['lucide-react', 'Icônes', 'node_modules/lucide-react'],
  ['workbox', 'Fonctionnement hors ligne (service worker)', 'node_modules/workbox-core'],
  ['Fredoka', 'Police des titres', 'node_modules/@fontsource/fredoka'],
  ['Noto Sans SC', 'Police des fiches PDF', 'scripts/sources/fonts/noto-sans-sc'],
  ['Inter', 'Police des fiches PDF', 'scripts/sources/fonts/inter'],
]

let out = `Mandarinette — licences des composants tiers
============================================

Données (vocabulaire, phrases, tracés, voix) : voir Réglages → Sources et licences, et les fichiers LICENCE de chaque dossier
(data/LICENSE-chars.txt, hanzi-data/ARPHICPL.TXT, examples/LICENCE.txt, audio/LICENCE.txt, phrases/LICENCE.txt, culture/LICENCE.txt).
`
for (const [name, role, dir] of PARTS) {
  const file = readdirSync(dir).find((f) => /^(LICEN[CS]E|COPYING)/i.test(f))
  if (!file) throw new Error(`Pas de licence pour ${name}`)
  const pkg = existsSync(`${dir}/package.json`) ? JSON.parse(readFileSync(`${dir}/package.json`, 'utf8')) : {}
  out += `\n\n------------------------------------------------------------\n${name}${pkg.version ? ` ${pkg.version}` : ''} — ${role}${pkg.license ? ` (${pkg.license})` : ''}\n------------------------------------------------------------\n\n`
  out += readFileSync(`${dir}/${file}`, 'utf8').trim() + '\n'
}
// BOM : l'encodage UTF-8 est reconnu même si le serveur ne le précise pas
writeFileSync('public/licences-tierces.txt', '\uFEFF' + out)
console.log(`${PARTS.length} licences, ${(out.length / 1024).toFixed(0)} Ko`)
