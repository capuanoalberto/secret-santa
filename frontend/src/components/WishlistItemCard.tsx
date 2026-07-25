import type { ReactNode } from 'react'
import type { WishlistItem } from '../api/client'

const THEME_TONES = {
  green: 'bg-green-100 text-green-700',
  blue: 'bg-blue-100 text-blue-700',
} as const

/** L'emoji è il primo token della label del tema (es. "📚 Libri"). */
function themeIcon(theme: string | null): string {
  return theme ? theme.split(' ')[0] : '🎁'
}

interface Props {
  item: WishlistItem
  /** Variante ridotta, usata nella rivelazione dell'assegnazione. */
  compact?: boolean
  themeTone?: keyof typeof THEME_TONES
  actions?: ReactNode
}

export default function WishlistItemCard({ item, compact = false, themeTone = 'green', actions }: Props) {
  return (
    <div
      className={
        compact
          ? 'bg-white rounded-2xl p-3 flex gap-3 items-start border border-yellow-100 shadow-sm'
          : 'bg-white border border-red-100 rounded-2xl p-4 flex gap-3 items-start shadow-sm hover:shadow-md transition-shadow'
      }
    >
      <div className={compact ? 'text-xl' : 'text-2xl mt-0.5'}>{themeIcon(item.theme)}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className={compact ? 'font-bold text-gray-800 text-sm' : 'font-bold text-gray-800 truncate'}>
            {item.title}
          </p>
          {item.theme && (
            <span
              className={`text-[11px] uppercase tracking-[0.2em] font-semibold px-2 py-1 rounded-full ${THEME_TONES[themeTone]}`}
            >
              {item.theme}
            </span>
          )}
        </div>
        {item.description && (
          <p className={`${compact ? 'text-xs' : 'text-sm'} text-gray-500 mt-0.5`}>{item.description}</p>
        )}
      </div>
      {actions && <div className="flex gap-1 shrink-0">{actions}</div>}
    </div>
  )
}
