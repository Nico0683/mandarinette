import { useEffect, useMemo, useState } from 'react'
import { Page } from '../components/Page'
import { Pinyin } from '../components/Tones'
import { WordDetail } from '../components/LazyWordDetail'
import type { HskSystem, Script, Word } from '../data/vocab'
import { allMeasures, classifiersReady, loadClassifiers } from '../lib/classifiers'
import type { Deck } from '../lib/storage'

interface Props {
  words: Word[]
  deck: Deck
  system: HskSystem
  script: Script
  onWrite: (h: string) => void
  onPractice: () => void
  onClose: () => void
}

/** Les classificateurs 量词 : en chinois, on ne dit pas « un livre » mais « un [volume de] livre », 一本书. */
export function ClassifiersPage({ words, deck, system, script, onWrite, onPractice, onClose }: Props) {
  const [ready, setReady] = useState(classifiersReady)
  const [error, setError] = useState(false)
  const [open, setOpen] = useState<Word | null>(null)
  useEffect(() => {
    if (!ready) loadClassifiers().then(() => setReady(true), () => setError(true))
  }, [ready])
  const byId = useMemo(() => new Map(words.map((w) => [w.id, w])), [words])
  const list = useMemo(() => {
    if (!ready) return []
    return allMeasures()
      .map((m) => ({ ...m, examples: m.nouns.map((n) => byId.get(n)).filter((w): w is Word => !!w).sort((a, b) => a.freq - b.freq) }))
      .sort((a, b) => b.examples.length - a.examples.length)
  }, [ready, byId])

  return (
    <Page title="Classificateurs" zh="量词" onClose={onClose}>
      <p className="mb-3 text-sm leading-relaxed text-muted">
        Entre un nombre (ou 这, 那, 几…) et un nom, le chinois glisse un <b className="text-ink">classificateur</b> qui dépend de la forme ou de la nature de
        la chose : <span className="han text-ink">一本书</span> un livre, <span className="han text-ink">两只猫</span> deux chats,{' '}
        <span className="han text-ink">三张票</span> trois billets. <span className="han text-ink">个</span> dépanne souvent, mais le bon classificateur fait plus naturel.
      </p>
      <button type="button" onClick={onPractice} className="mb-4 w-full rounded-2xl bg-ink py-3 font-semibold text-onfill">
        S’entraîner : 10 questions
      </button>
      {!ready ? (
        <p className="py-8 text-center text-muted">{error ? 'Indisponible hors connexion pour le moment.' : 'Chargement…'}</p>
      ) : (
        <ul className="space-y-2 pb-4">
          {list.map((m) => (
            <li key={m.char} className="rounded-2xl border border-line bg-card p-3">
              <div className="flex items-start gap-3">
                <span className="han w-12 shrink-0 text-center text-4xl leading-tight text-accent">{m.char}</span>
                <div className="min-w-0 flex-1">
                  <Pinyin p={m.pinyin} han={m.char} className="font-semibold" />
                  <p className="text-sm leading-snug">{m.usage}</p>
                  {m.examples.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.examples.slice(0, 6).map((w) => (
                        <button key={w.id} type="button" onClick={() => setOpen(w)} className="han rounded-lg bg-paper px-2 py-1 text-base active:scale-95">
                          一{m.char}
                          {w.hanzi}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {open && <WordDetail word={open} words={words} deck={deck} system={system} script={script} onWrite={onWrite} onClose={() => setOpen(null)} />}
    </Page>
  )
}
