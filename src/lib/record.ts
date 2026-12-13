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

/**
 * Enregistre jusqu'à ce que l'élève se taise (≈ 0,7 s de silence après avoir parlé), ou jusqu'à maxSeconds.
 */
export async function record({ maxSeconds, onLevel, onDone }: Options): Promise<RecorderHandle> {
  let stream: MediaStream
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
  } catch (e) {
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
  const Ctx: AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext: AudioCtx }).webkitAudioContext
  const ctx = new Ctx()
  await ctx.resume().catch(() => {})
  const src = ctx.createMediaStreamSource(stream)
  const proc = ctx.createScriptProcessor(2048, 1, 1)
  const chunks: Float32Array[] = []
  const sr = ctx.sampleRate
  let total = 0
  let noise = 0
  let noiseFrames = 0
  let spoke = false
  let silentFor = 0
  let finished = false

  const finish = () => {
    if (finished) return
    finished = true
    proc.disconnect()
    src.disconnect()
    stream.getTracks().forEach((t) => t.stop())
    void ctx.close().catch(() => {})
    const samples = new Float32Array(total)
    let o = 0
    for (const c of chunks) {
      samples.set(c, o)
      o += c.length
    }
    onDone(spoke ? { samples, sampleRate: sr } : null, spoke ? undefined : 'Je n’ai rien entendu. Parlez un peu plus fort, près du micro.')
  }

  proc.onaudioprocess = (ev) => {
    if (finished) return
    const x = new Float32Array(ev.inputBuffer.getChannelData(0))
    chunks.push(x)
    total += x.length
    let s = 0
    for (let i = 0; i < x.length; i++) s += x[i] * x[i]
    const rms = Math.sqrt(s / x.length)
    onLevel?.(Math.min(1, rms * 12))
    const dt = x.length / sr
    // bruit de fond estimé sur les 0,25 premières secondes
    if (total / sr < 0.25) {
      noise = (noise * noiseFrames + rms) / ++noiseFrames
      return
    }
    const loud = rms > Math.max(0.012, noise * 3)
    if (loud) {
      spoke = true
      silentFor = 0
    } else if (spoke) silentFor += dt
    if ((spoke && silentFor > 0.7) || total / sr > maxSeconds) finish()
  }
  src.connect(proc)
  proc.connect(ctx.destination)
  return { stop: finish }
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

/** Fichier WAV (pour réécouter sa voix) */
export function toWavUrl({ samples, sampleRate }: Recording): string {
  const buf = new ArrayBuffer(44 + samples.length * 2)
  const v = new DataView(buf)
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF')
  v.setUint32(4, 36 + samples.length * 2, true)
  str(8, 'WAVE')
  str(12, 'fmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, sampleRate, true)
  v.setUint32(28, sampleRate * 2, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  str(36, 'data')
  v.setUint32(40, samples.length * 2, true)
  let peak = 1e-3
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]))
  const gain = Math.min(4, 0.9 / peak) // un peu plus fort si la voix est faible
  for (let i = 0; i < samples.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i] * gain)) * 0x7fff, true)
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))
}
