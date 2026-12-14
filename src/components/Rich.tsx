/** Texte avec « {汉字|pīnyīn} » : les caractères suivis de leur pinyin entre parenthèses */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\{([^|{}]+)\|([^{}]*)\}/)
  return (
    <>
      {parts.map((p, i) =>
        i % 3 === 0 ? (
          p
        ) : i % 3 === 1 ? (
          <span key={i} className="han whitespace-nowrap">
            {p}
          </span>
        ) : (
          <span key={i} className="text-[0.92em] whitespace-nowrap opacity-65">
            {' '}
            ({p})
          </span>
        ),
      )}
    </>
  )
}
