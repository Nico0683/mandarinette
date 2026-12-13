/**
 * Mélodie de la voix (hauteur, en demi-tons) et comparaison avec le modèle, pour l'exercice oral.
 * Sans dépendance au navigateur : testable dans Node.
 */

export const HOP_S = 0.01 // une mesure toutes les 10 ms

/** Hauteur fondamentale d'une trame par l'algorithme YIN (0 si non voisé). */
function yin(x: Float32Array, start: number, w: number, sr: number, fmin: number, fmax: number): number {
  const tauMin = Math.floor(sr / fmax)
  const tauMax = Math.min(Math.floor(sr / fmin), w - 1)
  const d = new Float32Array(tauMax + 1)
  for (let tau = 1; tau <= tauMax; tau++) {
    let s = 0
    for (let i = 0; i < w - tauMax; i++) {
      const v = x[start + i] - x[start + i + tau]
      s += v * v
    }
    d[tau] = s
  }
  // différence cumulée normalisée
  let run = 0
  const cm = new Float32Array(tauMax + 1)
  cm[0] = 1
  for (let tau = 1; tau <= tauMax; tau++) {
    run += d[tau]
    cm[tau] = run ? (d[tau] * tau) / run : 1
  }
  let tau = tauMin
  for (; tau <= tauMax; tau++) {
    if (cm[tau] < 0.2) {
      while (tau + 1 <= tauMax && cm[tau + 1] < cm[tau]) tau++
      break
    }
  }
  if (tau > tauMax) {
    // pas de creux net : on garde le minimum global s'il reste plausible
    let best = tauMin
    for (let t = tauMin; t <= tauMax; t++) if (cm[t] < cm[best]) best = t
    if (cm[best] > 0.35) return 0
    tau = best
  }
  // interpolation parabolique
  const a = cm[tau - 1] ?? cm[tau]
  const b = cm[tau]
  const c = cm[tau + 1] ?? cm[tau]
  const shift = (a - c) / (2 * (a - 2 * b + c) || 1)
  return sr / (tau + (Math.abs(shift) < 1 ? shift : 0))
}

/** Rééchantillonne grossièrement (moyenne) vers ~16 kHz pour accélérer YIN. */
function downsample(x: Float32Array, sr: number): { x: Float32Array; sr: number } {
  const k = Math.max(1, Math.floor(sr / 16000))
  if (k === 1) return { x, sr }
  const out = new Float32Array(Math.floor(x.length / k))
  for (let i = 0; i < out.length; i++) {
    let s = 0
    for (let j = 0; j < k; j++) s += x[i * k + j]
    out[i] = s / k
  }
  return { x: out, sr: sr / k }
}

/**
 * Courbe de hauteur en Hz (0 = silence ou consonne), une valeur toutes les 10 ms.
 * Les trames trop faibles sont ignorées ; les sauts d'octave sont corrigés.
 */
export function pitchTrack(input: Float32Array, inputSr: number): number[] {
  const { x, sr } = downsample(input, inputSr)
  const hop = Math.round(sr * HOP_S)
  const w = Math.round(sr * 0.04)
  const n = Math.max(0, Math.floor((x.length - w) / hop))
  const rms: number[] = []
  for (let i = 0; i < n; i++) {
    let s = 0
    for (let j = 0; j < w; j++) s += x[i * hop + j] ** 2
    rms.push(Math.sqrt(s / w))
  }
  const peak = Math.max(1e-6, ...rms)
  const f: number[] = []
  for (let i = 0; i < n; i++) f.push(rms[i] > peak * 0.08 ? yin(x, i * hop, w, sr, 70, 500) : 0)
  // médiane des valeurs voisées : corrige les octaves et les valeurs isolées
  const voiced = f.filter((v) => v > 0).sort((a, b) => a - b)
  if (!voiced.length) return f
  const med = voiced[Math.floor(voiced.length / 2)]
  for (let i = 0; i < n; i++) {
    let v = f[i]
    if (!v) continue
    if (v > med * 1.8) v /= 2
    else if (v < med * 0.55) v *= 2
    f[i] = v > med * 2.2 || v < med * 0.45 ? 0 : v
  }
  // lissage médian sur 5 trames, et suppression des îlots voisés trop courts (< 40 ms)
  const sm = f.map((v, i) => {
    if (!v) return 0
    const win = f.slice(Math.max(0, i - 2), i + 3).filter((y) => y > 0).sort((a, b) => a - b)
    return win[Math.floor(win.length / 2)]
  })
  for (let i = 0; i < n; ) {
    if (!sm[i]) {
      i++
      continue
    }
    let j = i
    while (j < n && sm[j]) j++
    if (j - i < 4) for (let k = i; k < j; k++) sm[k] = 0
    i = j
  }
  return sm
}

/** Parties voisées consécutives : [début, fin) */
function runs(f: number[], gap = 3): [number, number][] {
  const out: [number, number][] = []
  let i = 0
  while (i < f.length) {
    if (!f[i]) {
      i++
      continue
    }
    let j = i
    let last = i
    while (j < f.length && (f[j] || j - last <= gap)) {
      if (f[j]) last = j
      j++
    }
    out.push([i, last + 1])
    i = j
  }
  return out
}

