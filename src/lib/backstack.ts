/**
 * Pages superposées (fiches, pages annexes) et bouton « retour » du téléphone.
 * Chaque page ouverte ajoute une entrée d'historique ; « retour » ferme la page du dessus.
 * history.state.sheet = nombre de pages ouvertes à cette entrée.
 */
const stack: (() => void)[] = []

window.addEventListener('popstate', () => {
  const left = (history.state as { sheet?: number } | null)?.sheet ?? 0
  while (stack.length > left) stack.pop()?.()
})

/** Ajoute une entrée « retour » ; onBack est appelé quand l'utilisateur revient en arrière. */
export function pushBack(onBack: () => void) {
  stack.push(onBack)
  history.pushState({ sheet: stack.length }, '')
}

/** Ferme les n pages du dessus (comme n appuis sur « retour »). */
export function goBack(n = 1) {
  if (n > 0 && stack.length) history.go(-Math.min(n, stack.length))
}

/** Oublie les n pages du dessus sans appeler leur onBack (la page est quittée autrement) */
export function dropBack(n = 1) {
  const keep = Math.max(0, stack.length - n)
  stack.length = keep
  history.replaceState({ sheet: keep }, '')
}

/** Retire une entrée sans toucher à l'historique (page démontée autrement que par « retour ») */
export function forgetBack(onBack: () => void) {
  const i = stack.lastIndexOf(onBack)
  if (i >= 0) stack.splice(i, 1)
}
