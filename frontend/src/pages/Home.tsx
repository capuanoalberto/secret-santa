import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createEvent } from '../api/client'
import { getErrorMessage } from '../lib/errors'
import { hostSession } from '../lib/storage'

export default function Home() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', host_name: '', budget: '', event_date: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.host_name.trim()) { setError('Compila tutti i campi obbligatori'); return }
    setLoading(true)
    setError('')
    try {
      const result = await createEvent({
        name: form.name.trim(),
        host_name: form.host_name.trim(),
        budget: form.budget ? parseInt(form.budget) : undefined,
        event_date: form.event_date || undefined,
      })
      hostSession.save({
        eventId: result.id,
        joinToken: result.join_token,
        hostToken: result.host_token,
      })
      navigate(`/host/${result.host_token}`)
    } catch (err) {
      setError(getErrorMessage(err, 'Errore nella creazione. Riprova.'))
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-10">
        <div className="text-7xl mb-4 animate-bounce-slow">🎅</div>
        <h1 className="text-5xl md:text-6xl font-display text-xmas-red mb-2">Secret Santa</h1>
        <p className="text-xmas-green font-body font-semibold text-lg">Ho ho ho! Organizza il tuo scambio di regali</p>
        <div className="flex justify-center gap-2 mt-3 text-2xl">
          <span>🎄</span><span>⭐</span><span>🎄</span>
        </div>
      </div>

      {/* Card */}
      <div className="card w-full max-w-md">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-2xl">✨</span>
          <h2 className="text-2xl font-display text-xmas-red">Crea un nuovo evento</h2>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Nome dell'evento *</label>
            <input
              className="input-field mt-1"
              placeholder="es. Secret Santa Famiglia 2024"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Il tuo nome (organizzatore) *</label>
            <input
              className="input-field mt-1"
              placeholder="es. Mario"
              value={form.host_name}
              onChange={e => setForm(f => ({ ...f, host_name: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Budget (€)</label>
              <input
                className="input-field mt-1"
                type="number"
                placeholder="es. 30"
                min="1"
                value={form.budget}
                onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Data evento</label>
              <input
                className="input-field mt-1"
                type="date"
                value={form.event_date}
                onChange={e => setForm(f => ({ ...f, event_date: e.target.value }))}
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
              ⚠️ {error}
            </div>
          )}

          <button type="submit" className="btn-primary w-full mt-2" disabled={loading}>
            {loading ? '⏳ Creazione in corso...' : '🎄 Crea evento'}
          </button>
        </form>
      </div>

      {/* Footer */}
      <div className="mt-10 text-center text-gray-400 text-sm">
        <p>Open source con ❤️ · <a href="https://github.com" className="hover:text-xmas-red transition-colors">GitHub</a></p>
        <div className="flex justify-center gap-4 mt-2 text-lg">
          <span>🦌</span><span>🛷</span><span>🎁</span><span>⛄</span><span>🔔</span>
        </div>
      </div>
    </div>
  )
}
