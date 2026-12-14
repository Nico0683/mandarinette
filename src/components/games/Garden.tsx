import { Droplets, Sprout } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Word } from '../../data/vocab'
import { stageOf, type Stage } from '../../lib/garden'
import { MASTERED_DAYS } from '../../lib/progress'
import type { Settings } from '../../lib/settings'
import type { Deck } from '../../lib/storage'
import { WordDetail } from '../LazyWordDetail'


const STAGES: { id: Stage; label: string; hint: string }[] = [
  { id: 'thirsty', label: 'À arroser', hint: 'mots à réviser aujourd’hui' },
  { id: 'flower', label: 'En fleur', hint: `maîtrisés (révision ≥ ${MASTERED_DAYS / 7} semaines)` },
  { id: 'plant', label: 'En croissance', hint: 'révision dans 1 à 3 semaines' },
  { id: 'sprout', label: 'Jeunes pousses', hint: 'mots tout juste plantés' },
]

/** Couleur des fleurs selon le niveau HSK du mot */
const PETALS = ['#f28b24', '#e2557a', '#8e5cd6', '#e8b923', '#3d8fd6', '#e0603a', '#c0392b']

/** Petite plante dessinée selon son état */
export function Plant({ stage, level = 1, size = 32 }: { stage: Stage; level?: number; size?: number }) {
  const leaf = stage === 'thirsty' ? '#b39a62' : '#3f9a63'
  const stem = stage === 'thirsty' ? '#9c8150' : '#2e7d5b'
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      <ellipse cx="16" cy="29.5" rx="9" ry="2.2" fill="#a0703e" opacity="0.55" />
      {stage === 'sprout' && (
        <>
          <path d="M16 29 V21" stroke={stem} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M16 23 C12 23 10.5 20 11 18 C14 18 16 20 16 23Z" fill={leaf} />
          <path d="M16 22 C20 22 21.5 19 21 17 C18 17 16 19 16 22Z" fill={leaf} />
        </>
      )}
      {stage === 'plant' && (
        <>
          <path d="M16 29 V10" stroke={stem} strokeWidth="2" strokeLinecap="round" />
          <path d="M16 25 C11 25 8.5 21.5 9 19 C13 19 16 21.5 16 25Z" fill={leaf} />
          <path d="M16 21 C21 21 23.5 17.5 23 15 C19 15 16 17.5 16 21Z" fill={leaf} />
          <path d="M16 16 C12 16 10.5 13 11 11 C14 11 16 13 16 16Z" fill={leaf} />
          <path d="M16 12 C19 12 20.5 9 20 7 C17.5 7 16 9 16 12Z" fill={leaf} />
        </>
      )}
      {stage === 'flower' && (
        <>
          <path d="M16 29 V13" stroke={stem} strokeWidth="2" strokeLinecap="round" />
          <path d="M16 25 C11 25 8.5 21.5 9 19 C13 19 16 21.5 16 25Z" fill={leaf} />
          <path d="M16 21 C21 21 23.5 17.5 23 15 C19 15 16 17.5 16 21Z" fill={leaf} />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="16" cy="6.2" rx="3.2" ry="4.4" fill={PETALS[(level - 1) % PETALS.length]} transform={`rotate(${a} 16 10)`} />
          ))}
          <circle cx="16" cy="10" r="2.6" fill="#ffd75e" stroke="#e0a823" strokeWidth="0.8" />
        </>
      )}
      {stage === 'thirsty' && (
        <>
          <path d="M16 29 C16 22 17 18 21 16" stroke={stem} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M16.3 24 C12.5 25.5 10 24.5 9.5 22.5 C12 21.5 15 22 16.3 24Z" fill={leaf} />
          <path d="M21 16 C23 18 23 21 21.5 22.5 C20 21 19.8 18 21 16Z" fill={leaf} />
          <path d="M25.5 5 C25.5 5 23.5 8 23.5 9.2 A2 2 0 0 0 27.5 9.2 C27.5 8 25.5 5 25.5 5Z" fill="#5aa9e6" />
        </>
      )}
    </svg>
  )
}

function gardenName(plants: number, flowers: number): { fr: string; zh: string } {
  if (flowers >= 500) return { fr: 'Le jardin de l’empereur', zh: '御花园' }
  if (flowers >= 150) return { fr: 'Un jardin fleuri', zh: '花园' }
  if (plants >= 150) return { fr: 'Un beau jardin', zh: '园子' }
  if (plants >= 30) return { fr: 'Un petit potager', zh: '小菜园' }
  return { fr: 'Un lopin de terre', zh: '一块地' }
}

const MAX_SHOWN = 150

