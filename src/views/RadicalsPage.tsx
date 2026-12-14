import { useEffect, useMemo, useState } from 'react'
import { Page } from '../components/Page'
import { WordDetail } from '../components/LazyWordDetail'
import type { HskSystem, Script, Word } from '../data/vocab'
import { charsReady, loadChars, partName, radicalIndex, variantOf } from '../lib/chars'
import type { Deck } from '../lib/storage'

interface Props {
  words: Word[]
  deck: Deck
  system: HskSystem
  script: Script
  onWrite: (h: string) => void
  onClose: () => void
}

/** Les radicaux 部首 : clés de classement des caractères, qui donnent souvent un indice sur le sens. */
export function RadicalsPage({ words, deck, system, script, onWrite, onClose }: Props) {
  const [ready, setReady] = useState(charsReady)
  const [error, setError] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  useEffect(() => {
    if (!ready) loadChars().then(() => setReady(true), () => setError(true))
  }, [ready])
  const list = useMemo(() => (ready ? radicalIndex() : []), [ready])
  const top = list.filter((r) => r.chars.length >= 10)
  const rest = list.filter((r) => r.chars.length < 10)

  return (
    <Page title="Radicaux" zh="部首" onClose={onClose}>
      <p className="mb-4 text-sm leading-relaxed text-muted">
        Chaque caractère est rangé sous un <b className="text-ink">radical</b>, souvent un indice sur son sens : 氵 l’eau dans 河 « rivière », 口 la bouche dans 吃 « manger ».
        Les connaître aide à deviner et à retenir les nouveaux caractères.
      </p>
      {!ready ? (
        <p className="py-8 text-center text-muted">{error ? 'Impossible de charger les radicaux hors connexion.' : 'Chargement…'}</p>
      ) : (
        <>
          <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Les plus courants</h3>
          <Grid list={top} onOpen={setOpen} />
          <h3 className="mt-5 mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Moins de 10 caractères</h3>
          <Grid list={rest} onOpen={setOpen} />
          <p className="mt-6 mb-4 text-center text-[11px] text-muted">Décompositions : Make Me a Hanzi (LGPL-3)</p>
        </>
      )}
      {open && (
        <WordDetail part={open} words={words} deck={deck} system={system} script={script} onWrite={onWrite} onClose={() => setOpen(null)} />
      )}
    </Page>
  )
}

function Grid({ list, onOpen }: { list: { radical: string; chars: string[] }[]; onOpen: (r: string) => void }) {
  return (
    <ul className="grid grid-cols-3 gap-2">
      {list.map(({ radical, chars }) => {
        const n = partName(radical)
        const full = variantOf(radical)
        return (
          <li key={radical}>
            <button
              type="button"
              onClick={() => onOpen(radical)}
              className="flex w-full flex-col items-center rounded-2xl border border-line bg-card px-1 pt-2 pb-1.5 active:scale-95"
            >
              <span className="han text-4xl leading-tight">{radical}</span>
              <span className="w-full truncate text-center text-xs">{n.fr || n.pinyin || '—'}</span>
              <span className="text-[10px] text-muted">
                {chars.length} car.{full && <span className="han"> · {full}</span>}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
