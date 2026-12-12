import { Volume2 } from 'lucide-react'
import { speak, speechSupported } from '../lib/speech'

interface Props {
  text: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = { sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-14 w-14' }
const icons = { sm: 18, md: 22, lg: 28 }

export function AudioButton({ text, size = 'md', className = '' }: Props) {
  if (!speechSupported) return null
  return (
    <button
      type="button"
      aria-label={`Écouter ${text}`}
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
