import { ArrowLeft, ExternalLink, ListPlus, PenLine, Star, Volume2, X } from 'lucide-react'
import { FAVORITES, toggleWord, useLists } from '../lib/lists'
import { ListPicker } from './ListPicker'
import { pinyin as toPinyin } from 'pinyin-pro'
import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { levelLabel, mainForm, otherForm, wordLevelLabel, type HskSystem, type Script, type Word } from '../data/vocab'
import { forgetBack, dropBack, goBack, pushBack } from '../lib/backstack'
import { classifiersOf, classifiersReady, loadClassifiers, measure } from '../lib/classifiers'
import { charParts, charsReady, charsWith, loadChars, partName, variantOf } from '../lib/chars'
import { loadExamples, TATOEBA_URL, type Example } from '../lib/examples'
import { stripTones } from '../lib/pinyin'
import { formatInterval } from '../lib/sm2'
import { audioSupported, speak } from '../lib/speech'
import type { Deck } from '../lib/storage'
import { ToneColorsContext } from '../lib/toneContext'
import { charTones, splitPinyin, TONE_CLASS } from '../lib/tones'
import { AudioButton } from './AudioButton'
import { Han, Pinyin } from './Tones'

interface Props {
  /** Mot à afficher, ou composant (radical) si part est donné */
  word?: Word
  part?: string
  words: Word[]
  deck: Deck
  system: HskSystem
  script: Script
  onWrite: (hanzi: string) => void
  onClose: () => void
}

