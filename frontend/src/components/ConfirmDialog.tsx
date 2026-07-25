import { useEffect, useRef } from 'react'
import Button from './Button'
import Icon from './Icon'
import type { IconName } from './Icon'

interface Props {
  open: boolean
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'default' | 'danger'
  icon?: IconName
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Sostituisce `confirm()` del browser, che non è stilabile né traducibile. */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Conferma',
  cancelLabel = 'Annulla',
  tone = 'default',
  icon,
  loading = false,
  onConfirm,
  onCancel,
}: Props) {
  const confirmRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    confirmRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', onKeyDown)

    // Blocca lo scorrimento dietro al dialogo.
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-pine-950/60 p-4 backdrop-blur-sm animate-fade-in sm:items-center"
      onClick={e => {
        if (e.target === e.currentTarget) onCancel()
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby={description ? 'confirm-description' : undefined}
        className="w-full max-w-md rounded-card border border-cream-300 bg-cream-50 p-6 shadow-lift animate-fade-up"
      >
        <div className="flex gap-4">
          <span
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${
              tone === 'danger' ? 'bg-berry-100 text-berry-600' : 'bg-gold-100 text-gold-600'
            }`}
          >
            <Icon name={icon ?? (tone === 'danger' ? 'alert' : 'info')} size={22} />
          </span>
          <div className="min-w-0 pt-0.5">
            <h2 id="confirm-title" className="text-lg font-semibold text-pine-800">
              {title}
            </h2>
            {description && (
              <p id="confirm-description" className="mt-1.5 text-sm leading-relaxed text-ink-500">
                {description}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            ref={confirmRef}
            variant={tone === 'danger' ? 'primary' : 'secondary'}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
