import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getEvent, joinEvent } from '../api/client'
import type { EventPublicOut } from '../api/client'

export default function Join() {
  const { joinToken } = useParams<{ joinToken: string }>()
  const navigate = useNavigate()
  const [event, setEvent] = useState<EventPublicOut | null>(null)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchError, setFetchError] = useState('')
  const [joinError, setJoinError] = useState('')

  useEffect(() => {
    if (!joinToken) return
    getEvent(joinToken)
      .then(setEvent)
      .catch(() => setFetchError('Evento non trovato. Il link potrebbe essere errato.'))
  }, [joinToken])

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setJoinError('Inserisci il tuo nome'); return }
    setLoading(true)
    setJoinError('')
    try {
      const result = await joinEvent(joinToken!, name.trim())
      localStorage.setItem('participant_token', result.participant_token)
      navigate(`/me/${result.participant_token}`)
    } catch (err: any) {
      setJoinError(err?.response?.data?.detail ?? 'Errore durante la partecipazione')
    }
    setLoading(false)
  }

  if (fetchError) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="card max-w-sm w-full text-center">
          <div className="text-5xl mb-4">😔</div>
          <h2 className="text-2xl font-display text-xmas-red mb-2">Evento non trovato</h2>
          <p className="text-gray-500 text-sm">{fetchError}</p>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl animate-spin">⭐</div>
          <p className="mt-4 text-gray-500 font-body">Caricamento...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="text-center mb-8">
        <div className="text-6xl mb-3">🎁</div>
        <h1 className="text-4xl font-display text-xmas-red">{event.name}</h1>
        <p className="text-gray-500 mt-1">Organizzato da <strong className="text-xmas-green">{event.host_name}</strong></p>
        <div className="flex items-center justify-center gap-4 mt-3 text-sm text-gray-500 flex-wrap">
          {event.budget && <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full font-semibold">💰 Budget: €{event.budget}</span>}
          {event.event_date && <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold">📅 {new Date(event.event_date).toLocaleDateString('it-IT')}</span>}
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-semibold">👥 {event.participant_count} partecipanti</span>
        </div>
      </div>

      <div className="card w-full max-w-sm">
        <h2 className="text-2xl font-display text-xmas-red mb-1">Unisciti all'evento!</h2>
        <p className="text-gray-500 text-sm mb-5">Inserisci il tuo nome per partecipare</p>

        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">Il tuo nome</label>
            <input
              className="input-field mt-1"
              placeholder="es. Giulia"
              value={name}
              onChange={e => setName(e.target.value)}
              autoFocus
            />
          </div>

          {joinError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
              ⚠️ {joinError}
            </div>
          )}

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? '⏳ Partecipazione...' : '🎄 Partecipa!'}
          </button>
        </form>

        <p className="text-center text-gray-400 text-xs mt-4">
          Nessun account richiesto · Il link di accesso è personale
        </p>
      </div>
    </div>
  )
}
