import { useEffect, useRef } from 'react'
import { forgetBack, goBack, pushBack } from './backstack'

/** Page superposée : « retour » du téléphone la ferme. Renvoie la fonction à appeler pour la fermer. */
export function useBackClose(onClose: () => void): () => void {
  const ref = useRef(onClose)
  useEffect(() => {
    ref.current = onClose
  })
  useEffect(() => {
    const h = () => ref.current()
    pushBack(h)
    return () => forgetBack(h)
  }, [])
  return () => goBack()
}
