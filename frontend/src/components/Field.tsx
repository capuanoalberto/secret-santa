import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import Icon from './Icon'

const CONTROL = `
  w-full rounded-xl border bg-white px-3.5 text-[15px] text-ink-900
  placeholder:text-ink-400 transition-colors duration-150
  focus:outline-none focus:border-gold-500 focus:ring-4 focus:ring-gold-500/15
  disabled:bg-cream-100 disabled:text-ink-400
`

function controlClass(hasError: boolean) {
  return `${CONTROL} ${hasError ? 'border-berry-500 focus:border-berry-600 focus:ring-berry-600/15' : 'border-cream-300'}`
}

interface ShellProps {
  id: string
  label: string
  hint?: string
  error?: string
  optional?: boolean
  children: ReactNode
}

function FieldShell({ id, label, hint, error, optional, children }: ShellProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 text-sm font-medium text-ink-900">
        {label}
        {optional && <span className="text-xs font-normal text-ink-400">facoltativo</span>}
      </label>
      {hint && !error && (
        <p id={`${id}-hint`} className="mb-1.5 text-[13px] leading-relaxed text-ink-500">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-berry-600">
          <Icon name="alert" size={14} />
          {error}
        </p>
      )}
    </div>
  )
}

/** Attributi di accessibilità comuni ai tre controlli. */
function a11y(id: string, error?: string, hint?: string) {
  return {
    id,
    'aria-invalid': error ? (true as const) : undefined,
    'aria-describedby': error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  }
}

type FieldProps = { label: string; hint?: string; error?: string; optional?: boolean }

export function TextField({
  label,
  hint,
  error,
  optional,
  ...rest
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <input {...a11y(id, error, hint)} {...rest} className={`${controlClass(!!error)} h-11`} />
    </FieldShell>
  )
}

export function TextAreaField({
  label,
  hint,
  error,
  optional,
  ...rest
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <textarea {...a11y(id, error, hint)} {...rest} className={`${controlClass(!!error)} resize-none py-2.5`} />
    </FieldShell>
  )
}

export function SelectField({
  label,
  hint,
  error,
  optional,
  children,
  ...rest
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <select {...a11y(id, error, hint)} {...rest} className={`${controlClass(!!error)} h-11 cursor-pointer pr-9`}>
        {children}
      </select>
    </FieldShell>
  )
}
