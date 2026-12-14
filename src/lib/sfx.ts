/**
 * Bruitages de l'appli, synthétisés à la volée (Web Audio) : aucun fichier, aucun droit d'auteur.
 * Désactivables dans les réglages (« Sons »).
 */

let ctx: AudioContext | null = null
let enabled = true

export function setSoundsEnabled(on: boolean) {
  enabled = on
}

function audio(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  try {
    ctx ??= new AC()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

/** Une note : forme d'onde, fréquence, début (s), durée (s), volume */
function tone(a: AudioContext, freq: number, start: number, dur: number, vol = 0.18, type: OscillatorType = 'sine', glideTo?: number) {
  const t = a.currentTime + start
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}

/** Note de clochette : fondamentale + harmonique douce */
function bell(a: AudioContext, freq: number, start: number, dur = 0.35, vol = 0.16) {
  tone(a, freq, start, dur, vol, 'sine')
  tone(a, freq * 2.01, start, dur * 0.6, vol * 0.25, 'sine')
}

/** Souffle filtré (pinceau sur le papier) */
function brush(a: AudioContext, start: number, dur: number, freq: number, vol = 0.12) {
  const t = a.currentTime + start
  const n = Math.floor(a.sampleRate * dur)
  const buf = a.createBuffer(1, n, a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n)
  const src = a.createBufferSource()
  src.buffer = buf
  const f = a.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = freq
  f.Q.value = 1.2
  const g = a.createGain()
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(a.destination)
  src.start(t)
}

// Gamme pentatonique (do ré mi sol la) : les sons restent toujours harmonieux
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760]

export const sfx = {
  /** Bonne réponse : deux notes montantes */
  correct() {
    const a = audio()
    if (!a) return
    bell(a, 659.25, 0, 0.22)
    bell(a, 987.77, 0.09, 0.4)
  },
  /** Mauvaise réponse : deux notes graves et douces qui descendent */
  wrong() {
    const a = audio()
    if (!a) return
    tone(a, 220, 0, 0.16, 0.12, 'triangle')
    tone(a, 174.61, 0.12, 0.28, 0.12, 'triangle', 155)
  },
  answer(ok: boolean) {
    if (ok) sfx.correct()
    else sfx.wrong()
  },
  /** Un trait bien tracé : coup de pinceau et petite note qui monte avec les traits */
  stroke(index = 0) {
    const a = audio()
    if (!a) return
    brush(a, 0, 0.09, 2400)
    tone(a, PENTA[index % PENTA.length], 0.01, 0.16, 0.07, 'sine')
  },
  /** Trait raté : petit son sourd */
  strokeMiss() {
    const a = audio()
    if (!a) return
    tone(a, 160, 0, 0.12, 0.1, 'sine', 110)
  },
  /** Caractère terminé : arpège scintillant */
  complete() {
    const a = audio()
    if (!a) return
    ;[0, 2, 4, 5].forEach((k, i) => bell(a, PENTA[k], i * 0.07, 0.35, 0.12))
  },
  /** Fin de série ou nouveau record : petite fanfare */
  fanfare() {
    const a = audio()
    if (!a) return
    ;[523.25, 659.25, 783.99].forEach((f, i) => bell(a, f, i * 0.1, 0.3, 0.13))
    bell(a, 1046.5, 0.32, 0.7, 0.15)
    tone(a, 523.25, 0.32, 0.7, 0.06, 'triangle')
  },
}
