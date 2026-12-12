import { useContext } from 'react'
import { ToneColorsContext } from '../lib/toneContext'
import { charTones, splitPinyin, TONE_CLASS } from '../lib/tones'

interface PinyinProps {
  p: string
  /** Caractères du mot : aide à découper le pinyin syllabe par syllabe */
  han?: string
  className?: string
  /** Sans couleurs de tons (ex. exercice sur les tons) */
  plain?: boolean
}

/** Pinyin coloré selon les tons (ou dans la couleur d'accent si désactivé). */
export function Pinyin({ p, han, className = '', plain }: PinyinProps) {
  const on = useContext(ToneColorsContext) && !plain
  const parts = on ? splitPinyin(p, han ? [...han].length : undefined) : null
  if (!parts) return <span className={`text-accent ${className}`}>{p}</span>
  return (
    <span className={className}>
      {parts.map((x, i) => (
        <span key={i} className={x.tone ? TONE_CLASS[x.tone] : undefined}>
          {x.text}
        </span>
      ))}
    </span>
  )
}

interface HanProps {
  /** Caractères à afficher (simplifiés ou traditionnels) */
  text: string
  /** Pinyin du mot, pour la couleur de chaque caractère */
  p: string
  className?: string
  plain?: boolean
}

/** Caractères colorés selon le ton de chaque syllabe. */
export function Han({ text, p, className, plain }: HanProps) {
  const on = useContext(ToneColorsContext) && !plain
  const tones = on ? charTones(text, p) : null
  if (!tones) return <span className={className}>{text}</span>
  return (
    <span className={className}>
      {[...text].map((c, i) => (
        <span key={i} className={TONE_CLASS[tones[i]]}>
          {c}
        </span>
      ))}
    </span>
  )
}
