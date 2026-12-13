/** Enregistrement du micro pour l'exercice oral (fonctionne aussi hors connexion, sur iPhone comme sur Android). */

export const recordSupported = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

export interface Recording {
  samples: Float32Array
  sampleRate: number
}

export interface RecorderHandle {
  /** Arrête l'enregistrement (le résultat arrive par onDone) */
  stop: () => void
}

interface Options {
  /** Durée maximale en secondes */
  maxSeconds: number
  /** Niveau du micro (0-1), pour l'animation */
  onLevel?: (level: number) => void
  onDone: (rec: Recording | null, error?: string) => void
}

type AudioCtx = typeof AudioContext

let shared: AudioContext | null = null

/**
 * Contexte audio partagé, créé et réveillé pendant le geste de l'élève
 * (obligatoire sur iPhone, sinon le micro reste muet). À appeler directement dans un onClick.
 */
export function audioContext(): AudioContext {
  if (!shared || shared.state === 'closed') {
    const Ctx: AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext: AudioCtx }).webkitAudioContext
    shared = new Ctx()
  }
  if (shared.state !== 'running') void shared.resume().catch(() => {})
  return shared
}

/** iPhone (iOS 16.4+) : en enregistrement le son part vers l'écouteur ; on remet le haut-parleur ensuite. */
function audioSession(type: 'play-and-record' | 'playback') {
  const s = (navigator as unknown as { audioSession?: { type: string } }).audioSession
  if (s) {
    try {
      s.type = type
    } catch {
      /* ignoré */
    }
  }
}

/**
 * Enregistre jusqu'à ce que l'élève se taise (≈ 0,7 s de silence après avoir parlé), ou jusqu'à maxSeconds.
 * Appeler audioContext() dans le geste avant (record le fait aussi, mais après un await ce serait trop tard).
 */
export async function record({ maxSeconds, onLevel, onDone }: Options): Promise<RecorderHandle> {
  const ctx = audioContext()
  audioSession('play-and-record')
  let stream: MediaStream
  try {
    // pas de traitement « appel téléphonique » : il baisse le volume et déforme la mélodie
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } })
  } catch (e) {
    audioSession('playback')
    const name = e instanceof DOMException ? e.name : ''
    onDone(
      null,
      name === 'NotAllowedError' || name === 'SecurityError'
        ? 'Le micro est refusé. Autorisez-le pour Mandarinette dans les réglages du navigateur ou du téléphone.'
        : name === 'NotFoundError'
          ? 'Aucun micro trouvé.'
          : 'Impossible d’ouvrir le micro.',
    )
    return { stop: () => {} }
  }
  await ctx.resume().catch(() => {})
  const src = ctx.createMediaStreamSource(stream)
  const proc = ctx.createScriptProcessor(2048, 1, 1)
  const mute = ctx.createGain()
  mute.gain.value = 0
  const chunks: Float32Array[] = []
  const sr = ctx.sampleRate
  let total = 0
  let noise = Infinity
  let peak = 0
  let spoke = false
  let silentFor = 0
  let finished = false

  const finish = () => {
    if (finished) return
    finished = true
    clearTimeout(maxTimer)
    clearTimeout(deadTimer)
    proc.onaudioprocess = null
    proc.disconnect()
    src.disconnect()
    mute.disconnect()
    stream.getTracks().forEach((t) => t.stop())
    audioSession('playback')
    const samples = new Float32Array(total)
    let o = 0
    for (const c of chunks) {
      samples.set(c, o)
      o += c.length
    }
    if (!total) onDone(null, 'Le micro ne renvoie aucun son. Fermez puis rouvrez l’appli, et vérifiez qu’il est autorisé.')
    else if (peak < 0.003) onDone(null, 'Je n’ai rien entendu. Parlez un peu plus fort, près du micro.')
    else onDone({ samples, sampleRate: sr })
  }
  // garde-fous : arrêt au bout du temps maximal, et micro qui ne renvoie rien
  const maxTimer = setTimeout(finish, (maxSeconds + 0.5) * 1000)
  const deadTimer = setTimeout(() => {
    if (!total) finish()
  }, 2500)

  proc.onaudioprocess = (ev) => {
    if (finished) return
    const x = new Float32Array(ev.inputBuffer.getChannelData(0))
    chunks.push(x)
    total += x.length
    let s = 0
    for (let i = 0; i < x.length; i++) s += x[i] * x[i]
    const rms = Math.sqrt(s / x.length)
    peak = Math.max(peak, rms)
    onLevel?.(Math.min(1, rms * 15))
    const dt = x.length / sr
    // bruit de fond : le passage le plus calme entendu jusqu'ici
    noise = Math.min(noise, rms)
    if (total / sr < 0.15) return
    const loud = rms > Math.max(0.01, Math.min(noise * 4, 0.05))
    if (loud) {
      spoke = true
      silentFor = 0
    } else if (spoke) silentFor += dt
    if ((spoke && silentFor > 0.8) || total / sr > maxSeconds) finish()
  }
  src.connect(proc)
  proc.connect(mute)
  mute.connect(ctx.destination)
  return { stop: finish }
}

/** Joue un enregistrement par le haut-parleur (Web Audio : fonctionne aussi juste après le micro sur iPhone). */
export function playRecording({ samples, sampleRate }: Recording) {
  const ctx = audioContext()
  audioSession('playback')
  let pk = 1e-3
  for (let i = 0; i < samples.length; i++) pk = Math.max(pk, Math.abs(samples[i]))
  const gain = Math.min(8, 0.9 / pk)
  const buf = ctx.createBuffer(1, samples.length, sampleRate)
  const ch = buf.getChannelData(0)
  for (let i = 0; i < samples.length; i++) ch[i] = samples[i] * gain
  const node = ctx.createBufferSource()
  node.buffer = buf
  node.connect(ctx.destination)
  node.start()
}

const decoded = new Map<string, Promise<AudioBuffer>>()

/** Joue un fichier audio par Web Audio ; renvoie false si impossible (fichier absent…). */
export async function playFile(url: string): Promise<boolean> {
  const ctx = audioContext()
  audioSession('playback')
  let p = decoded.get(url)
  if (!p) {
    p = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status))
        return r.arrayBuffer()
      })
      .then((b) => new Promise<AudioBuffer>((ok, ko) => ctx.decodeAudioData(b, ok, ko)))
    decoded.set(url, p)
  }
  try {
    const buf = await p
    const node = ctx.createBufferSource()
    node.buffer = buf
    node.connect(ctx.destination)
    node.start()
    return true
  } catch {
    decoded.delete(url)
    return false
  }
}

/** Ne garde que la partie parlée (avec une petite marge), pour l'analyse et la réécoute. */
export function trim(rec: Recording): Recording {
  const { samples: x, sampleRate: sr } = rec
  const win = Math.round(sr * 0.02)
  const e: number[] = []
  for (let i = 0; i + win <= x.length; i += win) {
    let s = 0
    for (let j = 0; j < win; j++) s += x[i + j] ** 2
    e.push(Math.sqrt(s / win))
  }
  const peak = Math.max(...e, 1e-6)
  const on = e.map((v) => v > peak * 0.1)
  const a = Math.max(0, on.indexOf(true) - 5)
  const b = Math.min(e.length, on.lastIndexOf(true) + 8)
  return { samples: x.slice(a * win, b * win), sampleRate: sr }
}
