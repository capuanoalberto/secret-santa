import type { ButtonHTMLAttributes } from 'react'
import Icon from './Icon'
import type { IconName } from './Icon'

const TONES = {
  neutral: 'text-ink-400 hover:text-ink-900 hover:bg-cream-200',
  danger: 'text-ink-400 hover:text-berry-600 hover:bg-berry-100',
} as const

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName
  /** Obbligatoria: il bottone non ha testo visibile. */
  label: string
  tone?: keyof typeof TONES
}

export default function IconButton({ icon, label, tone = 'neutral', className = '', ...rest }: Props) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 place-items-center rounded-lg transition-colors duration-150 disabled:opacity-50 ${TONES[tone]} ${className}`}
    >
      <Icon name={icon} size={17} />
    </button>
  )
}
