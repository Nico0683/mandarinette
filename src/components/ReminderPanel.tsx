import { Bell, BellOff, CalendarPlus } from 'lucide-react'
import { useState } from 'react'
import { backgroundRemindersSupported, disableReminders, downloadCalendarReminder, enableReminders, isInstalled, testNotification } from '../lib/reminders'
import type { Settings } from '../lib/settings'

const HOURS = [8, 12, 18, 19, 20, 21]

/** Rappel quotidien : notification (Android, appli installée) ou rappel d'agenda (tous les téléphones) */
export function ReminderPanel({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const { on, hour } = settings.reminder
  const bg = backgroundRemindersSupported()
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function toggle() {
    setMsg(null)
    if (on) {
      await disableReminders()
      onChange({ ...settings, reminder: { on: false, hour } })
      return
    }
    setBusy(true)
    const r = await enableReminders()
    setBusy(false)
    if (r === 'ok') {
      onChange({ ...settings, reminder: { on: true, hour } })
      setMsg(`C’est noté : un rappel vers ${hour} h les jours où vous n’avez pas encore pratiqué.`)
    } else if (r === 'denied') setMsg('Les notifications sont bloquées. Autorisez-les dans les réglages du téléphone pour Mandarinette, puis réessayez.')
    else setMsg(isInstalled() ? 'Le téléphone refuse pour l’instant les rappels en arrière-plan. Utilisez plutôt le rappel d’agenda ci-dessous.' : 'Installez d’abord l’appli sur l’écran d’accueil, puis réactivez le rappel. En attendant, utilisez le rappel d’agenda.')
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-1.5">
        {HOURS.map((h) => (
          <button
            key={h}
            type="button"
            onClick={() => onChange({ ...settings, reminder: { on, hour: h } })}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${hour === h ? 'border-accent bg-accent text-onfill' : 'border-line bg-card'}`}
          >
            {h} h
          </button>
        ))}
      </div>
      {bg ? (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void toggle()}
            className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 font-semibold ${on ? 'border border-line bg-card' : 'bg-ink text-onfill'}`}
          >
            {on ? <BellOff size={18} /> : <Bell size={18} />}
            {on ? 'Couper les notifications' : 'Activer les notifications'}
          </button>
          {on && (
            <button type="button" onClick={() => void testNotification()} className="rounded-2xl border border-line bg-card px-4 text-sm font-semibold">
              Tester
            </button>
          )}
        </div>
      ) : (
        <p className="rounded-2xl bg-lune px-3 py-2.5 text-sm">
          Ce navigateur ne permet pas à une appli web de programmer des notifications (c’est le cas sur iPhone). Ajoutez plutôt un rappel quotidien à votre agenda :
        </p>
      )}
      {msg && <p className="text-sm text-muted">{msg}</p>}
      <button type="button" onClick={() => downloadCalendarReminder(hour)} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3 text-sm font-semibold text-accent">
        <CalendarPlus size={18} /> Ajouter un rappel à {hour} h dans mon agenda
      </button>
    </div>
  )
}
