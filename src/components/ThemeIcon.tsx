import {
  Bike, Briefcase, Building2, Bus, CalendarDays, GraduationCap, Globe, Hash, HeartPulse, House, Leaf, Palette,
  ShoppingBag, Smartphone, Smile, Tag, Users, Utensils, type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  utensils: Utensils, bus: Bus, users: Users, hash: Hash, building: Building2, briefcase: Briefcase,
  'heart-pulse': HeartPulse, calendar: CalendarDays, leaf: Leaf, house: House, 'graduation-cap': GraduationCap,
  'shopping-bag': ShoppingBag, bike: Bike, smile: Smile, palette: Palette, globe: Globe, smartphone: Smartphone,
}

export function ThemeIcon({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const Icon = ICONS[name] ?? Tag
  return <Icon size={size} className={className} />
}
