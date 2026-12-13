import { CalendarCheck, Flame, GraduationCap, Sprout, Trophy } from 'lucide-react'
import { ActivityCalendar } from '../components/ActivityCalendar'
import { GoalRing } from '../components/GoalRing'
import { useMemo } from 'react'
import { levelLabel, SYSTEMS, type Word } from '../data/vocab'
import { bestStreak, dayKey, estimateLevel, levelsProgress, SKILLS, streak, type ProgressData, type Skill } from '../lib/progress'
import type { Settings } from '../lib/settings'
import { earned, type Badge } from '../lib/badges'
import { BadgeList } from '../components/BadgeList'
import type { Deck, DailyStats } from '../lib/storage'

interface Props {
  words: Word[]
  deck: Deck
  stats: DailyStats
  settings: Settings
  progress: ProgressData
  onOpenSettings: () => void
  badges: Badge[]
  badgeDates: Record<string, number>
}

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)

export function ProgressView({ words, deck, stats, settings, progress, onOpenSettings, badges, badgeDates }: Props) {
  const { system } = settings
  const levels = useMemo(() => levelsProgress(words, deck, system), [words, deck, system])
  const est = estimateLevel(levels)
  const best = bestStreak(progress.activity)
  const today = progress.activity[dayKey()] ?? 0
  const goal = settings.dailyGoal
  const series = streak(progress.activity)
  const studied = Object.keys(deck).length
  const mastered = levels.reduce((n, l) => n + l.mastered, 0)
  const sysLabel = SYSTEMS[system].label
  const currentLabel = est.current ? `HSK ${levelLabel(system, est.current.level)}` : null

  return (
    <div className="mx-auto h-full max-w-md overflow-y-auto px-4 pt-3 pb-6">
      {/* Niveau */}
      <section className="relative overflow-hidden rounded-3xl bg-mandarine p-5 text-ink">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="absolute -right-3 -bottom-3 h-32 w-32" />
        <p className="text-sm font-medium">Votre niveau · {sysLabel}</p>
        <p className="font-display text-4xl font-semibold">
          {est.validated ? `HSK ${levelLabel(system, est.validated)}` : 'Débutant'}
        </p>
        {currentLabel ? (
          <>
            <p className="mt-1 max-w-[70%] text-sm">
              En route vers le {currentLabel} : {Math.round(est.ratio * 100)} %
            </p>
            <div className="mt-2 h-3 max-w-[70%] overflow-hidden rounded-full bg-card/60">
              <div className="h-full rounded-full bg-ink" style={{ width: `${Math.max(2, est.ratio * 100)}%` }} />
            </div>
          </>
        ) : (
          <p className="mt-1 text-sm">Tous les niveaux sont validés. 了不起 !</p>
        )}
      </section>

      {/* Chiffres clés */}
      <div className="mt-3 grid grid-cols-4 gap-2">
        <Stat icon={<Flame size={18} />} value={series} label={series > 1 ? 'jours de suite' : 'jour de suite'} />
        <Stat icon={<Trophy size={18} />} value={best} label="record" />
        <Stat icon={<Sprout size={18} />} value={studied} label="étudiés" />
        <Stat icon={<GraduationCap size={18} />} value={mastered} label="maîtrisés" />
      </div>

      {/* Objectif du jour et calendrier */}
      <Section title="Objectif du jour" aside={<button type="button" onClick={onOpenSettings} className="text-accent">modifier</button>}>
        <div className="mb-2 flex items-center gap-4 rounded-2xl border border-line bg-card p-3">
          <GoalRing done={today} goal={goal} size={60} />
          <p className="text-sm">
            {today >= goal ? (
              <>
                <b>Objectif atteint !</b> {today} cartes et exercices aujourd’hui. 加油 !
              </>
            ) : (
              <>
                Encore <b>{goal - today}</b> carte{goal - today > 1 ? 's' : ''} ou exercice{goal - today > 1 ? 's' : ''} pour atteindre votre objectif de {goal} aujourd’hui.
              </>
            )}
            <span className="block text-xs text-muted">{stats.reviewed} carte{stats.reviewed > 1 ? 's' : ''} révisée{stats.reviewed > 1 ? 's' : ''} aujourd’hui</span>
          </p>
        </div>
        <ActivityCalendar activity={progress.activity} goal={goal} />
      </Section>

      {/* Niveaux */}
      <Section title={`Progression par niveau · ${sysLabel}`} aside={<button type="button" onClick={onOpenSettings} className="text-accent">changer</button>}>
        <div className="space-y-2 rounded-2xl border border-line bg-card p-3">
          {levels.map((l) => (
            <div key={l.level}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium">HSK {levelLabel(system, l.level)}</span>
                <span className="text-muted">
                  {l.mastered + l.learning} / {l.total.toLocaleString('fr-FR')} · {pct(l.mastered + l.learning, l.total)} %
                </span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-line">
                <div className="h-full bg-jade" style={{ width: `${pct(l.mastered, l.total)}%` }} />
                <div className="h-full bg-mandarine" style={{ width: `${pct(l.learning, l.total)}%` }} />
              </div>
            </div>
          ))}
          <div className="flex gap-4 pt-1 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-jade" /> maîtrisés (révision ≥ 3 semaines)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-mandarine" /> en cours
            </span>
          </div>
        </div>
      </Section>

      {/* Compétences */}
      <Section title="Compétences" aside="taux de réussite aux exercices">
        <div className="space-y-2.5 rounded-2xl border border-line bg-card p-3">
          {(Object.keys(SKILLS) as Skill[]).map((s) => {
            const st = progress.skills[s]
            const rate = st ? pct(st.correct, st.total) : 0
            return (
              <div key={s} className="flex items-center gap-3">
                <span className="han flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-lg text-accent">
                  {SKILLS[s].zh}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{SKILLS[s].label}</span>
                    <span className="text-muted">{st ? `${rate} % · ${st.total} exercice${st.total > 1 ? 's' : ''}` : 'pas encore pratiqué'}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full bg-jade" style={{ width: `${rate}%` }} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Section>

      {/* Badges */}
      <Section title="Badges" aside={`${badges.filter(earned).length} / ${badges.length} obtenus`}>
        <BadgeList badges={badges} dates={badgeDates} />
      </Section>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
        <CalendarCheck size={14} /> Un niveau est validé à 80 % de mots étudiés, dont la moitié maîtrisés.
      </p>
    </div>
  )
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card px-2.5 py-3">
      <div className="text-accent">{icon}</div>
      <div className="font-display text-xl font-semibold">{value.toLocaleString('fr-FR')}</div>
      <div className="text-xs leading-tight text-muted">{label}</div>
    </div>
  )
}

function Section({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <div className="mb-1.5 flex items-baseline justify-between gap-2 px-1">
        <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
        {aside && <span className="text-xs text-muted">{aside}</span>}
      </div>
      {children}
    </section>
  )
}
