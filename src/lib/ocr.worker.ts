/// <reference lib="webworker" />
/**
 * Lecture du chinois sur une image (PaddleOCR PP-OCRv4 via ONNX Runtime Web), dans un worker
 * pour ne pas bloquer l'interface. Tout se passe sur l'appareil : l'image n'est envoyée nulle part.
 */
import * as ort from 'onnxruntime-web/wasm'

export interface OcrLine {
  /** Rectangle dans l'image : x, y, largeur, hauteur */
  box: [number, number, number, number]
  text: string
  /** Confiance moyenne (0-1) */
  conf: number
  /** Chinois, ou texte en lettres latines (français) */
  lang: 'zh' | 'fr'
}

export type OcrRequest = { id: number; base: string; data: Uint8ClampedArray; width: number; height: number; maxSide: number }
export type OcrMessage =
  | { id: number; type: 'progress'; value: number }
  | { id: number; type: 'done'; lines: OcrLine[] }
  | { id: number; type: 'error'; message: string }

interface Engine {
  det: ort.InferenceSession
  rec: ort.InferenceSession
  keys: string[]
}

let engine: Promise<Engine> | null = null

/** Téléchargement avec progression (tailles approximatives si le serveur ne les donne pas) */
async function download(url: string, expected: number, onBytes: (n: number) => void): Promise<Uint8Array> {
  const r = await fetch(url)
  if (!r.ok || !r.body) throw new Error(`HTTP ${r.status}`)
  const total = Number(r.headers.get('content-length')) || expected
  const reader = r.body.getReader()
  const parts: Uint8Array[] = []
  let got = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(value)
    got += value.length
    onBytes(Math.min(got, total))
  }
  const out = new Uint8Array(got)
  let o = 0
  for (const p of parts) {
    out.set(p, o)
    o += p.length
  }
  return out
}

function load(base: string, progress: (v: number) => void): Promise<Engine> {
  engine ??= (async () => {
    ort.env.wasm.numThreads = 1
    const sizes = { det: 4_745_517, rec: 7_825_505 }
    const got = { det: 0, rec: 0 }
    const tick = () => progress(((got.det + got.rec) / (sizes.det + sizes.rec)) * 0.9)
    const [det, rec, keys] = await Promise.all([
      download(`${base}ocr/det.onnx`, sizes.det, (n) => ((got.det = n), tick())),
      download(`${base}ocr/rec.onnx`, sizes.rec, (n) => ((got.rec = n), tick())),
      fetch(`${base}ocr/keys.txt`).then((r) => r.text()),
    ])
    const opts: ort.InferenceSession.SessionOptions = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }
    const out = {
      det: await ort.InferenceSession.create(det, opts),
      rec: await ort.InferenceSession.create(rec, opts),
      keys: ['', ...keys.split('\n').filter((k, i, a) => i < a.length - 1 || k), ' '],
    }
    progress(1)
    return out
  })().catch((e) => {
    engine = null
    throw e
  })
  return engine
}

interface Img {
  data: Uint8ClampedArray
  width: number
  height: number
}

/** Valeur d'un canal (bilinéaire) */
function sample(img: Img, x: number, y: number, c: number): number {
  const x0 = Math.max(0, Math.min(img.width - 1, Math.floor(x)))
  const y0 = Math.max(0, Math.min(img.height - 1, Math.floor(y)))
  const x1 = Math.min(img.width - 1, x0 + 1)
  const y1 = Math.min(img.height - 1, y0 + 1)
  const fx = Math.max(0, Math.min(1, x - x0))
  const fy = Math.max(0, Math.min(1, y - y0))
  const d = img.data
  const w = img.width
  const a = d[(y0 * w + x0) * 4 + c]
  const b = d[(y0 * w + x1) * 4 + c]
  const e = d[(y1 * w + x0) * 4 + c]
  const f = d[(y1 * w + x1) * 4 + c]
  return (a * (1 - fx) + b * fx) * (1 - fy) + (e * (1 - fx) + f * fx) * fy
}