export interface Melody {
  /** Hauteur en demi-tons par rapport à la médiane de la voix (voisé seulement, dans l'ordre) */
  st: number[]
  /** Indice (dans st) du début de chaque syllabe */
  bounds: number[]
  /** Durée voisée en secondes */
  voiced: number
}

/** Mélodie d'un enregistrement découpée en `syllables` syllabes. */
export function melody(f: number[], syllables: number): Melody | null {
  const v = f.filter((x) => x > 0)
  if (v.length < 8) return null
  const sorted = [...v].sort((a, b) => a - b)
  const med = sorted[Math.floor(sorted.length / 2)]
  const st = v.map((x) => 12 * Math.log2(x / med))
  // Syllabes : d'après les parties voisées si leur nombre tombe juste, sinon à parts égales
  const r = runs(f)
  let bounds: number[]
  if (r.length === syllables) {
    bounds = []
    let acc = 0
    for (const [a, b] of r) {
      bounds.push(acc)
      acc += f.slice(a, b).filter((x) => x > 0).length
    }
  } else {
    bounds = Array.from({ length: syllables }, (_, i) => Math.round((i * st.length) / syllables))
  }
  return { st, bounds, voiced: v.length * HOP_S }
}

// ---------------------------------------------------------------------------
// Reconnaissance de la forme des tons, syllabe par syllabe

export type Shape = 'plat' | 'montant' | 'creusé' | 'descendant'

export interface SyllableShape {
  shape: Shape
  /** Variation fin − début, en demi-tons */
  rise: number
  /** Profondeur du creux (minimum sous le début et la fin) */
  dip: number
  /** Courbe de la syllabe (demi-tons, par rapport à toute la voix) */
  st: number[]
}

function avg(a: number[]) {
  return a.reduce((x, y) => x + y, 0) / Math.max(1, a.length)
}

/** Forme d'une syllabe à partir de sa courbe (en demi-tons). */
export function shapeOf(st: number[]): SyllableShape {
  const n = st.length
  const q = Math.max(1, Math.round(n / 4))
  const s = avg(st.slice(0, q))
  const e = avg(st.slice(n - q))
  const mid = st.slice(Math.floor(n * 0.2), Math.ceil(n * 0.85))
  const mn = mid.length ? Math.min(...mid) : Math.min(...st)
  const rise = e - s
  const dip = Math.min(s, e) - mn
  const shape: Shape = dip >= 2 ? 'creusé' : rise >= 1 ? 'montant' : rise <= -3 ? 'descendant' : 'plat'
  return { shape, rise, dip, st }
}

/**
 * Le ton attendu est-il reconnaissable dans cette courbe ?
 * Seuils réglés sur ~2 000 syllabes de la voix modèle (scripts : scratchpad ptest/tune.py).
 */
export function toneOk(tone: number, final: boolean, sh: SyllableShape): boolean {
  const { rise, dip } = sh
  switch (tone) {
    case 1:
      return rise > -6 && rise < 2.5 && dip < 2
    case 2:
      return rise >= 1
    case 3:
      // creusé ; en fin de mot la remontée peut dominer, ailleurs il reste bas et descend (« demi 3e ton »)
      return dip >= 2 || (final ? rise >= 1 : rise <= 1.5)
    case 4:
      return rise <= -3
    default:
      return true
  }
}

/** Ce qu'il faut entendre pour chaque ton */
export const TONE_HINT: Record<number, string> = {
  1: 'reste haut et plat',
  2: 'monte, comme une question',
  3: 'descend bas puis remonte',
  4: 'descend franchement',
  5: 'léger et court',
}

export const SHAPE_LABEL: Record<Shape, string> = {
  plat: 'reste plat',
  montant: 'monte',
  creusé: 'descend puis remonte',
  descendant: 'descend',
}

/** Tons réellement prononcés : 3+3 → 2+3, 不 et 一 devant un 4e ton → 2e ton, 一 devant 1/2/3 → 4e ton. */
export function spokenTones(chars: string[], tones: number[]): number[] {
  const t = [...tones]
  for (let i = 0; i < t.length - 1; i++) {
    if (t[i] === 3 && t[i + 1] === 3) t[i] = 2
    if ((chars[i] === '不' || chars[i] === '一') && tones[i + 1] === 4) t[i] = 2
    else if (chars[i] === '一' && [1, 2, 3].includes(tones[i + 1])) t[i] = 4
  }
  return t
}

export interface ToneCheck {
  syllables: { tone: number; shape: SyllableShape; ok: boolean }[]
  ok: boolean
}

/** Vérifie la forme des tons prononcés (mélodie découpée en autant de syllabes que de tons). */
export function checkTones(m: Melody, tones: number[]): ToneCheck {
  const syllables = tones.map((tone, i) => {
    const a = m.bounds[i]
    const b = i + 1 < m.bounds.length ? m.bounds[i + 1] : m.st.length
    const shape = shapeOf(m.st.slice(a, Math.max(b, a + 2)))
    return { tone, shape, ok: toneOk(tone, i === tones.length - 1, shape) }
  })
  return { syllables, ok: syllables.every((s) => s.ok) }
}
