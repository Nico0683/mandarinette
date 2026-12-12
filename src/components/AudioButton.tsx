import { Volume2 } from 'lucide-react'
import { audioSupported, speak } from '../lib/speech'

interface Props {
  text: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  className?: string
  /** Texte lu par les lecteurs d'écran, si différent de `text` */
  label?: string
}

const sizes = { xs: 'h-7 w-7', sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-14 w-14' }
const icons = { xs: 15, sm: 18, md: 22, lg: 28 }

export function AudioButton({ text, size = 'md', className = '', label }: Props) {
  if (!audioSupported) return null
  return (
    <button
      type="button"
      aria-label={`Écouter ${label ?? text}`}
      onClick={(e) => {
        e.stopPropagation()
        speak(text)
      }}
      className={`${sizes[size]} inline-flex shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent transition active:scale-90 ${className}`}
    >
      <Volume2 size={icons[size]} />
    </button>
  )
}
