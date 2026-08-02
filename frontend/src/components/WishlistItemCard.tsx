import type { ReactNode } from 'react'
import type { WishlistItem } from '../api/client'
import Icon from './Icon'
import { parseCategory } from '../lib/categories'

interface Props {
  item: WishlistItem
  /** Variante su fondo chiaro caldo, usata nella rivelazione del destinatario. */
  onGoldSurface?: boolean
  actions?: ReactNode
}

export default function WishlistItemCard({ item, onGoldSurface = false, actions }: Props) {
  const first = item.categories.length > 0 ? parseCategory(item.categories[0]) : null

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
        {first?.emoji || <Icon name="gift" size={17} className="text-gold-600" />}
      </span>

      <div className="min-w-0 flex-1">
        {/* Le categorie fanno da intestazione: dicono a colpo d'occhio di cosa
            si tratta, la descrizione racconta il resto. */}
        {item.categories.length > 0 && (
          <ul className="mb-1.5 flex flex-wrap gap-1">
            {item.categories.map(category => {
              const { emoji, label } = parseCategory(category)
              return (
                <li
                  key={category}
                  className={`inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${
                    onGoldSurface ? 'bg-gold-100 text-gold-600' : 'bg-cream-200 text-ink-700'
                  }`}
                >
                  {emoji && <span aria-hidden="true">{emoji}</span>}
                  <span className="truncate">{label}</span>
                </li>
              )
            })}
          </ul>
        )}

        <p className="whitespace-pre-line text-sm leading-relaxed text-ink-900">{item.description}</p>
      </div>

      {actions && <div className="flex shrink-0 gap-0.5">{actions}</div>}
    </div>
  )
}
