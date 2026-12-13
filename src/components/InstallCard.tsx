import { Download, Share, SquarePlus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { canPrompt, isInstalled, isIos, onInstallChange, promptInstall } from '../lib/install'

const KEY = 'hanzi-fr:install-dismissed'

/** Invite à installer Mandarinette sur l'écran d'accueil (Android : bouton ; iPhone : marche à suivre). */
export function InstallCard() {
  const [, refresh] = useState(0)
  const [hidden, setHidden] = useState(() => isInstalled() || localStorage.getItem(KEY) === '1')
  useEffect(() => onInstallChange(() => refresh((n) => n + 1)), [])

  if (hidden || (!isIos && !canPrompt())) return null
  const close = () => {
    localStorage.setItem(KEY, '1')
    setHidden(true)
  }
  return (
    <section className="relative mt-4 rounded-3xl border border-line bg-card p-4">
      <button type="button" onClick={close} aria-label="Masquer" className="absolute top-3 right-3 text-muted">
        <X size={18} />
      </button>
      <p className="flex items-center gap-2 font-semibold">
        <Download size={18} className="text-accent" /> Installer Mandarinette
      </p>
      {isIos ? (
        <p className="mt-1 pr-4 text-sm text-muted">
          Dans Safari, touchez <Share size={14} className="inline align-[-2px] text-accent" /> <b>Partager</b>, puis{' '}
          <SquarePlus size={14} className="inline align-[-2px] text-accent" /> <b>Sur l’écran d’accueil</b>. L’appli s’ouvrira en plein écran,
          même sans connexion.
        </p>
      ) : (
        <>
          <p className="mt-1 pr-4 text-sm text-muted">Ajoutez l’appli à votre écran d’accueil : plein écran, et utilisable sans connexion.</p>
          <button
            type="button"
            onClick={() => void promptInstall().then((ok) => ok && setHidden(true))}
            className="mt-3 w-full rounded-2xl bg-accent py-3 font-semibold text-onfill"
          >
            Installer
          </button>
        </>
      )}
    </section>
  )
}
