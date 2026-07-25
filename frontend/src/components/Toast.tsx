import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import Icon from './Icon'
import type { IconName } from './Icon'

type ToastTone = 'success' | 'error' | 'info'

interface ToastItem {
  id: number
  message: string
  tone: ToastTone
}

const STYLES: Record<ToastTone, { icon: IconName; className: string }> = {
  success: { icon: 'check', className: 'bg-pine-700 text-cream-50 border-pine-500/50' },
  error: { icon: 'alert', className: 'bg-berry-700 text-white border-berry-500/50' },
  info: { icon: 'info', className: 'bg-pine-800 text-cream-50 border-cream-100/25' },
}

const DISMISS_AFTER_MS = 4000

const ToastContext = createContext<(message: string, tone?: ToastTone) => void>(() => {})

/** Conferma non bloccante delle azioni andate a buon fine (o fallite). */
export function useToast() {
  return useContext(ToastContext)
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(0)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(window.clearTimeout)
  }, [])

  const show = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = nextId.current++
    setToasts(current => [...current, { id, message, tone }])
    timers.current.push(
      window.setTimeout(() => setToasts(current => current.filter(t => t.id !== id)), DISMISS_AFTER_MS),
    )
  }, [])

  // `show` è stabile, ma memoizzo comunque per non rimontare i consumer.
  const value = useMemo(() => show, [show])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4 sm:items-end sm:p-6"
      >
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex w-full max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lift animate-fade-up ${
              STYLES[toast.tone].className
            }`}
          >
            <Icon name={STYLES[toast.tone].icon} size={17} />
            <span className="min-w-0 flex-1">{toast.message}</span>
            <button
              onClick={() => setToasts(current => current.filter(t => t.id !== toast.id))}
              className="-mr-1 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
              aria-label="Chiudi notifica"
            >
              <Icon name="close" size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
