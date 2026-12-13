/** Installation de l'appli sur l'écran d'accueil (sans passer par un store) et partage du lien. */

export const APP_URL = 'https://nico0683.github.io/mandarinette/'

interface InstallPrompt extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPrompt | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((f) => f())

if (typeof window !== 'undefined') {
  // Android / Chrome / Edge : le navigateur propose l'installation, on garde l'invitation pour notre bouton
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallPrompt
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
}

export function onInstallChange(f: () => void) {
  listeners.add(f)
  return () => void listeners.delete(f)
}

/** Déjà ouverte comme une appli (depuis l'écran d'accueil) */
export function isInstalled() {
  return matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true
}

export const isIos = typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

export const canPrompt = () => !!deferred

export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false
  const d = deferred
  deferred = null
  await d.prompt()
  const { outcome } = await d.userChoice
  notify()
  return outcome === 'accepted'
}

/** Partage du lien (menu de partage du téléphone, sinon copie) ; renvoie 'copied' si le lien a été copié */
export async function shareApp(): Promise<'shared' | 'copied' | 'failed'> {
  const data = { title: 'Mandarinette', text: 'Apprendre le chinois depuis le français, gratuitement 🍊', url: APP_URL }
  if (navigator.share) {
    try {
      await navigator.share(data)
      return 'shared'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'shared'
    }
  }
  try {
    await navigator.clipboard.writeText(APP_URL)
    return 'copied'
  } catch {
    return 'failed'
  }
}
