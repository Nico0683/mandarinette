/** Sauvegarde et restauration de toute la progression (fichier JSON local, rien n'est envoyé). */

const PREFIX = 'hanzi-fr:'
const DATE_KEY = 'hanzi-fr:backup-date'

interface BackupFile {
  app: 'mandarinette'
  version: 1
  date: string
  data: Record<string, string>
}

export function lastBackup(): Date | null {
  const v = localStorage.getItem(DATE_KEY)
  return v ? new Date(Number(v)) : null
}

function collect(): Record<string, string> {
  const data: Record<string, string> = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith(PREFIX) && k !== DATE_KEY) data[k] = localStorage.getItem(k) ?? ''
  }
  return data
}

/** Enregistre (ou partage sur mobile) le fichier de sauvegarde. */
export async function exportBackup(): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const now = new Date()
  const file: BackupFile = { app: 'mandarinette', version: 1, date: now.toISOString(), data: collect() }
  const d = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const name = `mandarinette-sauvegarde-${d}.json`
  const blob = new Blob([JSON.stringify(file)], { type: 'application/json' })
  const done = () => localStorage.setItem(DATE_KEY, String(now.getTime()))

  const f = new File([blob], name, { type: 'application/json' })
  if (navigator.canShare?.({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
    try {
      await navigator.share({ files: [f], title: 'Sauvegarde Mandarinette' })
      done()
      return 'shared'
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'cancelled'
      // sinon : téléchargement classique
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  done()
  return 'downloaded'
}

export interface BackupInfo {
  date: Date
  data: Record<string, string>
  words: number
  days: number
}

/** Lit et vérifie un fichier de sauvegarde, sans rien écrire. */
export async function readBackup(file: File): Promise<BackupInfo> {
  let parsed: BackupFile
  try {
    parsed = JSON.parse(await file.text()) as BackupFile
  } catch {
    throw new Error('Ce fichier n’est pas une sauvegarde Mandarinette.')
  }
  if (parsed?.app !== 'mandarinette' || typeof parsed.data !== 'object' || !parsed.data) {
    throw new Error('Ce fichier n’est pas une sauvegarde Mandarinette.')
  }
  const data: Record<string, string> = {}
  for (const [k, v] of Object.entries(parsed.data)) if (k.startsWith(PREFIX) && typeof v === 'string') data[k] = v
  const count = (k: string, f: (o: Record<string, unknown>) => unknown) => {
    try {
      const o = JSON.parse(data[k] ?? '{}') as Record<string, unknown>
      return Object.keys((f(o) ?? {}) as object).length
    } catch {
      return 0
    }
  }
  return {
    date: new Date(parsed.date),
    data,
    words: count('hanzi-fr:srs:v1', (o) => o),
    days: count('hanzi-fr:progress:v1', (o) => o.activity),
  }
}

/** Remplace toute la progression par celle de la sauvegarde, puis recharge l'application. */
export function restoreBackup(info: BackupInfo) {
  const old: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k?.startsWith(PREFIX)) old.push(k)
  }
  for (const k of old) localStorage.removeItem(k)
  for (const [k, v] of Object.entries(info.data)) localStorage.setItem(k, v)
  // Pas de fête pour les badges déjà acquis dans la sauvegarde
  localStorage.setItem('hanzi-fr:badges:init', '1')
  location.reload()
}
