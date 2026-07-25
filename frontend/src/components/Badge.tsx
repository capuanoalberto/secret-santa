import type { ReactNode } from 'react'
import Icon from './Icon'
import type { IconName } from './Icon'

const TONES = {
  light: {
    neutral: 'bg-cream-200 text-ink-700 border-cream-300',
    gold: 'bg-gold-100 text-gold-600 border-gold-300',
    green: 'bg-pine-600/10 text-pine-700 border-pine-600/20',
    red: 'bg-berry-100 text-berry-700 border-berry-600/20',
  },
  dark: {
    neutral: 'bg-cream-100/10 text-cream-200 border-cream-100/20',
    gold: 'bg-gold-500/15 text-gold-300 border-gold-400/30',
    green: 'bg-pine-500/25 text-cream-100 border-pine-500/45',
    red: 'bg-berry-500/20 text-berry-100 border-berry-500/40',
  },
} as const

export type BadgeTone = keyof (typeof TONES)['light']

interface Props {
  children: ReactNode
  tone?: BadgeTone
  /** Da impostare a 'dark' sui fondi verde bosco. */
  surface?: keyof typeof TONES
  icon?: IconName
}

export default function Badge({ children, tone = 'neutral', surface = 'light', icon }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${TONES[surface][tone]}`}
    >
      {icon && <Icon name={icon} size={13} />}
      {children}
    </span>
  )
}
