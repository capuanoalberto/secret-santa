import type { ReactNode } from 'react'
import Icon from './Icon'
import type { IconName } from './Icon'

interface CardProps {
  children: ReactNode
  className?: string
  /** Bordo e alone dorati, per la card che porta l'azione più importante. */
  highlight?: boolean
  as?: 'div' | 'section'
}

export function Card({ children, className = '', highlight = false, as: Tag = 'section' }: CardProps) {
  return (
    <Tag
      className={`
        rounded-card bg-cream-50 p-5 sm:p-6
        ${highlight ? 'border border-gold-400 shadow-glow' : 'border border-cream-300 shadow-card'}
        ${className}
      `}
    >
      {children}
    </Tag>
  )
}

interface CardHeaderProps {
  title: string
  icon?: IconName
  description?: string
  /** Azione allineata a destra del titolo. */
  action?: ReactNode
  count?: number
}

export function CardHeader({ title, icon, description, action, count }: CardHeaderProps) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-pine-800">
          {icon && <Icon name={icon} size={19} className="text-gold-600" />}
          <span className="truncate">{title}</span>
          {count !== undefined && (
            <span className="rounded-full bg-cream-200 px-2 py-0.5 text-xs font-semibold text-ink-500 tabular-nums">
              {count}
            </span>
          )}
        </h2>
        {description && <p className="mt-1 text-sm leading-relaxed text-ink-500">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
