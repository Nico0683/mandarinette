let cachedVoice: SpeechSynthesisVoice | null | undefined

function pickVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice) return cachedVoice
  const voices = window.speechSynthesis.getVoices()
  cachedVoice =
    voices.find((v) => v.lang === 'zh-CN') ??
    voices.find((v) => v.lang.replace('_', '-').toLowerCase().startsWith('zh-cn')) ??
    voices.find((v) => v.lang.toLowerCase().startsWith('zh')) ??
    null
  return cachedVoice
}

export const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

if (speechSupported) {
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    cachedVoice = undefined
  })
}

/** Fichiers audio enregistrés pour chaque mot du vocabulaire (public/audio/<mot>.mp3) */
const HAN_ONLY = /^[\u3400-\u9fff\uf900-\ufaff]{1,12}(~\d)?$/
const missing = new Set<string>()
let player: HTMLAudioElement | null = null

/** Lecture possible : fichiers audio ou, à défaut, synthèse du navigateur */
export const audioSupported = typeof window !== 'undefined' && ('Audio' in window || speechSupported)

/**
 * Prononce un mot chinois : le fichier audio du mot s'il existe,
 * sinon la synthèse vocale du navigateur (zh-CN).
 * `id` peut viser une autre lecture d'un polyphone, ex. « 行~2 ».
 */
export function speak(text: string, rate = 0.8) {
  if (speechSupported) window.speechSynthesis.cancel()
  player?.pause()
  if (!('Audio' in window)) return speakTts(text, rate)
  if (HAN_ONLY.test(text)) return play(`audio/${encodeURIComponent(text)}.mp3`, text.replace(/~\d$/, ''), rate)
  // Phrases enregistrées (voyage, grammaire) : fichier nommé d'après l'empreinte du texte
  const key = fnv(text.replace(/\s/g, ''))
  play(`phrases/${key}.mp3`, text, rate, rate < 0.7 ? 0.75 : 1)
}

/** Empreinte FNV-1a 32 bits (la même que le script d'enregistrement) */
function fnv(s: string) {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0)!, 16777619)
  return (h >>> 0).toString(16).padStart(8, '0')
}

/** Joue un fichier audio ; s'il n'existe pas, synthèse du navigateur */
function play(path: string, text: string, rate: number, speed = 1) {
  if (missing.has(path)) return speakTts(text, rate)
  const a = new Audio(`${import.meta.env.BASE_URL}${path}`)
  a.playbackRate = speed
  player = a
  let done = false
  const fallback = () => {
    if (done) return
    done = true
    missing.add(path)
    if (player === a) speakTts(text, rate)
  }
  a.addEventListener('error', fallback)
  a.play().catch((e: unknown) => {
    // lecture refusée par le navigateur (pas de geste) : rien à faire ; fichier absent : synthèse
    if (!(e instanceof DOMException && e.name === 'NotAllowedError')) fallback()
  })
}

function speakTts(text: string, rate: number) {
  if (!speechSupported) return
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'zh-CN'
  u.rate = rate
  const voice = pickVoice()
  if (voice) u.voice = voice
  synth.speak(u)
}
