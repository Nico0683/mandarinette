import { Download, FileText, Printer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Page } from '../components/Page'
import type { Settings } from '../lib/settings'

interface Fiche {
  id: string
  file: string
  group: string
  title: string
  desc: string
  download: string
  pages: number
  size: number
}

const base = import.meta.env.BASE_URL

/** Fiches PDF à télécharger ou imprimer : vocabulaire HSK, grammaire, voyage… */
export function FichesPage({ settings, onClose }: { settings: Settings; onClose: () => void }) {
  const [fiches, setFiches] = useState<Fiche[] | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    fetch(`${base}fiches/fiches.json`)
      .then((r) => (r.ok ? (r.json() as Promise<{ fiches: Fiche[] }>) : Promise.reject(new Error(String(r.status)))))
      .then((d) => setFiches(d.fiches), () => setError(true))
  }, [])

  // Les fiches du niveau choisi d'abord, puis les listes de son programme HSK
  const sys = settings.system
  const mine = (f: Fiche) =>
    settings.levels.some((l) => f.id === `${sys}-${sys === 'hsk3' && l === 7 ? '7-9' : l}` || (f.id === `grammaire-hsk${l}` && l <= 4))
  const sysGroup = sys === 'hsk3' ? 'Vocabulaire HSK 3.0' : 'Vocabulaire HSK 2.0'
  const groups = fiches ? [...new Set(fiches.map((f) => f.group))].sort((a, b) => Number(b === sysGroup) - Number(a === sysGroup)) : []
  const forMe = fiches?.filter(mine) ?? []

  return (
    <Page title="Fiches PDF" zh="讲义" onClose={onClose}>
      <p className="mb-3 flex gap-2.5 rounded-2xl bg-lune px-4 py-3 text-sm">
        <Printer size={18} className="mt-0.5 shrink-0" />
        <span>Les mots avec leur pinyin et leur traduction, la grammaire avec ses exemples : à garder sur votre téléphone ou à imprimer.</span>
      </p>
      {!fiches ? (
        <p className="py-8 text-center text-muted">{error ? 'Connexion nécessaire pour afficher les fiches.' : 'Chargement…'}</p>
      ) : (
        <>
          {forMe.length > 0 && (
            <Group title="Pour votre niveau">
              {forMe.map((f) => (
                <Row key={f.id} f={f} highlight />
              ))}
            </Group>
          )}
          {groups.map((g) => (
            <Group key={g} title={g}>
              {fiches
                .filter((f) => f.group === g)
                .map((f) => (
                  <Row key={f.id} f={f} />
                ))}
            </Group>
          ))}
          <p className="mt-4 mb-6 text-center text-xs text-muted">Vocabulaire classé par ordre alphabétique du pinyin, avec une case à cocher pour les mots connus.</p>
        </>
      )}
    </Page>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h3 className="mb-2 px-1 text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">{children}</ul>
    </section>
  )
}

function Row({ f, highlight }: { f: Fiche; highlight?: boolean }) {
  const size = f.size > 1024 * 1024 ? `${(f.size / 1024 / 1024).toFixed(1).replace('.', ',')} Mo` : `${Math.round(f.size / 1024)} Ko`
  const group = f.group.startsWith('Vocabulaire') ? f.group.replace('Vocabulaire ', '') : ''
  return (
    <li>
      <a href={`${base}fiches/${f.file}`} download={f.download} target="_blank" rel="noopener" className="flex items-center gap-3 px-3.5 py-3 active:bg-line">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${highlight ? 'bg-mandarine text-ink' : 'bg-accent-soft text-accent'}`}>
          <FileText size={20} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">
            {f.title}
            {highlight && group && <span className="ml-1.5 text-xs font-medium text-muted">{group}</span>}
          </span>
          <span className="block truncate text-xs text-muted">
            {f.desc} · {f.pages} page{f.pages > 1 ? 's' : ''} · {size}
          </span>
        </span>
        <Download size={20} className="shrink-0 text-accent" />
      </a>
    </li>
  )
}
