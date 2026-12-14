/**
 * Rappel quotidien.
 * - Android (Chrome, appli installée) : synchronisation périodique en arrière-plan ; le service worker
 *   (public/rappel-sw.js) affiche une notification si l'on n'a pas encore pratiqué aujourd'hui.
 *   Le navigateur choisit le moment exact : le rappel arrive après l'heure choisie, pas à la minute près.
 * - Partout (iPhone compris) : un rappel d'agenda quotidien (.ics) à ajouter à son calendrier.
 */
const TAG = 'mandarinette-rappel'
const CACHE = 'mandarinette-etat'
const STATE_URL = 'rappel.json'

interface PeriodicSync {
  register(tag: string, o: { minInterval: number }): Promise<void>
  unregister(tag: string): Promise<void>
}

/** Notifications en arrière-plan possibles sur ce navigateur ? */
export function backgroundRemindersSupported(): boolean {
  return typeof window !== 'undefined' && 'serviceWorker' in navigator && 'Notification' in window && 'periodicSync' in ServiceWorkerRegistration.prototype
}

/** Appli lancée depuis l'écran d'accueil (nécessaire aux rappels sur Android) */
export function isInstalled(): boolean {
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
}

async function registration() {
  return navigator.serviceWorker.ready
}

/** Demande l'autorisation et programme le rappel. */
export async function enableReminders(): Promise<'ok' | 'denied' | 'unsupported'> {
  if (!backgroundRemindersSupported()) return 'unsupported'
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') return 'denied'
  try {
    const reg = await registration()
    await (reg as unknown as { periodicSync: PeriodicSync }).periodicSync.register(TAG, { minInterval: 3 * 3600 * 1000 })
    return 'ok'
  } catch {
    // synchronisation refusée (appli non installée, peu utilisée…)
    return 'unsupported'
  }
}

export async function disableReminders() {
  if (!backgroundRemindersSupported()) return
  try {
    const reg = await registration()
    await (reg as unknown as { periodicSync: PeriodicSync }).periodicSync.unregister(TAG)
  } catch {
    /* rien à faire */
  }
}

/** Ce que le service worker doit savoir : rappel actif, heure, dernier jour d'activité */
export async function saveReminderState(state: { on: boolean; hour: number; lastActive: string | null; goalDone: boolean }) {
  if (!('caches' in window)) return
  try {
    const c = await caches.open(CACHE)
    // on garde le jour de la dernière notification, noté par le service worker
    const old = (await (await c.match(STATE_URL))?.json().catch(() => null)) as { notified?: string } | null
    await c.put(STATE_URL, new Response(JSON.stringify({ ...state, notified: old?.notified ?? null }), { headers: { 'Content-Type': 'application/json' } }))
  } catch {
    /* stockage indisponible */
  }
}

/** Notification d'essai */
export async function testNotification(): Promise<boolean> {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return false
  if ((await Notification.requestPermission()) !== 'granted') return false
  const reg = await registration()
  await reg.showNotification('Mandarinette 小桔', {
    body: 'C’est l’heure de votre séance du jour ! 加油 !',
    icon: `${import.meta.env.BASE_URL}pwa-192.png`,
    badge: `${import.meta.env.BASE_URL}badge-96.png`,
    tag: 'mandarinette-essai',
  })
  return true
}

/** Rappel d'agenda quotidien (fichier .ics), pour tous les téléphones */
export function downloadCalendarReminder(hour: number) {
  const pad = (n: number) => String(n).padStart(2, '0')
  const d = new Date()
  const day = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
  const url = new URL(import.meta.env.BASE_URL, location.origin).href
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mandarinette//Rappel//FR',
    'BEGIN:VEVENT',
    `UID:mandarinette-rappel-${day}@mandarinette`,
    `DTSTAMP:${day}T000000`,
    `DTSTART:${day}T${pad(hour)}0000`,
    'DURATION:PT10M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:Mandarinette 小桔 : séance de chinois',
    `DESCRIPTION:10 minutes de chinois aujourd’hui ! ${url}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Séance de chinois',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  a.download = 'mandarinette-rappel.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
