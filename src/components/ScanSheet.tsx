import { Camera, Check, Copy, ImageIcon, Languages, LoaderCircle, Pause, Play, ScanText, Video, Volume2, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { HskSystem, Script, Word } from '../data/vocab'
import { wordLevelLabel } from '../data/vocab'
import { frToZh, type FrToken } from '../lib/frzh'
import { grabFrame, loadPhoto, readText, type OcrLine } from '../lib/ocr'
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

type Line = (OcrLine & { lang: 'zh'; tokens: Token[] }) | (OcrLine & { lang: 'fr'; fr: FrToken[] })

interface Result {
  width: number
  height: number
  lines: Line[]
}

const TRANSLATE = (from: string, to: string, text: string) =>
  `https://translate.google.com/?sl=${from}&tl=${to}&op=translate&text=${encodeURIComponent(text)}`

const liveSupported = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Lignes lues → mots chinois (pinyin, sens) ou mots français (avec leur équivalent chinois) */
const build = (found: OcrLine[], words: Word[]): Promise<Line[]> =>
  Promise.all(
    found.map(async (l): Promise<Line> => (l.lang === 'fr' ? { ...l, lang: 'fr', fr: frToZh(l.text, words) } : { ...l, lang: 'zh', tokens: await segment(l.text, words) })),
  )

/**
 * Scanner : caméra en direct (ou photo) sur un texte chinois ou français.
 * Chinois → pinyin et sens de chaque mot ; français → mot chinois de chaque mot.
 * La lecture se fait sur l'appareil : rien n'est envoyé.
 */
export function ScanSheet({ words, deck, system, script, onWrite, onClose }: Props) {
  const [mode, setMode] = useState<'live' | 'photo'>(liveSupported ? 'live' : 'photo')
  const [camError, setCamError] = useState<string | null>(null)
  const [frozen, setFrozen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [photo, setPhoto] = useState<string | null>(null)
  const [videoSize, setVideoSize] = useState<[number, number] | null>(null)
  const [active, setActive] = useState<number | null>(null)
  const [open, setOpen] = useState<Word | null>(null)

  const video = useRef<HTMLVideoElement>(null)
  const still = useRef<HTMLCanvasElement>(null)
  const lastFrame = useRef<ImageData | null>(null)
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)
  const lineRefs = useRef<(HTMLElement | null)[]>([])
  const paused = useRef(false)
  useEffect(() => {
    paused.current = frozen || !!open
  }, [frozen, open])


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
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  useEffect(() => () => void (photo && URL.revokeObjectURL(photo)), [photo])
  const dismiss = () => (history.state?.scan ? history.back() : onClose())

  // Caméra en direct : on lit une image dès que la précédente est traitée
  useEffect(() => {
    if (mode !== 'live') return
    let stop = false
    let stream: MediaStream | null = null
    let empty = 0
    const run = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        })
      } catch (e) {
        const name = e instanceof DOMException ? e.name : ''
        setCamError(
          name === 'NotAllowedError' || name === 'SecurityError'
            ? 'L’appareil photo est refusé. Autorisez-le dans les réglages du navigateur, ou utilisez une photo.'
            : 'Impossible d’ouvrir l’appareil photo. Vous pouvez utiliser une photo.',
        )
        setMode('photo')
        return
      }
      if (stop) return stream.getTracks().forEach((t) => t.stop())
      const v = video.current
      if (!v) return
      v.srcObject = stream
      await v.play().catch(() => {})
      while (!stop) {
        if (paused.current || document.hidden || !v.videoWidth) {
          await sleep(250)
          continue
        }
        setVideoSize((s) => (s && s[0] === v.videoWidth && s[1] === v.videoHeight ? s : [v.videoWidth, v.videoHeight]))
        const img = grabFrame(v, 1280)
        if (!img) {
          await sleep(250)
          continue
        }
        setBusy(true)
        try {
          const found = await readText(img, (p) => setProgress(p < 1 ? p : null), 736)
          const lines = await build(found, words)
          if (stop) break
          setError(null)
          // on garde l'affichage si une seule image ne donne rien (mouvement, flou)
          if (lines.length || ++empty >= 3) {
            if (lines.length) empty = 0
            lastFrame.current = img
            setResult({ width: img.width, height: img.height, lines })
          }
        } catch (e) {
          console.error(e)
          setError(navigator.onLine ? 'La lecture a échoué. Nouvel essai…' : 'Le lecteur doit être téléchargé une première fois : connectez-vous à Internet.')
          await sleep(2000)
        } finally {
          setBusy(false)
        }
        await sleep(200)
      }
    }
    void run()
    return () => {
      stop = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [mode, words])

  // Figer : on montre l'image exacte qui a été lue, pour que les cadres tombent juste
  useEffect(() => {
    const c = still.current
    if (frozen && c && lastFrame.current) {
      c.width = lastFrame.current.width
      c.height = lastFrame.current.height
      c.getContext('2d')?.putImageData(lastFrame.current, 0, 0)
    }
    if (frozen) video.current?.pause()
    else void video.current?.play().catch(() => {})
  }, [frozen])

  async function onFile(file: File | undefined) {
    if (!file) return
    setMode('photo')
    setFrozen(false)
    setActive(null)
    setResult(null)
    setError(null)
    try {
      const p = await loadPhoto(file)
      setPhoto(p.url)
      setBusy(true)
      const found = await readText(p.image, (v) => setProgress(v < 1 ? v : null))
      setResult({ width: p.image.width, height: p.image.height, lines: await build(found, words) })
    } catch (e) {
      console.error(e)
      setError(navigator.onLine ? 'La lecture a échoué. Réessayez avec une autre photo.' : 'Le lecteur doit être téléchargé une première fois : connectez-vous à Internet.')
    } finally {
      setBusy(false)
      setProgress(null)
    }
  }

  const select = (i: number) => {
    setActive(i)
    if (mode === 'live') setFrozen(true)
    lineRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const live = mode === 'live'
  const size: [number, number] | null = live ? videoSize : result ? [result.width, result.height] : null
  const ratio = size ? size[0] / size[1] : 3 / 4
  const lines = result?.lines ?? []
  const showViewer = live || photo

  return (
    <div className="fixed inset-0 z-40 flex justify-center bg-black/50" onClick={dismiss}>
      <div
        role="dialog"
        aria-label="Scanner"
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
          {!showViewer && (
            <section className="mt-4 rounded-3xl border border-line bg-card p-5 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent">
                <ScanText size={32} />
              </div>
              <h3 className="mt-3 text-lg font-semibold">Traduire en photo</h3>
              <p className="mt-1 text-sm text-muted">Chinois → pinyin et sens de chaque mot. Français → mots en chinois.</p>
              {camError && <p className="mt-3 rounded-2xl bg-vermillon/10 px-3 py-2 text-sm text-vermillon">{camError}</p>}
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => camera.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-accent py-3.5 font-semibold text-onfill">
                  <Camera size={20} /> Prendre une photo
                </button>
                <button type="button" onClick={() => gallery.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3.5 font-semibold text-accent">
                  <ImageIcon size={20} /> Choisir une image
                </button>
              </div>
            </section>
          )}

          {showViewer && (
            <div
              className="relative mx-auto mt-1 w-full overflow-hidden rounded-2xl border border-line bg-black"
              style={{ aspectRatio: `${ratio}`, maxWidth: `calc(48vh * ${ratio})` }}
            >
              {live ? (
                <>
                  <video ref={video} playsInline muted autoPlay className="absolute inset-0 h-full w-full object-cover" />
                  <canvas ref={still} className={`absolute inset-0 h-full w-full ${frozen ? '' : 'hidden'}`} />
                </>
              ) : (
                photo && <img src={photo} alt="Photo à lire" className="absolute inset-0 h-full w-full object-contain" />
              )}
              {result && (
                <svg viewBox={`0 0 ${result.width} ${result.height}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                  {lines.map((l, i) => (
                    <g key={i} onClick={() => select(i)} className="cursor-pointer">
                      <rect
                        x={l.box[0]}
                        y={l.box[1]}
                        width={l.box[2]}
                        height={l.box[3]}
                        rx={Math.min(l.box[2], l.box[3]) * 0.15}
                        className="fill-none stroke-white/90"
                        strokeWidth={Math.max(4, result.width / 150)}
                      />
                      <rect
                        x={l.box[0]}
                        y={l.box[1]}
                        width={l.box[2]}
                        height={l.box[3]}
                        rx={Math.min(l.box[2], l.box[3]) * 0.15}
                        className={i === active ? 'fill-accent/30 stroke-accent' : 'fill-accent/5 stroke-accent'}
                        strokeWidth={Math.max(2, result.width / 300)}
                      />
                    </g>
                  ))}
                </svg>
              )}
              {(progress != null || (busy && !live)) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/45 text-white">
                  <LoaderCircle size={36} className="animate-spin" />
                  <span className="px-4 text-center text-sm font-medium">
                    {progress != null ? `Préparation du lecteur (une seule fois)… ${Math.round(progress * 100)} %` : 'Lecture du texte…'}
                  </span>
                </div>
              )}
              {live && busy && progress == null && !frozen && (
                <span className="absolute top-2 right-2 rounded-full bg-black/50 p-1.5 text-white">
                  <LoaderCircle size={16} className="animate-spin" />
                </span>
              )}
            </div>
          )}

          {showViewer && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              {live ? (
                <button
                  type="button"
                  onClick={() => setFrozen((f) => !f)}
                  className={`inline-flex items-center justify-center gap-2 rounded-2xl py-3 font-semibold ${frozen ? 'bg-accent text-onfill' : 'border border-line bg-card text-accent'}`}
                >
                  {frozen ? <Play size={18} /> : <Pause size={18} />} {frozen ? 'Reprendre' : 'Figer'}
                </button>
              ) : liveSupported ? (
                <button
                  type="button"
                  onClick={() => {
                    setResult(null)
                    setPhoto(null)
                    setActive(null)
                    setCamError(null)
                    setMode('live')
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-accent py-3 font-semibold text-onfill"
                >
                  <Video size={18} /> Caméra en direct
                </button>
              ) : (
                <button type="button" onClick={() => camera.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-accent py-3 font-semibold text-onfill">
                  <Camera size={18} /> Nouvelle photo
                </button>
              )}
              <button type="button" onClick={() => gallery.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3 font-semibold text-accent">
                <ImageIcon size={18} /> Une image
              </button>
            </div>
          )}

          {error && <p className="mt-3 rounded-2xl bg-vermillon/10 px-4 py-3 text-sm text-vermillon">{error}</p>}

          {showViewer && (
            <p className="mt-3 text-sm text-muted">
              {lines.length
                ? live && !frozen
                  ? 'Touchez « Figer » (ou un cadre) pour lire tranquillement.'
                  : 'Touchez un mot pour sa fiche.'
                : live
                  ? 'Visez un texte chinois ou français, net et bien éclairé.'
                  : result
                    ? 'Aucun texte trouvé. Rapprochez-vous du texte, avec une bonne lumière, le téléphone bien droit.'
                    : ''}
            </p>
          )}

          <div className="mt-2 space-y-3">
            {lines.map((l, i) =>
              l.lang === 'zh' ? (
                <ZhCard key={i} line={l} active={i === active} refEl={(el) => (lineRefs.current[i] = el)} onFocus={() => setActive(i)} onWord={setOpen} system={system} />
              ) : (
                <FrCard key={i} line={l} active={i === active} refEl={(el) => (lineRefs.current[i] = el)} onFocus={() => setActive(i)} onWord={setOpen} />
              ),
            )}
          </div>
          {lines.some((l) => l.lang === 'zh' && l.tokens.some((t) => t.auto)) && <p className="mt-3 text-xs text-muted">* traduction automatique, à vérifier.</p>}
          <p className="mt-4 text-center text-[11px] text-muted">Lecture sur votre téléphone : l’image n’est envoyée nulle part.</p>
        </div>
      </div>
      {open && <WordDetail word={open} words={words} deck={deck} system={system} script={script} onWrite={onWrite} onClose={() => setOpen(null)} />}
    </div>
  )
}

interface CardProps<L> {
  line: L
  active: boolean
  refEl: (el: HTMLElement | null) => void
  onFocus: () => void
  onWord: (w: Word) => void
}

function CardShell({ active, refEl, onFocus, children, actions }: Omit<CardProps<unknown>, 'line' | 'onWord'> & { children: ReactNode; actions: ReactNode }) {
  return (
    <section ref={refEl} onClick={onFocus} className={`rounded-3xl border bg-card p-3 transition ${active ? 'border-accent ring-2 ring-accent/30' : 'border-line'}`}>
      <div className="flex flex-wrap gap-x-1 gap-y-2">{children}</div>
      <div className="mt-2 flex gap-1 border-t border-line pt-2 text-xs">{actions}</div>
    </section>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      /* presse-papiers indisponible */
    }
  }
  return (
    <button type="button" onClick={() => void copy()} className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-muted active:bg-line">
      {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copié' : 'Copier'}
    </button>
  )
}

const actionClass = 'inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-accent active:bg-line'

/** Ligne en chinois : pinyin et sens de chaque mot */
function ZhCard({ line, onWord, system, ...rest }: CardProps<Extract<Line, { lang: 'zh' }>> & { system: HskSystem }) {
  return (
    <CardShell
      {...rest}
      actions={
        <>
          <button type="button" onClick={() => speak(line.text)} className={actionClass}>
            <Volume2 size={15} /> Écouter
          </button>
          <a href={TRANSLATE('zh-CN', 'fr', line.text)} target="_blank" rel="noopener noreferrer" className={actionClass}>
            <Languages size={15} /> Traduire la phrase
          </a>
          <CopyButton text={line.text} />
        </>
      }
    >
      {line.tokens.map((t, i) =>
        t.han ? (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              rest.onFocus()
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
    </CardShell>
  )
}

/** Ligne en français : mot chinois proposé pour chaque mot */
function FrCard({ line, onWord, ...rest }: CardProps<Extract<Line, { lang: 'fr' }>>) {
  const zh = line.fr.map((t) => t.word?.hanzi ?? '').join('')
  return (
    <CardShell
      {...rest}
      actions={
        <>
          {zh && (
            <button type="button" onClick={() => speak(zh)} className={actionClass}>
              <Volume2 size={15} /> Écouter
            </button>
          )}
          <a href={TRANSLATE('fr', 'zh-CN', line.text)} target="_blank" rel="noopener noreferrer" className={actionClass}>
            <Languages size={15} /> Traduire en chinois
          </a>
          <CopyButton text={zh || line.text} />
        </>
      }
    >
      {line.fr.map((t, i) =>
        t.word ? (
          <button
            key={i}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              rest.onFocus()
              onWord(t.word!)
            }}
            className="flex max-w-[11rem] min-w-[2.5rem] flex-col items-center rounded-xl px-1.5 py-1 text-center active:bg-line"
          >
            <span className="text-[13px] leading-tight font-medium">{t.text}</span>
            <Han text={t.word.hanzi} p={t.word.pinyin} className="han text-2xl leading-snug" />
            <Pinyin p={t.word.pinyin} han={t.word.hanzi} className="text-xs leading-tight" />
          </button>
        ) : (
          <span key={i} className={`self-start px-1 pt-1 text-[13px] ${t.stop ? 'text-muted' : 'font-medium'}`}>
            {t.text}
            {!t.stop && <span className="block text-center text-[11px] text-muted">—</span>}
          </span>
        ),
      )}
    </CardShell>
  )
}
