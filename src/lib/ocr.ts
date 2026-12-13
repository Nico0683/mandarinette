/** Scanner : préparation de la photo et appel du worker de lecture (tout reste sur l'appareil). */
import type { OcrLine, OcrMessage, OcrRequest } from './ocr.worker'

export type { OcrLine }

let worker: Worker | null = null
let seq = 0

/** Photo → image réduite (≤ 1600 px de côté), orientation de l'appareil photo respectée */
export async function loadPhoto(file: Blob): Promise<{ url: string; image: ImageData }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file))
  const s = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * s)
  const h = Math.round(bitmap.height * s)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('canvas')
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close?.()
  const image = ctx.getImageData(0, 0, w, h)
  const url = await new Promise<string>((ok) => canvas.toBlob((b) => ok(b ? URL.createObjectURL(b) : canvas.toDataURL()), 'image/jpeg', 0.85))
  return { url, image }
}

/** Lit le texte chinois d'une image. onProgress : téléchargement du lecteur au premier usage (0-1). */
export function readText(image: ImageData, onProgress?: (v: number) => void): Promise<OcrLine[]> {
  worker ??= new Worker(new URL('./ocr.worker.ts', import.meta.url), { type: 'module' })
  const w = worker
  const id = ++seq
  return new Promise((resolve, reject) => {
    const onMsg = (ev: MessageEvent<OcrMessage>) => {
      const m = ev.data
      if (m.id !== id) return
      if (m.type === 'progress') onProgress?.(m.value)
      else {
        w.removeEventListener('message', onMsg)
        w.removeEventListener('error', onErr)
        if (m.type === 'done') resolve(m.lines)
        else reject(new Error(m.message))
      }
    }
    const onErr = (e: ErrorEvent) => {
      w.removeEventListener('message', onMsg)
      w.removeEventListener('error', onErr)
      worker?.terminate()
      worker = null
      reject(new Error(e.message || 'worker'))
    }
    w.addEventListener('message', onMsg)
    w.addEventListener('error', onErr)
    const req: OcrRequest = { id, base: new URL(import.meta.env.BASE_URL, location.href).href, data: image.data, width: image.width, height: image.height }
    w.postMessage(req)
  })
}
