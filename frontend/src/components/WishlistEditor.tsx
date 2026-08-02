import { useEffect, useState } from 'react'
import type { CategorySuggestions, WishlistIdeaPayload, WishlistItem } from '../api/client'
import {
  addWishlistItem,
  deleteWishlistItem,
  getCategorySuggestions,
  updateWishlistItem,
} from '../api/client'
import Button from './Button'
import { CardHeader } from './Card'
import CategoryPicker from './CategoryPicker'
import ConfirmDialog from './ConfirmDialog'
import EmptyState from './EmptyState'
import Icon from './Icon'
import IconButton from './IconButton'
import { useToast } from './Toast'
import WishlistItemCard from './WishlistItemCard'
import { MIN_DESCRIPTION } from '../lib/categories'
import { getErrorMessage } from '../lib/errors'

const EMPTY_FORM: WishlistIdeaPayload = { description: '', categories: [] }

interface Props {
  participantToken: string
  items: WishlistItem[]
  onUpdate: () => void
}

interface FormProps {
  form: WishlistIdeaPayload
  onChange: (next: WishlistIdeaPayload) => void
  onSubmit: () => void
  onCancel: () => void
  submitLabel: string
  loading: boolean
  error: string
  categoryError: string
  used: string[]
}

function IdeaForm({
  form,
  onChange,
  onSubmit,
  onCancel,
  submitLabel,
  loading,
  error,
  categoryError,
  used,
}: FormProps) {
  const length = form.description.trim().length
  const remaining = MIN_DESCRIPTION - length
  const enough = remaining <= 0

  return (
    <form
      onSubmit={e => {
        e.preventDefault()
        onSubmit()
      }}
      noValidate
      className="space-y-4 rounded-xl border border-gold-300 bg-gold-100/40 p-4"
    >
      <CategoryPicker
        selected={form.categories}
        onChange={categories => onChange({ ...form, categories })}
        used={used}
        error={categoryError}
      />

      <div>
        <label
          htmlFor="idea-description"
          className="mb-1.5 block text-sm font-medium text-ink-900"
        >
          Raccontalo a chi ti farà il regalo
        </label>
        <p className="mb-1.5 text-[13px] leading-relaxed text-ink-500">
          Cosa ti piacerebbe e perché: gusti, taglie, colori, quello che hai già. Più sei
          specifico, meno rischi un regalo che finisce in un cassetto.
        </p>
        <textarea
          id="idea-description"
          rows={4}
          value={form.description}
          onChange={e => onChange({ ...form, description: e.target.value })}
          aria-describedby="idea-counter"
          className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-[15px] leading-relaxed text-ink-900 placeholder:text-ink-400 transition-colors focus:outline-none focus:ring-4 ${
            error
              ? 'border-berry-500 focus:border-berry-600 focus:ring-berry-600/15'
              : 'border-cream-300 focus:border-gold-500 focus:ring-gold-500/15'
          }`}
          placeholder="Mi piacerebbe un libro illustrato di cucina, con ricette vegetariane semplici — niente di troppo tecnico."
        />

        {/* Un minimo senza contatore visibile è solo un errore a sorpresa. */}
        <div id="idea-counter" className="mt-1.5 flex items-center justify-between gap-3">
          <span
            className={`text-[13px] font-medium ${enough ? 'text-pine-700' : 'text-ink-400'}`}
          >
            {enough ? (
              <span className="inline-flex items-center gap-1">
                <Icon name="check" size={13} /> {length} caratteri
              </span>
            ) : (
              `Ancora ${remaining} ${remaining === 1 ? 'carattere' : 'caratteri'}`
            )}
          </span>
          {/* Il rapporto serve finché manca qualcosa; dopo, "100/50" confonde. */}
          {!enough && (
            <span className="text-[13px] text-ink-400">
              {length}/{MIN_DESCRIPTION}
            </span>
          )}
        </div>

        {error && (
          <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-berry-600">
            <Icon name="alert" size={14} />
            {error}
          </p>
        )}
      </div>

      <div className="flex gap-2 pt-1">
        <Button type="submit" loading={loading} icon="check" disabled={!enough || form.categories.length === 0}>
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
  const [form, setForm] = useState<WishlistIdeaPayload>(EMPTY_FORM)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [pendingDelete, setPendingDelete] = useState<WishlistItem | null>(null)
  const [suggestions, setSuggestions] = useState<CategorySuggestions | null>(null)

  // Si ricaricano a ogni cambio della lista: una categoria appena creata deve
  // comparire subito fra i suggerimenti, anche per chi la usa dopo.
  useEffect(() => {
    let cancelled = false
    getCategorySuggestions(participantToken)
      .then(data => !cancelled && setSuggestions(data))
      .catch(() => undefined) // I suggerimenti sono un aiuto, non un requisito.
    return () => {
      cancelled = true
    }
  }, [participantToken, items])

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setError('')
    setCategoryError('')
  }

  const closeForm = () => {
    setAdding(false)
    setEditingId(null)
    resetForm()
  }

  const openAdd = () => {
    setAdding(true)
    setEditingId(null)
    resetForm()
  }

  /** Creazione e modifica condividono validazione, normalizzazione ed errori. */
  const submitForm = async (save: (payload: WishlistIdeaPayload) => Promise<unknown>, successMessage: string) => {
    const description = form.description.trim()
    if (form.categories.length === 0) {
      setCategoryError('Scegli almeno una categoria')
      return
    }
    if (description.length < MIN_DESCRIPTION) {
      setError(`Servono almeno ${MIN_DESCRIPTION} caratteri`)
      return
    }

    setLoading(true)
    try {
      await save({ description, categories: form.categories })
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
      toast('Idea rimossa')
    } catch (err) {
      toast(getErrorMessage(err, 'Non riesco a rimuoverla. Riprova.'), 'error')
    }
    setLoading(false)
  }

  const startEdit = (item: WishlistItem) => {
    setEditingId(item.id)
    setAdding(false)
    setForm({ description: item.description, categories: item.categories })
    setError('')
    setCategoryError('')
  }

  const isFormOpen = adding || editingId !== null
  const used = suggestions?.used ?? []

  return (
    <>
      <CardHeader
        title="Le tue idee regalo"
        icon="list"
        count={items.length}
        description="Chi ti farà il regalo vedrà questa lista. Più sei preciso, meglio è."
        action={
          !isFormOpen && (
            <Button size="sm" variant="outline" icon="plus" onClick={openAdd}>
              Aggiungi
            </Button>
          )
        }
      />

      {items.length === 0 && !adding && (
        <EmptyState
          icon="gift"
          title="Nessuna idea, per ora"
          description="Aggiungine almeno una: eviterai regali a sorpresa che finiscono in un cassetto."
          action={
            <Button size="sm" icon="plus" onClick={openAdd}>
              Aggiungi la prima
            </Button>
          }
        />
      )}

      <div className="space-y-2.5">
        {items.map(item =>
          editingId === item.id ? (
            <IdeaForm
              key={item.id}
              form={form}
              onChange={setForm}
              onSubmit={() =>
                submitForm(
                  payload => updateWishlistItem(participantToken, item.id, payload),
                  'Idea aggiornata',
                )
              }
              onCancel={closeForm}
              submitLabel="Salva modifiche"
              loading={loading}
              error={error}
              categoryError={categoryError}
              used={used}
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
          <IdeaForm
            form={form}
            onChange={setForm}
            onSubmit={() =>
              submitForm(payload => addWishlistItem(participantToken, payload), 'Idea aggiunta')
            }
            onCancel={closeForm}
            submitLabel="Aggiungi l’idea"
            loading={loading}
            error={error}
            categoryError={categoryError}
            used={used}
          />
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        tone="danger"
        icon="trash"
        title="Rimuovere questa idea?"
        description={pendingDelete ? 'Sparirà dalla tua lista.' : undefined}
        confirmLabel="Rimuovi"
        loading={loading}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}
