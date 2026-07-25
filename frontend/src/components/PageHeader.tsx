import type { ReactNode } from 'react'
import Badge from './Badge'
import { formatBudget, formatEventDate, pluralize } from '../lib/format'

interface Props {
  eyebrow?: string
  title: string
  subtitle?: ReactNode
  /** Badge di stato mostrati sotto al sottotitolo. */
  facts?: ReactNode
}

export default function PageHeader({ eyebrow, title, subtitle, facts }: Props) {
  return (
    <div className="mb-6">
      {eyebrow && (
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-400">{eyebrow}</p>
      )}
      <h1 className="font-display text-3xl font-semibold leading-tight text-cream-50 sm:text-4xl">{title}</h1>
      {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-cream-200/85">{subtitle}</p>}
      {facts && <div className="mt-4 flex flex-wrap gap-2">{facts}</div>}
    </div>
  )
}

interface EventFactsProps {
  budget: number | null
  eventDate: string | null
  participantCount?: number
  surface?: 'light' | 'dark'
}

/** Budget, data e numero di partecipanti, resi in modo uniforme ovunque. */
export function EventFacts({ budget, eventDate, participantCount, surface = 'dark' }: EventFactsProps) {
  const money = formatBudget(budget)
  const date = formatEventDate(eventDate)

  return (
    <>
      {money && (
        <Badge tone="gold" surface={surface} icon="wallet">
          Budget {money}
        </Badge>
      )}
      {date && (
        <Badge tone="neutral" surface={surface} icon="calendar">
          {date}
        </Badge>
      )}
      {participantCount !== undefined && (
        <Badge tone="neutral" surface={surface} icon="users">
          {pluralize(participantCount, 'partecipante', 'partecipanti')}
        </Badge>
      )}
    </>
  )
}
