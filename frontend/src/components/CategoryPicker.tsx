import { useMemo, useState } from 'react'
import type { KeyboardEvent } from 'react'
import Icon from './Icon'
import {
  MAX_CATEGORIES,
  MAX_CATEGORY_LENGTH,
  SUGGESTED_CATEGORIES,
  categoryKey,
  parseCategory,
  sameCategory,
} from '../lib/categories'

interface Props {
  selected: string[]
  onChange: (next: string[]) => void
  /** Categorie già usate nell'evento: mostrate per prime. */
  used?: string[]
  error?: string
}

function Chip({
  category,
  active,
  onClick,
  highlighted = false,
  removable = false,
}: {
  category: string
  active: boolean
  onClick: () => void
  highlighted?: boolean
  removable?: boolean
}) {
  const { emoji, label } = parseCategory(category)
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors ${
        active
          ? 'border-pine-700 bg-pine-700 text-cream-50'
          : highlighted
            ? 'border-gold-500 bg-gold-100 text-gold-600'
            : 'border-cream-300 bg-white text-ink-700 hover:border-gold-400 hover:bg-gold-100/50'
      }`}
    >
      {emoji && <span aria-hidden="true">{emoji}</span>}
      <span className="truncate">{label}</span>
      {active && removable && <Icon name="close" size={13} />}
    </button>
  )
}

export default function CategoryPicker({ selected, onChange, used = [], error }: Props) {
  const [draft, setDraft] = useState('')
  const atLimit = selected.length >= MAX_CATEGORIES

  // Suggerimenti dell'evento prima, poi quelli di partenza; le categorie
  // scritte a mano dall'utente restano in coda, sempre visibili perché attive.
  const options = useMemo(() => {
    const all = [...used, ...SUGGESTED_CATEGORIES]
    const custom = selected.filter(s => !all.some(o => sameCategory(o, s)))
    const seen = new Set<string>()
    return [...all, ...custom].filter(c => {
      const key = categoryKey(c)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [used, selected])

  const isSelected = (category: string) => selected.some(s => sameCategory(s, category))

  const toggle = (category: string) => {
    if (isSelected(category)) {
      onChange(selected.filter(s => !sameCategory(s, category)))
    } else if (!atLimit) {
      onChange([...selected, category])
    }
  }

  // Mentre si scrive, la categoria esistente che combacia si evidenzia: è il
  // momento in cui si evita il doppione, non dopo averlo creato.
  const trimmedDraft = draft.trim()
  const match = trimmedDraft
    ? options.find(o => categoryKey(o).startsWith(categoryKey(trimmedDraft)))
    : undefined

  const commitDraft = () => {
    if (!trimmedDraft || atLimit) return
    // Se combacia con una già nota si usa quella, emoji compresa.
    const exact = options.find(o => sameCategory(o, trimmedDraft))
    const category = exact ?? trimmedDraft
    if (!isSelected(category)) onChange([...selected, category])
    setDraft('')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      // Senza questo l'Invio invierebbe il form dell'idea a metà compilazione.
      event.preventDefault()
      commitDraft()
    }
  }

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-ink-900">Per cosa ti piacerebbe un regalo?</span>
        <span className={`text-xs ${atLimit ? 'font-medium text-gold-600' : 'text-ink-400'}`}>
          {selected.length}/{MAX_CATEGORIES}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {options.map(category => (
          <Chip
            key={category}
            category={category}
            active={isSelected(category)}
            highlighted={!isSelected(category) && match === category}
            removable
            onClick={() => toggle(category)}
          />
        ))}
      </div>

      {!atLimit && (
        <div className="mt-2 flex items-center gap-1.5 rounded-full border border-dashed border-cream-300 bg-white pl-3 pr-1 py-1">
          <Icon name="plus" size={14} className="text-ink-400" />
          <input
            value={draft}
            onChange={e => setDraft(e.target.value.slice(0, MAX_CATEGORY_LENGTH))}
            onKeyDown={handleKeyDown}
            onBlur={commitDraft}
            maxLength={MAX_CATEGORY_LENGTH}
            placeholder="aggiungi la tua"
            aria-label="Aggiungi una categoria"
            className="min-w-0 flex-1 bg-transparent py-0.5 text-[13px] text-ink-900 placeholder:text-ink-400 focus:outline-none"
          />
          {trimmedDraft && (
            <button
              type="button"
              onClick={commitDraft}
              className="rounded-full bg-pine-700 px-2.5 py-1 text-xs font-medium text-cream-50"
            >
              Aggiungi
            </button>
          )}
        </div>
      )}

      {match && trimmedDraft && !sameCategory(match, trimmedDraft) && (
        <p className="mt-1.5 text-[12px] text-ink-500">
          Esiste già <strong className="font-medium">{match}</strong>: usala per restare in sintonia con
          gli altri.
        </p>
      )}

      {error && (
        <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-berry-600">
          <Icon name="alert" size={14} />
          {error}
        </p>
      )}
    </div>
  )
}