/** Détection des lignes de texte : carte de probabilité puis composantes connexes */
async function detect(e: Engine, img: Img, maxSide: number): Promise<Box[]> {
  const s = Math.min(1, maxSide / Math.max(img.width, img.height))
  const W = Math.max(32, Math.round((img.width * s) / 32) * 32)
  const H = Math.max(32, Math.round((img.height * s) / 32) * 32)
  const sx = img.width / W
  const sy = img.height / H
  const input = new Float32Array(3 * W * H)
  // BGR, normalisation ImageNet (comme PaddleOCR)
  const mean = [0.406, 0.456, 0.485]
  const std = [0.225, 0.224, 0.229]
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      for (let c = 0; c < 3; c++) {
        const v = sample(img, (x + 0.5) * sx - 0.5, (y + 0.5) * sy - 0.5, 2 - c) / 255
        input[c * W * H + y * W + x] = (v - mean[c]) / std[c]
      }
  const out = await e.det.run({ [e.det.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, H, W]) })
  const p = out[e.det.outputNames[0]].data as Float32Array

  const label = new Int32Array(W * H)
  const boxes: Box[] = []
  const stack: number[] = []
  let n = 0
  for (let i = 0; i < W * H; i++) {
    if (label[i] || p[i] <= 0.3) continue
    n++
    let x0 = W
    let y0 = H
    let x1 = 0
    let y1 = 0
    let sum = 0
    let count = 0
    label[i] = n
    stack.push(i)
    while (stack.length) {
      const j = stack.pop()!
      const x = j % W
      const y = (j - x) / W
      sum += p[j]
      count++
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
      for (const k of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, y > 0 ? j - W : -1, y < H - 1 ? j + W : -1])
        if (k >= 0 && !label[k] && p[k] > 0.3) {
          label[k] = n
          stack.push(k)
        }
    }
    const bw = x1 - x0 + 1
    const bh = y1 - y0 + 1
    if (Math.min(bw, bh) < 3 || sum / count < 0.6) continue
    // élargissement (« unclip ») : la carte ne couvre que le cœur du texte
    const d = (bw * bh * 1.5) / (2 * (bw + bh))
    const ax = Math.max(0, (x0 - d) * sx)
    const ay = Math.max(0, (y0 - d) * sy)
    const bx = Math.min(img.width, (x1 + 1 + d) * sx)
    const by = Math.min(img.height, (y1 + 1 + d) * sy)
    boxes.push([ax, ay, bx - ax, by - ay])
  }
  return boxes
}

type Box = [number, number, number, number]

/**
 * Reconnaissance d'une ligne. Texte vertical : les caractères sont remis côte à côte
 * (cases données par mergeColumns, sinon découpage régulier de la colonne).
 */
async function recognize(e: Engine, img: Img, [bx, by, bw, bh]: Box, given?: Box[]) {
  const H = 48
  let parts: Box[]
  if (given) parts = given
  else if (bh > bw * 1.5) {
    const n = Math.max(1, Math.round(bh / bw))
    parts = Array.from({ length: n }, (_, i) => [bx, by + (i * bh) / n, bw, bh / n] as Box)
  } else parts = [[bx, by, bw, bh]]
  const widths = parts.map((p) => Math.max(8, Math.min(3200, Math.round((H * p[2]) / p[3]))))
  const W = widths.reduce((x, y) => x + y, 0)
  const input = new Float32Array(3 * H * W)
  let ox = 0
  parts.forEach((p, k) => {
    const uw = widths[k]
    for (let y = 0; y < H; y++)
      for (let x = 0; x < uw; x++) {
        const ix = p[0] + ((x + 0.5) / uw) * p[2] - 0.5
        const iy = p[1] + ((y + 0.5) / H) * p[3] - 0.5
        for (let c = 0; c < 3; c++) input[c * H * W + y * W + ox + x] = (sample(img, ix, iy, 2 - c) / 255 - 0.5) / 0.5
      }
    ox += uw
  })
  const out = await e.rec.run({ [e.rec.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, H, W]) })
  const t = out[e.rec.outputNames[0]]
  const [, T, C] = t.dims as number[]
  const d = t.data as Float32Array
  let text = ''
  let conf = 0
  let k = 0
  let prev = 0
  for (let i = 0; i < T; i++) {
    let best = 0
    for (let j = 1; j < C; j++) if (d[i * C + j] > d[i * C + best]) best = j
    if (best && best !== prev) {
      text += e.keys[best] ?? ''
      conf += d[i * C + best]
      k++
    }
    prev = best
  }
  return { text: text.trim(), conf: k ? conf / k : 0 }
}

