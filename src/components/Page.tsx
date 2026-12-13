import { ArrowLeft } from 'lucide-react'
import { useBackClose } from '../lib/useBack'

interface Props {
  title: string
  zh?: string
  onClose: () => void
  /** Retour interne (sous-page) à la place de la fermeture */
  onBack?: () => void
  aside?: React.ReactNode
  children: React.ReactNode
}

/** Page annexe en plein écran, au-dessus des onglets ; « retour » la ferme. */
export function Page({ title, zh, onClose, onBack, aside, children }: Props) {
  const close = useBackClose(onClose)
  return (
    <div className="fixed inset-0 z-40 flex justify-center bg-black/50">
      <div role="dialog" aria-label={title} className="animate-slide-up pt-safe flex h-full w-full max-w-md flex-col bg-paper">
        <header className="flex shrink-0 items-center gap-2 border-b border-line bg-card/95 px-2 py-2">
          <button type="button" aria-label="Retour" onClick={onBack ?? close} className="rounded-full p-2 active:bg-line">
            <ArrowLeft size={22} />
          </button>
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          {zh && <span className="han text-muted">{zh}</span>}
          <span className="ml-auto">{aside}</span>
        </header>
        <div className="pb-safe flex-1 overflow-y-auto px-4 pt-3">{children}</div>
      </div>
    </div>
  )
}
