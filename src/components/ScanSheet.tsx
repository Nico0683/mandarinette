import { Camera, Check, Copy, ImageIcon, Languages, LoaderCircle, ScanText, Volume2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { HskSystem, Script, Word } from '../data/vocab'
import { wordLevelLabel } from '../data/vocab'
import { loadPhoto, readText, type OcrLine } from '../lib/ocr'
import { segment, type Token } from '../lib/segment'
import { speak } from '../lib/speech'
import type { Deck } from '../lib/storage'
import { Han, Pinyin } from './Tones'
import { WordDetail } from './WordDetail'

interface Props {
  words: Word[]
  deck: Deck
  system: HskSystem
  script: Script
  onWrite: (hanzi: string) => void
  onClose: () => void
}

interface Line extends OcrLine {
  tokens: Token[]
}

type State =
  | { step: 'pick' }
  | { step: 'reading'; url: string; progress: number | null }
  | { step: 'done'; url: string; width: number; height: number; lines: Line[] }
  | { step: 'error'; url?: string; message: string }

const TRANSLATE = 'https://translate.google.com/?sl=zh-CN&tl=fr&op=translate&text='

/**
 * Scanner : photographier un texte chinois (menu, panneau, étiquette…) et obtenir
 * le pinyin et le sens de chaque mot. La lecture se fait sur l'appareil.
 */
export function ScanSheet({ words, deck, system, script, onWrite, onClose }: Props) {
  const [state, setState] = useState<State>({ step: 'pick' })
  const [active, setActive] = useState<number | null>(null)
  const [open, setOpen] = useState<Word | null>(null)
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)
  const lineRefs = useRef<(HTMLElement | null)[]>([])
  const urlRef = useRef<string | null>(null)

  // Bouton « retour » du téléphone : ferme le scanner
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })
  useEffect(() => {
    history.pushState({ scan: true }, '')
    const onPop = () => {
      if (!history.state?.scan && !history.state?.wordDetail) close.current()
    }
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    }
  }, [])
  const dismiss = () => (history.state?.scan ? history.back() : onClose())

  async function onFile(file: File | undefined) {
    if (!file) return
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    setActive(null)
    let url = ''
    try {
      const photo = await loadPhoto(file)
      url = photo.url
      urlRef.current = url
      setState({ step: 'reading', url, progress: null })
      const found = await readText(photo.image, (p) => setState((s) => (s.step === 'reading' ? { ...s, progress: p < 1 ? p : null } : s)))
      const lines = await Promise.all(found.map(async (l) => ({ ...l, tokens: await segment(l.text, words) })))
      setState({ step: 'done', url, width: photo.image.width, height: photo.image.height, lines })
    } catch (e) {
      console.error(e)
      setState({
        step: 'error',
        url: url || undefined,
        message: navigator.onLine
          ? 'La lecture a échoué. Réessayez avec une autre photo.'
          : 'Le lecteur n’a pas encore été téléchargé. Connectez-vous à Internet pour le premier scan.',
      })
    }
  }

  const pickButtons = (compact: boolean) => (
    <div className={`grid grid-cols-2 gap-2 ${compact ? '' : 'mt-5'}`}>
      <button
        type="button"
        onClick={() => camera.current?.click()}
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-accent py-3.5 font-semibold text-onfill"
      >
        <Camera size={20} /> {compact ? 'Nouvelle photo' : 'Prendre une photo'}
      </button>
      <button
        type="button"
        onClick={() => gallery.current?.click()}
        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3.5 font-semibold text-accent"
      >
        <ImageIcon size={20} /> Choisir une image
      </button>
    </div>
  )

  const select = (i: number) => {
    setActive(i)
    lineRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-center bg-black/50" onClick={dismiss}>
      <div
        role="dialog"
        aria-label="Scanner du chinois"
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up pt-safe flex h-full w-full max-w-md flex-col bg-paper"
      >
        <header className="flex shrink-0 items-center gap-2 px-4 py-2">
          <ScanText size={22} className="text-accent" />
          <h2 className="flex-1 font-display text-xl font-semibold">Scanner</h2>
          <button type="button" aria-label="Fermer" onClick={dismiss} className="rounded-full p-2 active:bg-line">
            <X size={22} />
          </button>
        </header>
        <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => void onFile(e.target.files?.[0]).finally(() => (e.target.value = ''))} />
        <input ref={gallery} type="file" accept="image/*" hidden onChange={(e) => void onFile(e.target.files?.[0]).finally(() => (e.target.value = ''))} />

        <div className="pb-safe flex-1 overflow-y-auto px-4 pb-6">
          {state.step === 'pick' && (
            <section className="mt-4 rounded-3xl border border-line bg-card p-5 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent">
                <ScanText size={32} />
              </div>
              <h3 className="mt-3 text-lg font-semibold">Traduire du chinois en photo</h3>
              <p className="mt-1 text-sm text-muted">
                Photographiez un menu, un panneau, une étiquette ou une page : chaque mot s’affiche avec son pinyin et son sens.
              </p>
              {pickButtons(false)}
              <ul className="mt-4 space-y-1 text-left text-xs text-muted">
                <li>• Texte bien éclairé, net et le plus droit possible.</li>
                <li>• La photo est lue sur votre téléphone : elle n’est envoyée nulle part.</li>
                <li>• Au premier scan, le lecteur se télécharge (environ 15 Mo), puis il marche hors connexion.</li>
              </ul>
            </section>
          )}

          {(state.step === 'reading' || state.step === 'done' || (state.step === 'error' && state.url)) && (
            <div className="relative mt-2 overflow-hidden rounded-2xl border border-line bg-card">
              <img src={state.url} alt="Photo à lire" className="block w-full" />
              {state.step === 'done' && (
                <svg viewBox={`0 0 ${state.width} ${state.height}`} className="absolute inset-0 h-full w-full">
                  {state.lines.map((l, i) => (
                    <rect
                      key={`w${i}`}
                      x={l.box[0]}
                      y={l.box[1]}
                      width={l.box[2]}
                      height={l.box[3]}
                      rx={Math.min(l.box[2], l.box[3]) * 0.15}
                      className="pointer-events-none fill-none stroke-white/90"
                      strokeWidth={Math.max(4, state.width / 150)}
                    />
                  ))}
                  {state.lines.map((l, i) => (
                    <rect
                      key={i}
                      x={l.box[0]}
                      y={l.box[1]}
                      width={l.box[2]}
                      height={l.box[3]}
                      rx={Math.min(l.box[2], l.box[3]) * 0.15}
                      onClick={() => select(i)}
                      className={`cursor-pointer ${i === active ? 'fill-accent/25 stroke-accent' : 'fill-accent/5 stroke-accent/70'}`}
                      strokeWidth={Math.max(2, state.width / 300)}
                    />
                  ))}
                </svg>
              )}
              {state.step === 'reading' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 text-white">
                  <LoaderCircle size={36} className="animate-spin" />
                  <span className="text-sm font-medium">
                    {state.progress != null ? `Téléchargement du lecteur… ${Math.round(state.progress * 100)} %` : 'Lecture du texte…'}
                  </span>
                </div>
              )}
            </div>
          )}

          {state.step === 'error' && (
            <div className="mt-4">
              <p className="mb-3 rounded-2xl bg-vermillon/10 px-4 py-3 text-sm text-vermillon">{state.message}</p>
              {pickButtons(true)}
            </div>
          )}

          {state.step === 'done' && (
            <>
              {state.lines.length ? (
                <p className="mt-3 text-sm text-muted">
                  {state.lines.length} ligne{state.lines.length > 1 ? 's' : ''} lue{state.lines.length > 1 ? 's' : ''}. Touchez un mot pour sa fiche.
                </p>
              ) : (
                <p className="mt-4 rounded-2xl bg-accent-soft px-4 py-3 text-sm text-accent">
                  Aucun texte chinois trouvé. Rapprochez-vous du texte, avec une bonne lumière, et tenez le téléphone bien droit.
                </p>
              )}
              <div className="mt-2 space-y-3">
                {state.lines.map((l, i) => (
                  <LineCard
                    key={i}
                    line={l}
                    active={i === active}
                    refEl={(el) => (lineRefs.current[i] = el)}
                    onFocus={() => setActive(i)}
                    onWord={setOpen}
                    system={system}
                  />
                ))}
              </div>
              <div className="mt-4">{pickButtons(true)}</div>
              {state.lines.some((l) => l.tokens.some((t) => t.auto)) && (
                <p className="mt-3 text-xs text-muted">* traduction automatique, à vérifier.</p>
              )}
            </>
          )}
        </div>
      </div>
      {open && <WordDetail word={open} words={words} deck={deck} system={system} script={script} onWrite={onWrite} onClose={() => setOpen(null)} />}
    </div>
  )
}