/** Fiche d'un mot en plein écran : caractères en grand, sens, décomposition, phrases d'exemple. */
export function WordDetail({ word, part, words, deck, system, script, onWrite, onClose }: Props) {
  // Pile de navigation : on peut ouvrir un caractère du mot, un composant, puis revenir
  const [stack, setStack] = useState<Entry[]>(() => [part ? { part } : { word: word! }])
  const top = stack[stack.length - 1]
  const scroller = useRef<HTMLDivElement>(null)
  const [now] = useState(Date.now)
  const byId = useMemo(() => new Map(words.map((x) => [x.id, x])), [words])
  const [, setCharsLoaded] = useState(charsReady)
  useEffect(() => {
    if (!charsReady()) loadChars().then(() => setCharsLoaded((n) => !n), () => {})
    if (!classifiersReady()) loadClassifiers().then(() => setCharsLoaded((n) => !n), () => {})
  }, [])

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [top])

  // Bouton « retour » du téléphone : revient à la page précédente, puis ferme la fiche
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })
  useEffect(() => {
    const h = () => close.current()
    pushBack(h)
    return () => forgetBack(h)
  }, [])
  const dismiss = () => goBack(stack.length)
  const open = (e: Entry) => {
    pushBack(() => setStack((s) => s.slice(0, -1)))
    setStack((s) => [...s, e])
  }
  const openWord = (x: Word) => open({ word: x })
  const back = () => goBack()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismiss()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const lists = useLists()
  const [picker, setPicker] = useState(false)

  if ('part' in top) {
    return (
      <Shell label={`${top.part} : composant`} title="Composant" canBack onBack={back} onDismiss={dismiss} scroller={scroller}>
        <PartPage part={top.part} words={words} byId={byId} onWord={openWord} />
      </Shell>
    )
  }
  const w = top.word
  const fav = lists.some((l) => l.id === FAVORITES && l.words.includes(w.id))
  const inLists = lists.filter((l) => l.id !== FAVORITES && l.words.includes(w.id)).length

  const main = mainForm(w, script)
  const other = otherForm(w, script) ?? (script === 'simp' && w.trad !== w.hanzi ? w.trad : null)
  const n = [...main].length
  const tile = n === 1 ? 'h-40 w-40 text-[7.5rem]' : n === 2 ? 'h-32 w-32 text-[5.5rem]' : n <= 4 ? 'h-[4.5rem] w-[4.5rem] text-5xl' : 'h-14 w-14 text-4xl'

  const card = deck[w.id]
  const days = card ? Math.ceil((card.due - now) / 86_400_000) : 0
  const status = !card ? 'pas encore étudié' : days <= 0 ? 'à réviser' : `prochaine révision dans ${formatInterval(days)}`

  return (
    <Shell label={`${w.hanzi} : fiche du mot`} title={wordLevelLabel(w, system) || 'Hors programme'} canBack={stack.length > 1} onBack={back} onDismiss={dismiss} scroller={scroller}
      actions={
        <>
          <button
            type="button"
            aria-label={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            aria-pressed={fav}
            onClick={() => toggleWord(FAVORITES, w.id)}
            className={`rounded-full p-2 active:bg-line ${fav ? 'text-accent' : ''}`}
          >
            <Star size={22} fill={fav ? 'currentColor' : 'none'} />
          </button>
          <button type="button" aria-label="Ajouter à une liste" onClick={() => setPicker(true)} className="relative rounded-full p-2 active:bg-line">
            <ListPlus size={22} />
            {inLists > 0 && <span className="absolute top-1 right-0.5 h-2.5 w-2.5 rounded-full bg-accent" />}
          </button>
        </>
      }
    >
      {picker && <ListPicker wordId={w.id} label={w.hanzi} onClose={() => setPicker(false)} />}
          {/* Caractères en grand, sur une grille de calligraphie */}
          <section className="flex flex-col items-center pt-2 pb-5 text-center">
            <button type="button" onClick={() => speak(w.hanzi)} aria-label={`Écouter ${w.hanzi}`} className="flex flex-wrap justify-center gap-1.5">
              {[...main].map((c, i) => (
                <span key={i} className={`mizige decor han flex items-center justify-center rounded-xl border border-line leading-none shadow-sm ${tile}`}>
                  <CharTone text={c} index={i} han={main} p={w.pinyin} />
                </span>
              ))}
            </button>
            {other && (
              <p className="mt-2 text-sm text-muted">
                {script === 'trad' ? 'Simplifié ' : 'Traditionnel '}
                <Han text={other} p={w.pinyin} className="han text-2xl" />
              </p>
            )}
            <div className="mt-3 flex items-center gap-3">
              <Pinyin p={w.pinyin} han={w.hanzi} className="text-3xl font-medium" />
              <AudioButton text={w.hanzi} size="md" />
            </div>
          </section>

          <Block title="Sens">
            <ol className="list-decimal space-y-1 pl-5">
              {w.fr.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ol>
            {w.alt?.map((a, i) => (
              <div key={a.pinyin} className="mt-3 border-t border-line pt-3">
                <div className="mb-1 flex items-center gap-2">
                  <AudioButton text={`${w.hanzi}~${i + 2}`} label={`${w.hanzi} ${a.pinyin}`} size="xs" />
                  <span className="text-xs text-muted">Autre lecture</span>
                  <Pinyin p={a.pinyin} han={w.hanzi} className="font-medium" />
                  {a.trad && script !== 'simp' && <span className="han">({a.trad})</span>}
                </div>
                <p>{a.fr.join(', ')}</p>
              </div>
            ))}
            <MeasureLine w={w} />
          </Block>

          {n > 1 && (
            <Block title="Caractère par caractère">
              <ul className="-my-1 divide-y divide-line">
                {charBreakdown(w, byId).map((c, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      disabled={!c.word}
                      onClick={() => c.word && openWord(c.word)}
                      className="flex w-full items-center gap-3 py-2 text-left disabled:opacity-100"
                    >
                      <Han text={script === 'trad' ? [...w.trad][i] ?? c.char : c.char} p={c.pinyin} className="han w-12 text-center text-4xl" />
                      <span className="min-w-0 flex-1">
                        <Pinyin p={c.pinyin} han={c.char} className="font-medium" />
                        <span className="block truncate text-sm text-muted">{c.fr || '—'}</span>
                      </span>
                      {c.word && <span className="text-xs text-accent">Voir ›</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </Block>
          )}

          <Composition w={w} onPart={(part) => open({ part })} />

          <Examples w={w} script={script} />

          <div className="mt-4 mb-6 flex items-center justify-between gap-2">
            <span className="text-sm text-muted">
              Révision : {status}
              {w.hsk2 && w.hsk3 && system === 'hsk3' && <> · HSK 2.0 : {w.hsk2}</>}
              {w.hsk2 && w.hsk3 && system === 'hsk2' && <> · HSK 3.0 : {levelLabel('hsk3', w.hsk3)}</>}
            </span>
            <button
              type="button"
              onClick={() => {
                // on quitte la fiche sans repasser par l'historique
                dropBack(stack.length)
                onWrite(w.hanzi)
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 font-medium text-onfill"
            >
              <PenLine size={16} /> Écrire
            </button>
          </div>
    </Shell>
  )
}

type Entry = { word: Word } | { part: string }

function Shell(props: {
  label: string
  title: string
  canBack: boolean
  onBack: () => void
  onDismiss: () => void
  scroller: React.RefObject<HTMLDivElement | null>
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-black/50" onClick={props.onDismiss}>
      <div
        role="dialog"
        aria-label={props.label}
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up pt-safe flex h-full w-full max-w-md flex-col bg-paper"
      >
        <header className="flex shrink-0 items-center gap-2 px-2 py-2">
          {props.canBack ? (
            <button type="button" aria-label="Revenir à la page précédente" onClick={props.onBack} className="rounded-full p-2 active:bg-line">
              <ArrowLeft size={22} />
            </button>
          ) : (
            <span className="w-10" />
          )}
          <span className="flex-1 text-center text-sm text-muted">{props.title}</span>
          {props.actions}
          <button type="button" aria-label="Fermer" onClick={props.onDismiss} className="rounded-full p-2 active:bg-line">
            <X size={22} />
          </button>
        </header>
        <div ref={props.scroller} className="pb-safe flex-1 overflow-y-auto px-4">
          {props.children}
        </div>
      </div>
    </div>
  )
}

function Block({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="mb-3 rounded-2xl border border-line bg-card px-4 py-3">
      <h2 className="mb-2 flex items-baseline justify-between font-display text-sm font-semibold text-accent">
        {title}
        {aside}
      </h2>
      {children}
    </section>
  )
}

/** Un caractère du mot, coloré selon son ton dans le mot */
function CharTone({ text, index, han, p }: { text: string; index: number; han: string; p: string }) {
  const on = useContext(ToneColorsContext)
  const tone = on ? charTones(han, p)?.[index] : undefined
  return <span className={tone ? TONE_CLASS[tone] : undefined}>{text}</span>
}

interface CharInfo {
  char: string
  pinyin: string
  fr: string
  word?: Word
}

/** Pinyin et sens de chaque caractère d'un mot (sens de la lecture utilisée dans ce mot) */
function charBreakdown(w: Word, byId: Map<string, Word>): CharInfo[] {
  const chars = [...w.hanzi]
  const parts = splitPinyin(w.pinyin, chars.length)?.filter((x) => x.tone)
  const syl: string[] = []
  if (parts) {
    for (const x of parts) {
      if (x.erhua) syl.push(x.text.replace(/r$/, ''), 'r')
      else syl.push(x.text)
    }
  }
  return chars.map((c, i) => {
    const cw = byId.get(c)
    let py = syl.length === chars.length ? syl[i] : ''
    if (py === 'r') py = cw?.pinyin ?? 'ér'
    if (!py) py = toPinyin(c)
    let fr = cw?.fr ?? []
    if (cw && stripTones(cw.pinyin) !== stripTones(py)) {
      // le caractère se lit autrement dans ce mot : sens de cette lecture-là
      const alt = cw.alt?.find((a) => stripTones(a.pinyin) === stripTones(py))
      if (alt) fr = alt.fr
    }
    return { char: c, pinyin: py.toLowerCase(), fr: fr.slice(0, 3).join(', '), word: cw }
  })
}

function Examples({ w, script }: { w: Word; script: Script }) {
  const [state, setState] = useState<{ id: string; list: Example[] | null; error?: boolean }>({ id: w.id, list: null })
  useEffect(() => {
    let live = true
    loadExamples(w.id).then(
      (list) => live && setState({ id: w.id, list }),
      () => live && setState({ id: w.id, list: [], error: true }),
    )
    return () => {
      live = false
    }
  }, [w.id])
  const list = state.id === w.id ? state.list : null

  return (
    <Block
      title="Exemples"
      aside={
        <a href="https://tatoeba.org/fr" target="_blank" rel="noreferrer" className="text-[11px] font-normal text-muted">
          phrases Tatoeba
        </a>
      }
    >
      {list === null ? (
        <p className="py-2 text-sm text-muted">Chargement…</p>
      ) : list.length === 0 ? (
        <p className="py-2 text-sm text-muted">
          {state.error ? 'Exemples indisponibles hors connexion pour ce mot.' : 'Pas encore de phrase d’exemple pour ce mot.'}
        </p>
      ) : (
        <ul className="-my-1 divide-y divide-line">
          {list.map((ex) => (
            <ExampleRow key={ex.id} ex={ex} target={w.hanzi} script={script} />
          ))}
        </ul>
      )}
    </Block>
  )
}

const WEST: Record<string, string> = { '，': ',', '。': '.', '！': '!', '？': '?', '、': ',', '：': ':', '；': ';', '“': '« ', '”': ' »', '‘': '‹', '’': '›', '《': '«', '》': '»', '…': '…', '—': '—', '（': '(', '）': ')', '「': '« ', '」': ' »' }

function ExampleRow({ ex, target, script }: { ex: Example; target: string; script: Script }) {
  const form = script === 'trad' ? 'trad' : 'simp'
  const say = ex.simp
  return (
    <li className="py-3">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="han text-xl leading-relaxed">
            {ex.tokens.map((t, i) =>
              t.p ? (
                <span key={i} className={t.simp === target ? 'rounded-md bg-accent-soft px-0.5 font-semibold' : undefined}>
                  <Han text={t[form]} p={t.p} />
                </span>
              ) : (
                <span key={i}>{t[form]}</span>
              ),
            )}
          </p>
          {script === 'both' && ex.trad !== ex.simp && <p className="han text-sm text-muted">{ex.trad}</p>}
          <p className="text-sm leading-snug">
            {ex.tokens.map((t, i) => {
              if (!t.p) return <span key={i}>{[...t.simp].map((c) => WEST[c] ?? c).join('')}</span>
              const first = i === 0 || !ex.tokens[i - 1].p ? (i === 0 ? '' : ' ') : ' '
              return (
                <span key={i}>
                  {first}
                  <Pinyin p={capital(t.p, i === 0)} han={t.simp} className={t.simp === target ? 'font-semibold' : undefined} />
                </span>
              )
            })}
          </p>
          <p className="mt-1 text-[15px] text-ink/80">{ex.fr}</p>
        </div>
        <div className="flex shrink-0 flex-col items-center gap-1">
          {audioSupported && (
            <button
              type="button"
              aria-label="Écouter la phrase"
              onClick={() => speak(say, 0.75)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent active:scale-90"
            >
              <Volume2 size={18} />
            </button>
          )}
          <a href={TATOEBA_URL(ex.id)} target="_blank" rel="noreferrer" aria-label="Voir la phrase sur Tatoeba" className="p-1 text-muted">
            <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </li>
  )
}

function capital(p: string, yes: boolean) {
  return yes ? p.charAt(0).toUpperCase() + p.slice(1) : p
}

/** Radical et composants de chaque caractère du mot */
function Composition({ w, onPart }: { w: Word; onPart: (part: string) => void }) {
  const list = [...new Set(w.hanzi)].map(charParts).filter((x) => x !== null)
  if (!list.length) return null
  return (
    <Block title="Composition" aside={<span className="text-[11px] font-normal text-muted">touchez un élément</span>}>
      <ul className="-my-1 divide-y divide-line">
        {list.map((c) => {
          const parts = c.components.length > 1 ? c.components : []
          return (
            <li key={c.char} className="py-2.5">
              <div className="flex items-start gap-3">
                <span className="han w-12 shrink-0 text-center text-4xl leading-tight">{c.char}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {parts.length ? (
                      parts.map((p, i) => (
                        <span key={i} className="inline-flex items-center gap-1.5">
                          {i > 0 && <span className="text-muted">+</span>}
                          <PartChip part={p} radical={p === c.radical} onClick={() => onPart(p)} />
                        </span>
                      ))
                    ) : (
                      <PartChip part={c.radical} radical onClick={() => onPart(c.radical)} />
                    )}
                  </div>
                  <p className="mt-1.5 text-sm leading-snug text-muted">{explain(c)}</p>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </Block>
  )
}

function PartChip({ part, radical, onClick }: { part: string; radical?: boolean; onClick: () => void }) {
  const n = partName(part)
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-2 py-1 text-left active:scale-95 ${radical ? 'border-accent bg-accent-soft' : 'border-line bg-paper'}`}
    >
      <span className="han text-2xl leading-none">{part}</span>
      <span className="text-xs leading-tight">
        {n.fr && <span className="block max-w-28 truncate">{n.fr}</span>}
        {radical && <span className="block text-[10px] font-semibold text-accent">radical</span>}
      </span>
    </button>
  )
}

function explain(c: NonNullable<ReturnType<typeof charParts>>): string {
  const name = (x: string) => {
    const n = partName(x)
    return n.fr ? `${x} (${n.fr})` : x
  }
  if (c.type === 's' && c.semantic && c.phonetic) {
    const py = partName(c.phonetic).pinyin
    return `${name(c.semantic)} donne le sens, ${c.phonetic}${py ? ` (${py})` : ''} donne le son.`
  }
  if (c.type === 'p') return 'Pictogramme : un dessin stylisé de ce qu’il représente.'
  if (c.type === 'i' && c.components.length > 1) return 'Idéogramme : le sens naît de l’association de ses éléments.'
  return `Radical : ${name(c.radical)}.`
}

/** Un composant : son nom et les caractères du vocabulaire qui le contiennent */
export function PartPage({ part, words, byId, onWord }: { part: string; words: Word[]; byId: Map<string, Word>; onWord: (w: Word) => void }) {
  const n = partName(part)
  const full = variantOf(part)
  const list = useMemo(() => charsWith(part), [part])
  // mot à ouvrir pour un caractère : le caractère seul, sinon le mot le plus courant qui le contient
  const wordFor = useMemo(() => {
    const m = new Map<string, Word>()
    for (const c of list) {
      const own = byId.get(c)
      if (own) m.set(c, own)
    }
    for (const x of [...words].sort((a, b) => a.freq - b.freq)) for (const c of x.hanzi) if (!m.has(c) && list.includes(c)) m.set(c, x)
    return m
  }, [list, words, byId])
  return (
    <>
      <section className="flex flex-col items-center pt-2 pb-5 text-center">
        <span className="mizige decor han flex h-32 w-32 items-center justify-center rounded-xl border border-line text-[5.5rem] leading-none shadow-sm">{part}</span>
        {n.pinyin && <p className="mt-3 text-2xl font-medium">{n.pinyin}</p>}
        {n.fr && <p className="text-lg">{n.fr}</p>}
        {full && <p className="mt-1 text-sm text-muted">forme abrégée de <span className="han text-lg text-ink">{full}</span></p>}
      </section>
      <Block title={`Dans ${list.length} caractère${list.length > 1 ? 's' : ''} du HSK`}>
        {list.length === 0 ? (
          <p className="py-2 text-sm text-muted">Aucun autre caractère du vocabulaire.</p>
        ) : (
          <CharGrid chars={list} wordFor={wordFor} onWord={onWord} />
        )}
      </Block>
    </>
  )
}

/** Grille de caractères ; chacun ouvre le mot correspondant */
export function CharGrid({ chars, wordFor, onWord }: { chars: string[]; wordFor: Map<string, Word>; onWord: (w: Word) => void }) {
  const sorted = [...chars].sort((a, b) => (wordFor.get(a)?.freq ?? 1e9) - (wordFor.get(b)?.freq ?? 1e9))
  return (
    <ul className="grid grid-cols-4 gap-2 pb-1">
      {sorted.map((c) => {
        const x = wordFor.get(c)
        const own = x?.hanzi === c
        return (
          <li key={c}>
            <button
              type="button"
              disabled={!x}
              onClick={() => x && onWord(x)}
              className="flex w-full flex-col items-center rounded-xl border border-line bg-paper px-1 py-1.5 active:scale-95"
            >
              <span className="han text-3xl leading-tight">{c}</span>
              <span className="w-full truncate text-center text-[11px] text-muted">{own ? x.fr[0] : x ? x.hanzi : ''}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** « Se compte avec 本 : 一本书 » pour les noms */
function MeasureLine({ w }: { w: Word }) {
  const list = classifiersOf(w.id)
  if (!list.length) return null
  const m = measure(list[0])
  return (
    <div className="mt-3 border-t border-line pt-3 text-sm">
      <span className="text-xs text-muted">Classificateur 量词</span>
      <p className="mt-0.5">
        <span className="han text-xl">一{list[0]}{w.hanzi}</span>
        {m && (
          <span className="text-muted">
            {' '}
            · {m.pinyin}, {m.usage}
          </span>
        )}
      </p>
      {list.length > 1 && (
        <p className="text-muted">
          Aussi : <span className="han text-ink">{list.slice(1).join('、')}</span>
        </p>
      )}
    </div>
  )
}
