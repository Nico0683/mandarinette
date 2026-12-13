import { Brain, Flame, GraduationCap, Lock, Puzzle, Sprout, Target, type LucideIcon } from 'lucide-react'
import { TIERS, type Badge, type BadgeIcon } from '../lib/badges'
import { ThemeIcon } from './ThemeIcon'

const ICONS: Record<Exclude<BadgeIcon, 'theme'>, LucideIcon> = {
  sprout: Sprout, brain: Brain, graduation: GraduationCap, flame: Flame, target: Target, puzzle: Puzzle,
}

export function BadgeMedal({ badge, size = 56, earned }: { badge: Badge; size?: number; earned: boolean }) {
  const t = TIERS[badge.tier]
  const Icon = badge.icon === 'theme' ? null : ICONS[badge.icon]
  const icon = Math.round(size * 0.44)
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        background: earned ? t.face : 'var(--color-line)',
        boxShadow: earned ? `inset 0 0 0 3px ${t.ring}, 0 2px 6px rgb(0 0 0 / 0.15)` : 'inset 0 0 0 2px var(--color-line)',
        color: earned ? '#3b2a14' : 'var(--color-muted)',
      }}
      aria-hidden="true"
    >
      {Icon ? <Icon size={icon} strokeWidth={2.2} /> : <ThemeIcon name={badge.themeIcon ?? ''} size={icon} />}
      {!earned && (
        <span className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-card text-muted shadow">
          <Lock size={11} />
        </span>
      )}
    </span>
  )
}
