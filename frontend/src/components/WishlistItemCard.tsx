import type { ReactNode } from 'react'
import type { WishlistItem } from '../api/client'
import Icon from './Icon'

/** I temi sono salvati come "📚 Libri": l'emoji fa da decoro, il resto da etichetta. */
export function parseTheme(theme: string | null): { emoji: string; label: string } | null {
  if (!theme) return null
  const trimmed = theme.trim()
  if (!trimmed) return null
  const separator = trimmed.indexOf(' ')
  if (separator === -1) return { emoji: '', label: trimmed }
  return { emoji: trimmed.slice(0, separator), label: trimmed.slice(separator + 1) }
}

interface Props {
  item: WishlistItem
  /** Variante su fondo chiaro caldo, usata nella rivelazione del destinatario. */
  onGoldSurface?: boolean
  actions?: ReactNode
}

export default function WishlistItemCard({ item, onGoldSurface = false, actions }: Props) {
  const theme = parseTheme(item.theme)

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border p-3.5 ${
        onGoldSurface ? 'border-gold-300 bg-white' : 'border-cream-300 bg-cream-100/70'
      }`}
    >
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-base ${
          onGoldSurface ? 'bg-gold-100' : 'bg-cream-200'
        }`}
      >
        {theme?.emoji || <Icon name="gift" size={17} className="text-gold-600" />}
      </span>

      <div className="min-w-0 flex-1">
        <p className="font-medium leading-snug text-ink-900">{item.title}</p>
        {theme?.label && (
          <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-600">{theme.label}</p>
        )}
        {item.description && (
          <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{item.description}</p>
        )}
      </div>

      {actions && <div className="flex shrink-0 gap-0.5">{actions}</div>}
    </div>
  )
}
