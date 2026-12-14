import { lazy, Suspense, type ComponentProps } from 'react'

// La fiche d'un mot utilise pinyin-pro (lourd) : chargée seulement à l'ouverture
const Detail = lazy(() => import('./WordDetail').then((m) => ({ default: m.WordDetail })))

export function WordDetail(props: ComponentProps<typeof Detail>) {
  return (
    <Suspense fallback={null}>
      <Detail {...props} />
    </Suspense>
  )
}