/** Le jardin des caractères : chaque mot étudié est une plante qui pousse, fleurit ou a soif. */
export function Garden({ words, deck, settings, onReview, onWrite }: { words: Word[]; deck: Deck; settings: Settings; onReview: () => void; onWrite: (h: string) => void }) {
  const [now] = useState(() => Date.now())
  const [open, setOpen] = useState<Word | null>(null)
  const [more, setMore] = useState<Set<Stage>>(new Set())
  const groups = useMemo(() => {
    const g: Record<Stage, Word[]> = { thirsty: [], sprout: [], plant: [], flower: [] }
    for (const w of words) {
      const s = stageOf(deck, w.id, now)
      if (s) g[s].push(w)
    }
    // Les plus récemment révisés d'abord
    for (const k of Object.keys(g) as Stage[]) g[k].sort((a, b) => (deck[b.id].lastReview ?? 0) - (deck[a.id].lastReview ?? 0))
    return g
  }, [words, deck, now])
  const plants = groups.thirsty.length + groups.sprout.length + groups.plant.length + groups.flower.length
  const name = gardenName(plants, groups.flower.length)
  const lvl = (w: Word) => w.hsk3 ?? w.hsk2 ?? 1

  // Scène : un échantillon de plantes, placé toujours au même endroit
  const scene = useMemo(() => {
    const all = (['flower', 'plant', 'sprout', 'thirsty'] as Stage[]).flatMap((s) => groups[s].slice(0, 8).map((w) => ({ w, s })))
    return all.slice(0, 18).map(({ w, s }, i) => {
      let h = 0
      for (const c of w.id) h = (h * 31 + c.charCodeAt(0)) >>> 0
      return { w, s, x: 6 + ((i * 53 + (h % 17)) % 88), y: 52 + ((h >> 4) % 30) }
    })
  }, [groups])

  return (
    <div>
      <div className="relative h-44 overflow-hidden rounded-3xl bg-gradient-to-b from-[#bfe3f5] to-[#e8f6fb] dark:from-[#1d3a4d] dark:to-[#22323a]">
        <div className="absolute top-3 right-4 h-10 w-10 rounded-full bg-[#ffd75e] shadow-[0_0_30px_#ffd75e]" />
        <div className="absolute inset-x-0 bottom-0 h-24 rounded-t-[50%] bg-[#9fd08a] dark:bg-[#3f6b3a]" />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-[#86c072] dark:bg-[#345a30]" />
        {scene.map(({ w, s, x, y }, i) => (
          <button key={w.id} type="button" onClick={() => setOpen(w)} className="animate-grow absolute" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 40}ms` }} aria-label={w.hanzi}>
            <Plant stage={s} level={lvl(w)} size={30 + ((i * 7) % 10)} />
          </button>
        ))}
        {!plants && (
          <p className="absolute inset-x-0 bottom-4 text-center text-sm font-medium text-[#24452a] dark:text-ink">Votre jardin attend ses premières graines…</p>
        )}
        <div className="absolute top-3 left-4">
          <p className="font-display text-xl font-semibold text-[#24452a] dark:text-ink">{name.fr}</p>
          <p className="han text-sm text-[#24452a]/80 dark:text-muted">{name.zh}</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
        {STAGES.map((s) => (
          <div key={s.id} className="rounded-2xl border border-line bg-card px-1 py-2">
            <span className="flex justify-center">
              <Plant stage={s.id} size={30} />
            </span>
            <span className="block font-display text-lg leading-tight font-semibold">{groups[s.id].length}</span>
            <span className="block text-[10.5px] leading-tight text-muted">{s.label}</span>
          </div>
        ))}
      </div>

      {groups.thirsty.length > 0 ? (
        <button type="button" onClick={onReview} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#3d8fd6] py-3.5 font-semibold text-white active:scale-[0.98]">
          <Droplets size={18} /> Arroser {groups.thirsty.length} plante{groups.thirsty.length > 1 ? 's' : ''} (réviser)
        </button>
      ) : (
        <button type="button" onClick={onReview} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-jade py-3.5 font-semibold text-onfill active:scale-[0.98]">
          <Sprout size={18} /> {plants ? 'Tout est arrosé ! Planter de nouveaux mots' : 'Planter mes premiers mots'}
        </button>
      )}
      <p className="mt-2 text-center text-xs text-muted">Chaque mot étudié est une plante : révisez-la à temps pour qu’elle grandisse et fleurisse. La couleur des fleurs dépend du niveau HSK.</p>

      {STAGES.map((s) => {
        const list = groups[s.id]
        if (!list.length) return null
        const shown = more.has(s.id) ? list : list.slice(0, MAX_SHOWN)
        return (
          <section key={s.id} className="mt-5">
            <h3 className="mb-2 flex items-baseline justify-between px-1 text-xs font-semibold tracking-wide text-muted uppercase">
              {s.label} · {list.length}
              <span className="font-normal normal-case">{s.hint}</span>
            </h3>
            <div className="grid grid-cols-6 gap-1">
              {shown.map((w) => (
                <button key={w.id} type="button" onClick={() => setOpen(w)} className="flex flex-col items-center rounded-xl py-1 active:bg-line">
                  <Plant stage={s.id} level={lvl(w)} size={30} />
                  <span className="han max-w-full truncate text-[13px] leading-tight">{w.hanzi}</span>
                </button>
              ))}
            </div>
            {list.length > shown.length && (
              <button type="button" onClick={() => setMore((m) => new Set(m).add(s.id))} className="mt-1 w-full py-2 text-sm font-semibold text-accent">
                Voir les {list.length - shown.length} autres
              </button>
            )}
          </section>
        )
      })}
      {open && <WordDetail word={open} words={words} deck={deck} system={settings.system} script={settings.script} onWrite={onWrite} onClose={() => setOpen(null)} />}
    </div>
  )
}
