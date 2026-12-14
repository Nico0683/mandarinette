import { Eye, EyeOff, Lightbulb, Snail, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Page } from '../components/Page'
import { Rich } from '../components/Rich'
import { speak } from '../lib/speech'
import { loadTravel, type TravelTopic } from '../lib/travel'

/** Phrases utiles pour voyager : à écouter, ou à deviner (chinois caché). */
export function TravelPage({ onClose }: { onClose: () => void }) {
  const [topics, setTopics] = useState<TravelTopic[] | null>(null)
  const [error, setError] = useState(false)
  const [topic, setTopic] = useState('base')
  const [hide, setHide] = useState(false)
  const [shown, setShown] = useState<Set<string>>(new Set())
  useEffect(() => {
    loadTravel().then(setTopics, () => setError(true))
  }, [])
  const current = topics?.find((t) => t.id === topic)

  return (
    <Page
      title="Voyage"
      zh="旅游"
      onClose={onClose}
      aside={
        <button
          type="button"
          onClick={() => {
            setHide((h) => !h)
            setShown(new Set())
          }}
          aria-pressed={hide}
          className={`mr-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${hide ? 'bg-accent text-onfill' : 'bg-accent-soft text-accent'}`}
        >
          {hide ? <EyeOff size={14} /> : <Eye size={14} />} S’entraîner
        </button>
      }
    >
      {!topics ? (
        <p className="py-8 text-center text-muted">{error ? 'Indisponible hors connexion pour le moment.' : 'Chargement…'}</p>
      ) : (
        <>
          <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1">
            {topics.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTopic(t.id)
                  setShown(new Set())
                }}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium ${t.id === topic ? 'border-accent bg-accent text-onfill' : 'border-line bg-card'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {hide && <p className="mb-3 rounded-2xl bg-lune px-4 py-2.5 text-sm">Comment le dire en chinois ? Réfléchissez, puis touchez la carte pour voir et entendre la réponse.</p>}
          {current && (
            <>
              <h3 className="mb-2 flex items-baseline gap-2 font-display text-lg font-semibold">
                {current.label} <span className="han text-sm font-normal text-muted">{current.zh}</span>
              </h3>
              <ul className="space-y-2 pb-8">
                {current.phrases.map((p) => {
                  const masked = hide && !shown.has(p.zh)
                  return (
                    <li key={p.zh} className="rounded-2xl border border-line bg-card">
                      <div className="flex items-start gap-2 p-3">
                        <button
                          type="button"
                          className="min-w-0 flex-1 text-left"
                          onClick={() => {
                            if (masked) setShown((s) => new Set(s).add(p.zh))
                            speak(p.zh, 0.8)
                          }}
                        >
                          {hide && <span className="mb-1 block font-medium">{p.fr}</span>}
                          {masked ? (
                            <span className="block rounded-xl border-2 border-dashed border-line py-3 text-center text-sm text-muted">Toucher pour la réponse</span>
                          ) : (
                            <>
                              <span className="han block text-[22px] leading-snug">{p.zh}</span>
                              <span className="block text-sm font-medium text-accent">{p.py}</span>
                              {!hide && <span className="block text-[15px]">{p.fr}</span>}
                            </>
                          )}
                        </button>
                        <span className="flex shrink-0 flex-col gap-1.5">
                          <button type="button" aria-label="Écouter" onClick={() => speak(p.zh, 0.8)} className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent active:scale-90">
                            <Volume2 size={17} />
                          </button>
                          <button type="button" aria-label="Écouter lentement" onClick={() => speak(p.zh, 0.5)} className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted active:scale-90">
                            <Snail size={17} />
                          </button>
                        </span>
                      </div>
                      {p.note && !masked && (
                        <p className="flex gap-2 border-t border-line px-3 py-2 text-[13px] leading-snug text-muted">
                          <Lightbulb size={15} className="mt-0.5 shrink-0" />
                          <span>
                            <Rich text={p.note} />
                          </span>
                        </p>
                      )}
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </>
      )}
    </Page>
  )
}
