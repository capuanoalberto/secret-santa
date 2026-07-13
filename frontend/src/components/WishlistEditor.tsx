import { useState } from 'react'
import type { WishlistItem, WishlistItemCreate } from '../api/client'
import { addWishlistItem, updateWishlistItem, deleteWishlistItem } from '../api/client'

interface Props {
  participantToken: string
  items: WishlistItem[]
  onUpdate: () => void
}

const THEMES = ['📚 Libri', '🎮 Tech & Gaming', '🍳 Cucina', '👗 Moda', '🎨 Arte', '🌿 Benessere', '🏋️ Sport', '🎵 Musica', '🧸 Giochi', '✈️ Viaggi']

export default function WishlistEditor({ participantToken, items, onUpdate }: Props) {
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<WishlistItemCreate>({ title: '', description: '', url: '', theme: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const resetForm = () => {
    setForm({ title: '', description: '', url: '', theme: '' })
    setError('')
  }

  const handleAdd = async () => {
    if (!form.title.trim()) { setError('Il titolo è obbligatorio'); return }
    setLoading(true)
    try {
      await addWishlistItem(participantToken, {
        title: form.title.trim(),
        description: form.description || undefined,
        url: form.url || undefined,
        theme: form.theme || undefined,
      })
      resetForm()
      setAdding(false)
      onUpdate()
    } catch { setError('Errore nel salvataggio') }
    setLoading(false)
  }

  const handleEdit = async (itemId: string) => {
    if (!form.title.trim()) { setError('Il titolo è obbligatorio'); return }
    setLoading(true)
    try {
      await updateWishlistItem(participantToken, itemId, {
        title: form.title.trim(),
        description: form.description || undefined,
        url: form.url || undefined,
        theme: form.theme || undefined,
      })
      setEditingId(null)
      resetForm()
      onUpdate()
    } catch { setError('Errore nel salvataggio') }
    setLoading(false)
  }

  const handleDelete = async (itemId: string) => {
    if (!confirm('Rimuovere questo desiderio?')) return
    setLoading(true)
    try {
      await deleteWishlistItem(participantToken, itemId)
      onUpdate()
    } catch { setError('Errore nella rimozione') }
    setLoading(false)
  }

  const startEdit = (item: WishlistItem) => {
    setEditingId(item.id)
    setForm({ title: item.title, description: item.description ?? '', url: item.url ?? '', theme: item.theme ?? '' })
    setAdding(false)
  }

  const FormFields = ({ onSubmit, onCancel, submitLabel }: { onSubmit: () => void; onCancel: () => void; submitLabel: string }) => (
    <div className="mt-3 space-y-3 bg-red-50 rounded-2xl p-4 border border-red-100">
      <div>
        <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Cosa desideri? *</label>
        <input className="input-field mt-1" placeholder="es. Libro di cucina giapponese" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
      </div>
      <div>
        <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Descrizione</label>
        <textarea className="input-field mt-1 resize-none" rows={2} placeholder="Aggiungi dettagli utili..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
      </div>
      <div>
        <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Tema (per suggerimenti)</label>
        <select className="input-field mt-1" value={form.theme} onChange={e => setForm(f => ({ ...f, theme: e.target.value }))}>
          <option value="">— Nessun tema —</option>
          {THEMES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Link prodotto (opzionale)</label>
        <input className="input-field mt-1" placeholder="https://..." value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} />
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
              <div>
                <FormFields
                  onSubmit={() => handleEdit(item.id)}
                  onCancel={() => { setEditingId(null); resetForm() }}
                  submitLabel="💾 Salva modifiche"
                />
              </div>
            ) : (
              <div className="bg-white border border-red-100 rounded-2xl p-4 flex gap-3 items-start shadow-sm hover:shadow-md transition-shadow">
                <div className="text-2xl mt-0.5">{item.theme ? item.theme.split(' ')[0] : '🎁'}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-800 truncate">{item.title}</p>
                  {item.description && <p className="text-sm text-gray-500 mt-0.5">{item.description}</p>}
                  {item.url && (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-xmas-green font-semibold mt-1 inline-flex items-center gap-1 hover:underline">
                      🔗 {item.url.includes('amazon') ? 'Cerca su Amazon' : 'Vedi prodotto'}
                    </a>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => startEdit(item)} className="p-2 text-gray-400 hover:text-xmas-gold rounded-xl hover:bg-yellow-50 transition-colors" title="Modifica">✏️</button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 text-gray-400 hover:text-xmas-red rounded-xl hover:bg-red-50 transition-colors" title="Elimina">🗑️</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {adding && (
        <FormFields
          onSubmit={handleAdd}
          onCancel={() => { setAdding(false); resetForm() }}
          submitLabel="✨ Aggiungi desiderio"
        />
      )}
    </div>
  )
}
