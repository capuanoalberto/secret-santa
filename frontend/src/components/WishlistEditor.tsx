import { useState } from 'react'
import type { WishlistItem, WishlistItemCreate } from '../api/client'
import { addWishlistItem, updateWishlistItem, deleteWishlistItem } from '../api/client'
import WishlistItemCard from './WishlistItemCard'
import { getErrorMessage } from '../lib/errors'

interface Props {
  participantToken: string
  items: WishlistItem[]
  onUpdate: () => void
}

interface WishlistFormProps {
  form: WishlistItemCreate
  onChange: (next: WishlistItemCreate) => void
  onSubmit: () => void
  onCancel: () => void
  submitLabel: string
  loading: boolean
  error: string
}

const THEMES = ['📚 Libri', '🎮 Tech & Gaming', '🍳 Cucina', '👗 Moda', '🎨 Arte', '🌿 Benessere', '🏋️ Sport', '🎵 Musica', '🧸 Giochi', '✈️ Viaggi']

const EMPTY_FORM: WishlistItemCreate = { title: '', description: '', theme: '' }

function WishlistForm({ form, onChange, onSubmit, onCancel, submitLabel, loading, error }: WishlistFormProps) {
  return (
    <div className="mt-3 space-y-3 bg-red-50 rounded-2xl p-4 border border-red-100">
      <div>
        <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Cosa desideri? *</label>
        <input
          className="input-field mt-1"
          placeholder="es. Libro di cucina giapponese"
          value={form.title}
          onChange={e => onChange({ ...form, title: e.target.value })}
        />
      </div>
      <div>
        <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Cosa ti piace?</label>
        <textarea
          className="input-field mt-1 resize-none"
          rows={2}
          placeholder="Ad esempio: adoro le storie fantasy e i regali creativi"
          value={form.description}
          onChange={e => onChange({ ...form, description: e.target.value })}
        />
      </div>
      <div>
        <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Temi regalo preferiti</label>
        <select
          className="input-field mt-1"
          value={form.theme}
          onChange={e => onChange({ ...form, theme: e.target.value })}
        >
          <option value="">— Scegli un tema —</option>
          {THEMES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      {error && <p className="text-red-600 text-sm font-medium">{error}</p>}
      <div className="flex gap-2 pt-1">
        <button className="btn-primary flex-1 py-2 text-sm" onClick={onSubmit} disabled={loading}>
          {loading ? '⏳ Salvataggio...' : submitLabel}
        </button>
        <button className="btn-ghost flex-1 py-2 text-sm" onClick={onCancel}>Annulla</button>
      </div>
    </div>
  )
}

export default function WishlistEditor({ participantToken, items, onUpdate }: Props) {
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<WishlistItemCreate>(EMPTY_FORM)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setError('')
  }

  /** Creazione e modifica condividono validazione, normalizzazione e gestione errori. */
  const submitForm = async (save: (payload: WishlistItemCreate) => Promise<unknown>) => {
    if (!form.title.trim()) { setError('Il titolo è obbligatorio'); return }
    setLoading(true)
    try {
      await save({
        title: form.title.trim(),
        description: form.description || undefined,
        theme: form.theme || undefined,
      })
      setAdding(false)
      setEditingId(null)
      resetForm()
      onUpdate()
    } catch (err) {
      setError(getErrorMessage(err, 'Errore nel salvataggio'))
    }
    setLoading(false)
  }

  const handleDelete = async (itemId: string) => {
    if (!confirm('Rimuovere questo desiderio?')) return
    setLoading(true)
    try {
      await deleteWishlistItem(participantToken, itemId)
      onUpdate()
    } catch (err) {
      setError(getErrorMessage(err, 'Errore nella rimozione'))
    }
    setLoading(false)
  }

  const startEdit = (item: WishlistItem) => {
    setEditingId(item.id)
    setForm({ title: item.title, description: item.description ?? '', theme: item.theme ?? '' })
    setAdding(false)
    setError('')
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-display text-xmas-red">🎁 La mia wishlist</h3>
        {!adding && !editingId && (
          <button className="btn-secondary py-2 px-4 text-sm" onClick={() => { setAdding(true); setEditingId(null); resetForm() }}>
            + Aggiungi
          </button>
        )}
      </div>

      {items.length === 0 && !adding && (
        <div className="text-center py-8 text-gray-400">
          <div className="text-4xl mb-2">🎄</div>
          <p className="text-sm">La wishlist è vuota.<br />Aggiungi i tuoi desideri!</p>
        </div>
      )}

      <div className="space-y-3">
        {items.map(item => (
          <div key={item.id}>
            {editingId === item.id ? (
              <WishlistForm
                form={form}
                onChange={setForm}
                onSubmit={() => submitForm(payload => updateWishlistItem(participantToken, item.id, payload))}
                onCancel={() => { setEditingId(null); resetForm() }}
                submitLabel="💾 Salva modifiche"
                loading={loading}
                error={error}
              />
            ) : (
              <WishlistItemCard
                item={item}
                actions={
                  <>
                    <button onClick={() => startEdit(item)} className="p-2 text-gray-400 hover:text-xmas-gold rounded-xl hover:bg-yellow-50 transition-colors" title="Modifica">✏️</button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 text-gray-400 hover:text-xmas-red rounded-xl hover:bg-red-50 transition-colors" title="Elimina">🗑️</button>
                  </>
                }
              />
            )}
          </div>
        ))}
      </div>

      {adding && (
        <WishlistForm
          form={form}
          onChange={setForm}
          onSubmit={() => submitForm(payload => addWishlistItem(participantToken, payload))}
          onCancel={() => { setAdding(false); resetForm() }}
          submitLabel="✨ Aggiungi desiderio"
          loading={loading}
          error={error}
        />
      )}
    </div>
  )
}
