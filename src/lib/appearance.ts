import type { Appearance } from './settings'

const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null

/** Applique le mode clair ou sombre (classe « dark » sur <html>, couleur de la barre du téléphone). */
export function applyAppearance(mode: Appearance) {
  const dark = mode === 'dark' || (mode === 'auto' && !!media?.matches)
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1b1916' : '#f28b24')
}

/** En mode automatique, suit les changements du téléphone ; renvoie la fonction de nettoyage. */
export function watchAppearance(mode: Appearance): () => void {
  applyAppearance(mode)
  if (mode !== 'auto' || !media) return () => {}
  const on = () => applyAppearance('auto')
  media.addEventListener('change', on)
  return () => media.removeEventListener('change', on)
}