function LineCard({
  line,
  active,
  refEl,
  onFocus,
  onWord,
  system,
}: {
  line: Line
  active: boolean
  refEl: (el: HTMLElement | null) => void
  onFocus: () => void
  onWord: (w: Word) => void
  system: HskSystem
}) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(line.text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      /* presse-papiers indisponible */
    }
  }
  return (
    <section
      ref={refEl}
      onClick={onFocus}
      className={`rounded-3xl border bg-card p-3 transition ${active ? 'border-accent ring-2 ring-accent/30' : 'border-line'}`}
    >
      <div className="flex flex-wrap gap-x-1 gap-y-2">
        {line.tokens.map((t, i) =>
          t.han ? (
            <button
              key={i}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onFocus()
                if (t.word) onWord(t.word)
              }}
              className="flex max-w-[11rem] min-w-[2.5rem] flex-col items-center rounded-xl px-1.5 py-1 text-center active:bg-line"
            >
              <Pinyin p={t.pinyin ?? ''} han={t.text} className="text-xs leading-tight" />
              <Han text={t.text} p={t.pinyin ?? ''} className="han text-2xl leading-snug" />
              <span className="line-clamp-2 text-[11px] leading-tight text-muted">
                {t.fr?.[0] ?? '—'}
                {t.auto && '*'}
              </span>
              {t.word && !t.extra && <span className="mt-0.5 text-[9px] font-semibold text-accent">{wordLevelLabel(t.word, system)}</span>}
            </button>
          ) : (
            <span key={i} className="self-center px-0.5 text-lg text-muted">
              {t.text}
            </span>
          ),
        )}
      </div>
      <div className="mt-2 flex gap-1 border-t border-line pt-2 text-xs">
        <button type="button" onClick={() => speak(line.text)} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-accent active:bg-line">
          <Volume2 size={15} /> Écouter
        </button>
        <a
          href={TRANSLATE + encodeURIComponent(line.text)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-accent active:bg-line"
        >
          <Languages size={15} /> Traduire la phrase
        </a>
        <button type="button" onClick={() => void copy()} className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-muted active:bg-line">
          {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copié' : 'Copier'}
        </button>
      </div>
    </section>
  )
}
