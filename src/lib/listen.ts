// Reconnaissance vocale (Web Speech API) : Chrome/Edge (Android, ordinateur) et Safari (iOS 14.5+, macOS).
interface RecognitionResultList {
  length: number
  [i: number]: { length: number; [j: number]: { transcript: string } }
}
interface Recognition {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  onresult: ((e: { results: RecognitionResultList }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  abort(): void
}
type RecognitionCtor = new () => Recognition

const Ctor: RecognitionCtor | undefined =
  typeof window === 'undefined'
    ? undefined
    : ((window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor })
        .SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: RecognitionCtor }).webkitSpeechRecognition)

export const listenSupported = !!Ctor

export interface ListenHandle {
  stop: () => void
}

const ERRORS: Record<string, string> = {
  'not-allowed': "Le micro n'est pas autorisé. Autorisez-le dans les réglages du navigateur.",
  'service-not-allowed': "La reconnaissance vocale n'est pas autorisée ici.",
  'no-speech': "Je n'ai rien entendu. Réessayez en parlant un peu plus fort.",
  'audio-capture': 'Aucun micro trouvé.',
  network: 'La reconnaissance vocale demande une connexion internet.',
}

/** Écoute une phrase en chinois et renvoie les transcriptions possibles. */
export function listen(onResult: (alternatives: string[]) => void, onError: (message: string) => void, onEnd: () => void): ListenHandle {
  if (!Ctor) {
    onError("La reconnaissance vocale n'est pas disponible sur ce navigateur.")
    onEnd()
    return { stop: () => {} }
  }
  const r = new Ctor()
  r.lang = 'zh-CN'
  r.interimResults = false
  r.continuous = false
  r.maxAlternatives = 5
  r.onresult = (e) => {
    const alts: string[] = []
    for (let i = 0; i < e.results.length; i++)
      for (let j = 0; j < e.results[i].length; j++) alts.push(e.results[i][j].transcript)
    onResult(alts)
  }
  r.onerror = (e) => {
    if (e.error !== 'aborted') onError(ERRORS[e.error] ?? `Erreur de reconnaissance (${e.error}).`)
  }
  r.onend = () => onEnd()
  try {
    r.start()
  } catch {
    onError('Impossible de démarrer le micro.')
    onEnd()
  }
  return { stop: () => r.abort() }
}