/**
 * Texte vertical : les caractères espacés sont détectés un par un.
 * On réunit en colonne les cases presque carrées, alignées et de même taille.
 */
function mergeColumns(boxes: Box[]): { box: Box; cells?: Box[] }[] {
  const square = (b: number[]) => b[2] / b[3] > 0.6 && b[2] / b[3] < 1.6
  const rest: { box: Box; cells?: Box[] }[] = boxes.filter((b) => !square(b)).map((box) => ({ box }))
  const cells = boxes.filter(square).sort((a, b) => a[1] - b[1])
  const cols: Box[][] = []
  for (const b of cells) {
    const col = cols.find((c) => {
      const t = c[c.length - 1]
      const cx = (x: number[]) => x[0] + x[2] / 2
      return (
        Math.abs(cx(t) - cx(b)) < 0.2 * Math.max(t[2], b[2]) &&
        Math.abs(t[2] - b[2]) < 0.25 * Math.max(t[2], b[2]) &&
        b[1] - (t[1] + t[3]) < 0.9 * Math.max(t[3], b[3]) &&
        b[1] > t[1]
      )
    })
    if (col) col.push(b)
    else cols.push([b])
  }
  for (const c of cols) {
    if (c.length === 1) {
      rest.push({ box: c[0] })
      continue
    }
    const x0 = Math.min(...c.map((b) => b[0]))
    const x1 = Math.max(...c.map((b) => b[0] + b[2]))
    const y0 = c[0][1]
    const y1 = c[c.length - 1][1] + c[c.length - 1][3]
    rest.push({ box: [x0, y0, x1 - x0, y1 - y0], cells: c })
  }
  return rest
}

/** Ordre de lecture : par rangées (chevauchement vertical), puis de gauche à droite */
function readingOrder(lines: OcrLine[]): OcrLine[] {
  const sorted = [...lines].sort((a, b) => a.box[1] - b.box[1])
  const rows: OcrLine[][] = []
  for (const l of sorted) {
    const row = rows.find((r) => {
      const a = r[0].box
      const overlap = Math.min(a[1] + a[3], l.box[1] + l.box[3]) - Math.max(a[1], l.box[1])
      return overlap > 0.5 * Math.min(a[3], l.box[3])
    })
    if (row) row.push(l)
    else rows.push([l])
  }
  return rows.flatMap((r) => r.sort((a, b) => a.box[0] - b.box[0]))
}

self.onmessage = async (ev: MessageEvent<OcrRequest>) => {
  const { id, base, data, width, height, maxSide } = ev.data
  const post = (m: OcrMessage) => self.postMessage(m)
  try {
    const e = await load(base, (value) => post({ id, type: 'progress', value }))
    const img = { data, width, height }
    const boxes = mergeColumns(await detect(e, img, maxSide))
    const lines: OcrLine[] = []
    for (const { box, cells } of boxes) {
      const r = await recognize(e, img, box, cells)
      // chinois ; ou texte en lettres (au moins un mot de 3 lettres), lu avec plus d'assurance
      if (r.conf >= 0.5 && /[\u3400-\u9fff\uf900-\ufaff]/.test(r.text)) lines.push({ box, text: r.text, conf: r.conf, lang: 'zh' })
      else if (r.conf >= 0.75 && /[A-Za-zÀ-ÿ]{3}/.test(r.text)) lines.push({ box, text: r.text, conf: r.conf, lang: 'fr' })
    }
    post({ id, type: 'done', lines: readingOrder(lines) })
  } catch (err) {
    post({ id, type: 'error', message: err instanceof Error ? err.message : String(err) })
  }
}
