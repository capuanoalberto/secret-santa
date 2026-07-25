import { useState } from 'react'
import type { WishlistItem, WishlistItemCreate } from '../api/client'
import { addWishlistItem, updateWishlistItem, deleteWishlistItem } from '../api/client'
import Button from './Button'
import { CardHeader } from './Card'
import ConfirmDialog from './ConfirmDialog'
import EmptyState from './EmptyState'
import { SelectField, TextAreaField, TextField } from './Field'
import IconButton from './IconButton'
import { useToast } from './Toast'
import WishlistItemCard from './WishlistItemCard'
import { getErrorMessage } from '../lib/errors'

const THEMES = [
  '📚 Libri',
  '🎮 Tech & Gaming',
  '🍳 Cucina',
  '👗 Moda',
  '🎨 Arte',
  '🌿 Benessere',
  '🏋️ Sport',
  '🎵 Musica',
  '🧸 Giochi',
  '✈️ Viaggi',
]

const EMPTY_FORM: WishlistItemCreate = { title: '', description: '', theme: '' }

interface Props {
  participantToken: string
  items: WishlistItem[]
  onUpdate: () => void
}

interface FormProps {
  form: WishlistItemCreate
  onChange: (next: WishlistItemCreate) => void
  onSubmit: () => void
  onCancel: () => void
  submitLabel: string
  loading: boolean
  error: string
}

function WishlistForm({ form, onChange, onSubmit, onCancel, submitLabel, loading, error }: FormProps) {
  return (
    <form
      onSubmit={e => {
        e.preventDefault()
        onSubmit()
      }}
      noValidate
      className="space-y-4 rounded-xl border border-gold-300 bg-gold-100/40 p-4"
    >
      <TextField
        label="Cosa desideri?"
        placeholder="Un libro di cucina giapponese"
        value={form.title}
        onChange={e => onChange({ ...form, title: e.target.value })}
        error={error}
        autoFocus
      />
      <TextAreaField
        label="Qualche dettaglio in più"
        optional
        hint="Taglia, colore, autore preferito… tutto ciò che rende più facile azzeccare il regalo."
        rows={3}
        placeholder="Adoro le ricette vegetariane e i libri illustrati."
        value={form.description}
        onChange={e => onChange({ ...form, description: e.target.value })}
      />
      <SelectField
        label="Tema del regalo"
        optional
        value={form.theme}
        onChange={e => onChange({ ...form, theme: e.target.value })}
      >
        <option value="">Nessun tema</option>
        {THEMES.map(theme => (
          <option key={theme} value={theme}>
            {theme}
          </option>
        ))}
      </SelectField>

      <div className="flex gap-2 pt-1">
        <Button type="submit" loading={loading} icon="check">
          {submitLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={loading}>
          Annulla
        </Button>
      </div>
    </form>
  )
}

export default function WishlistEditor({ participantToken, items, onUpdate }: Props) {
  const toast = useToast()
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<WishlistItemCreate>(EMPTY_FORM)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [pendingDelete, setPendingDelete] = useState<WishlistItem | null>(null)

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setError('')
  }

  const closeForm = () => {
    setAdding(false)
    setEditingId(null)
    resetForm()
  }

  /** Creazione e modifica condividono validazione, normalizzazione ed errori. */
  const submitForm = async (save: (payload: WishlistItemCreate) => Promise<unknown>, successMessage: string) => {
    if (!form.title.trim()) {
      setError('Scrivi almeno cosa desideri')
      return
    }
    setLoading(true)
    try {
      await save({
        title: form.title.trim(),
        description: form.description?.trim() || undefined,
        theme: form.theme || undefined,
      })
      closeForm()
      onUpdate()
      toast(successMessage)
    } catch (err) {
      setError(getErrorMessage(err, 'Non riesco a salvare. Riprova.'))
    }
    setLoading(false)
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return
    setLoading(true)
    try {
      await deleteWishlistItem(participantToken, pendingDelete.id)
      setPendingDelete(null)
      onUpdate()
      toast('Desiderio rimosso')
    } catch (err) {
      toast(getErrorMessage(err, 'Non riesco a rimuoverlo. Riprova.'), 'error')
    }
    setLoading(false)
  }

  const startEdit = (item: WishlistItem) => {
    setEditingId(item.id)
    setAdding(false)
    setForm({ title: item.title, description: item.description ?? '', theme: item.theme ?? '' })
    setError('')
  }

  const isFormOpen = adding || editingId !== null

  return (
    <>
      <CardHeader
        title="La tua wishlist"
        icon="list"
        count={items.length}
        description="Chi ti farà il regalo vedrà questa lista. Più sei preciso, meglio è."
        action={
          !isFormOpen && (
            <Button
              size="sm"
              variant="outline"
              icon="plus"
              onClick={() => {
                setAdding(true)
                setEditingId(null)
                resetForm()
              }}
            >
              Aggiungi
            </Button>
          )
        }
      />

      {items.length === 0 && !adding && (
        <EmptyState
          icon="gift"
          title="Nessun desiderio, per ora"
          description="Aggiungine almeno uno: eviterai regali a sorpresa che finiscono in un cassetto."
          action={
            <Button size="sm" icon="plus" onClick={() => setAdding(true)}>
              Aggiungi il primo
            </Button>
          }
        />
      )}

      <div className="space-y-2.5">
        {items.map(item =>
          editingId === item.id ? (
            <WishlistForm
              key={item.id}
              form={form}
              onChange={setForm}
              onSubmit={() =>
                submitForm(
                  payload => updateWishlistItem(participantToken, item.id, payload),
                  'Desiderio aggiornato',
                )
              }
              onCancel={closeForm}
              submitLabel="Salva modifiche"
              loading={loading}
              error={error}
            />
          ) : (
            <WishlistItemCard
              key={item.id}
              item={item}
              actions={
                <>
                  <IconButton icon="pencil" label="Modifica" onClick={() => startEdit(item)} />
                  <IconButton icon="trash" label="Elimina" tone="danger" onClick={() => setPendingDelete(item)} />
                </>
              }
            />
          ),
        )}
      </div>

      {adding && (
        <div className={items.length > 0 ? 'mt-2.5' : ''}>
          <WishlistForm
            form={form}
            onChange={setForm}
            onSubmit={() =>
              submitForm(payload => addWishlistItem(participantToken, payload), 'Desiderio aggiunto')
            }
            onCancel={closeForm}
            submitLabel="Aggiungi"
            loading={loading}
            error={error}
          />
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        tone="danger"
        icon="trash"
        title="Rimuovere questo desiderio?"
        description={pendingDelete ? `"${pendingDelete.title}" sparirà dalla tua wishlist.` : undefined}
        confirmLabel="Rimuovi"
        loading={loading}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}
