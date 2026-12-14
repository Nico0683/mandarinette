/* Rappel quotidien de Mandarinette (chargé par le service worker). */
const CACHE = 'mandarinette-etat'
const BASE = self.registration.scope

function dayKey(d) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const MESSAGES = [
  'Votre séance du jour vous attend : 10 minutes et c’est fait ! 加油 !',
  'Un petit quartier de chinois aujourd’hui ? 来吧 !',
  'Gardez votre série de jours : une séance rapide ?',
  'Quelques cartes et un peu de culture : on y va ? 走吧 !',
]

async function remind() {
  const c = await caches.open(CACHE)
  const r = await c.match('rappel.json')
  if (!r) return
  const s = await r.json()
  const now = new Date()
  const today = dayKey(now)
  const h = now.getHours()
  if (!s.on || h < s.hour || h >= 23 || s.lastActive === today || s.notified === today) return
  await self.registration.showNotification('Mandarinette 小桔', {
    body: MESSAGES[now.getDate() % MESSAGES.length],
    icon: BASE + 'pwa-192.png',
    badge: BASE + 'badge-96.png',
    tag: 'mandarinette-rappel',
    data: { url: BASE },
  })
  await c.put('rappel.json', new Response(JSON.stringify({ ...s, notified: today }), { headers: { 'Content-Type': 'application/json' } }))
}

self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'mandarinette-rappel') e.waitUntil(remind())
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const w of list) if (w.url.startsWith(BASE) && 'focus' in w) return w.focus()
      return self.clients.openWindow((e.notification.data && e.notification.data.url) || BASE)
    }),
  )
})
