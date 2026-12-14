/**
 * Bruitages de l'appli, synthétisés par le code (aucun fichier, aucun droit d'auteur).
 * Chaque son est calculé une fois en WAV puis joué comme la voix des mots (élément <audio>) :
 * contrairement à Web Audio, il est entendu même quand l'iPhone est en mode silencieux,
 * comme le reste de l'audio de l'appli. Désactivables dans les réglages (« Sons »).
 */

let enabled = true
export function setSoundsEnabled(on: boolean) {
  enabled = on
}

const RATE = 22050

/** Calcule un son : `fill` ajoute ses notes dans le tampon */
function render(seconds: number, fill: (buf: Float32Array) => void): string {
  const buf = new Float32Array(Math.ceil(seconds * RATE))
  fill(buf)
  // Normalisé assez fort pour un haut-parleur de téléphone
  let peak = 0
  for (const v of buf) peak = Math.max(peak, Math.abs(v))
  const k = peak ? 0.8 / peak : 0
  // WAV 16 bits mono
  const data = new DataView(new ArrayBuffer(44 + buf.length * 2))
  const str = (o: number, s: string) => [...s].forEach((c, i) => data.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF')
  data.setUint32(4, 36 + buf.length * 2, true)
  str(8, 'WAVEfmt ')
  data.setUint32(16, 16, true)
  data.setUint16(20, 1, true)
  data.setUint16(22, 1, true)
  data.setUint32(24, RATE, true)
  data.setUint32(28, RATE * 2, true)
  data.setUint16(32, 2, true)
  data.setUint16(34, 16, true)
  str(36, 'data')
  data.setUint32(40, buf.length * 2, true)
  buf.forEach((v, i) => data.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v * k)) * 32767, true))
  return URL.createObjectURL(new Blob([data], { type: 'audio/wav' }))
}

type Wave = 'sine' | 'triangle'
/** Ajoute une note (attaque courte, décroissance exponentielle) ; `glide` : fréquence d'arrivée */
function note(buf: Float32Array, freq: number, start: number, dur: number, vol = 1, wave: Wave = 'sine', glide?: number) {
  const s0 = Math.floor(start * RATE)
  const n = Math.floor(dur * RATE)
  let phase = 0
  for (let i = 0; i < n && s0 + i < buf.length; i++) {
    const t = i / RATE
    const f = glide ? freq * Math.pow(glide / freq, t / dur) : freq
    phase += (2 * Math.PI * f) / RATE
    const x = wave === 'sine' ? Math.sin(phase) : (2 / Math.PI) * Math.asin(Math.sin(phase))
    const env = Math.min(1, t / 0.008) * Math.exp((-5 * t) / dur)
    buf[s0 + i] += x * env * vol
  }
}
/** Clochette : fondamentale et harmonique douce */
function bell(buf: Float32Array, freq: number, start: number, dur = 0.35, vol = 1) {
  note(buf, freq, start, dur, vol)
  note(buf, freq * 2.01, start, dur * 0.6, vol * 0.3)
}
/** Souffle filtré (pinceau sur le papier) : bruit passé dans un passe-bande */
function brush(buf: Float32Array, start: number, dur: number, center: number, vol = 1) {
  const w = (2 * Math.PI * center) / RATE
  const alpha = Math.sin(w) / (2 * 1.2)
  const a0 = 1 + alpha
  const [b0, b2, a1, a2] = [alpha / a0, -alpha / a0, (-2 * Math.cos(w)) / a0, (1 - alpha) / a0]
  let [x1, x2, y1, y2] = [0, 0, 0, 0]
  const s0 = Math.floor(start * RATE)
  const n = Math.floor(dur * RATE)
  for (let i = 0; i < n && s0 + i < buf.length; i++) {
    const x = Math.random() * 2 - 1
    const y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2
    ;[x2, x1, y2, y1] = [x1, x, y1, y]
    buf[s0 + i] += y * (1 - i / n) * vol * 3
  }
}

// Gamme pentatonique (do ré mi sol la) : toujours harmonieux
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760]

const RECIPES: Record<string, () => string> = {
  correct: () =>
    render(0.55, (b) => {
      bell(b, 659.25, 0, 0.25)
      bell(b, 987.77, 0.09, 0.45)
    }),
  // Mauvaise réponse : grave mais assez aigu pour les petits haut-parleurs, avec harmoniques
  wrong: () =>
    render(0.5, (b) => {
      note(b, 392, 0, 0.18, 0.9, 'triangle')
      note(b, 311.13, 0.13, 0.32, 0.9, 'triangle', 277)
    }),
  strokeMiss: () => render(0.18, (b) => note(b, 330, 0, 0.16, 1, 'triangle', 220)),
  complete: () =>
    render(0.75, (b) => {
      ;[0, 2, 4, 5].forEach((k, i) => bell(b, PENTA[k], i * 0.07, 0.4))
    }),
  fanfare: () =>
    render(1.2, (b) => {
      ;[523.25, 659.25, 783.99].forEach((f, i) => bell(b, f, i * 0.1, 0.32))
      bell(b, 1046.5, 0.32, 0.8, 1.1)
      note(b, 523.25, 0.32, 0.8, 0.35, 'triangle')
    }),
}
for (let k = 0; k < PENTA.length; k++)
  RECIPES[`stroke${k}`] = () =>
    render(0.22, (b) => {
      brush(b, 0, 0.09, 2400, 0.6)
      note(b, PENTA[k], 0.01, 0.18, 0.7)
    })

const urls = new Map<string, string>()
function play(name: string) {
  if (!enabled || typeof window === 'undefined' || !('Audio' in window)) return
  try {
    let url = urls.get(name)
    if (!url) {
      url = RECIPES[name]()
      urls.set(name, url)
    }
    const a = new Audio(url)
    a.volume = 1
    void a.play().catch(() => {})
  } catch {
    /* audio indisponible */
  }
}

export const sfx = {
  correct: () => play('correct'),
  wrong: () => play('wrong'),
  answer(ok: boolean) {
    play(ok ? 'correct' : 'wrong')
  },
  /** Un trait bien tracé : coup de pinceau et note qui monte avec les traits */
  stroke: (index = 0) => play(`stroke${index % PENTA.length}`),
  strokeMiss: () => play('strokeMiss'),
  complete: () => play('complete'),
  fanfare: () => play('fanfare'),
}
