import { forwardRef } from 'react'
import type { ButtonHTMLAttributes } from 'react'
import Icon from './Icon'
import type { IconName } from './Icon'
import Spinner from './Spinner'

const VARIANTS = {
  primary: 'bg-berry-600 text-white hover:bg-berry-700 shadow-card hover:shadow-lift',
  secondary: 'bg-pine-700 text-cream-100 hover:bg-pine-800 shadow-card hover:shadow-lift',
  outline: 'border border-cream-300 bg-cream-50 text-ink-900 hover:bg-cream-100 hover:border-gold-400',
  /** Contorno chiaro, per i fondi verde bosco. */
  outlineLight: 'border border-cream-100/35 text-cream-100 hover:bg-cream-100/10 hover:border-cream-100/60',
  ghost: 'text-ink-500 hover:text-ink-900 hover:bg-cream-200',
} as const

const SIZES = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-[52px] px-6 text-base gap-2.5 rounded-xl',
} as const

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  loading?: boolean
  icon?: IconName
  iconRight?: IconName
  fullWidth?: boolean
}

const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    icon,
    iconRight,
    fullWidth = false,
    disabled,
    className = '',
    children,
    ...rest
  },
  ref,
) {
  const iconSize = size === 'sm' ? 15 : 18
  return (
    <button
      ref={ref}
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`
        inline-flex items-center justify-center font-medium
        transition-[background-color,border-color,box-shadow,transform] duration-150
        active:translate-y-px
        disabled:opacity-55 disabled:pointer-events-none
        ${VARIANTS[variant]} ${SIZES[size]}
        ${fullWidth ? 'w-full' : ''} ${className}
      `}
    >
      {loading ? <Spinner size={iconSize} /> : icon && <Icon name={icon} size={iconSize} />}
      {children}
      {iconRight && !loading && <Icon name={iconRight} size={iconSize} />}
    </button>
  )
})

export default Button
