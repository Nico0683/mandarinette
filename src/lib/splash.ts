/** Durée minimale d'affichage de l'écran d'ouverture, pour laisser l'animation se jouer */
const MIN_MS = 1800

let done = false

/** Fait disparaître l'écran d'ouverture (index.html) en fondu. */
export function hideSplash() {
  if (done) return
  done = true
  const el = document.getElementById('splash')
  if (!el) return
  const wait = Math.max(0, MIN_MS - performance.now())
  setTimeout(() => {
    el.classList.add('hide')
    setTimeout(() => el.remove(), 500)
  }, wait)
}
