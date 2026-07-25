import type { ReactNode } from 'react'
import Icon from './Icon'
import type { IconName } from './Icon'

interface Props {
  icon: IconName
  title: string
  description?: string
  action?: ReactNode
}

export default function EmptyState({ icon, title, description, action }: Props) {
  return (
    <div className="rounded-xl border border-dashed border-cream-300 bg-cream-100/60 px-5 py-8 text-center">
      <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-full bg-cream-200 text-gold-600">
        <Icon name={icon} size={21} />
      </span>
      <p className="font-medium text-ink-900">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-xs text-sm leading-relaxed text-ink-500">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}
