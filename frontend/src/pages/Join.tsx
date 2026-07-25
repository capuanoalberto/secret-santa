import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getEvent, joinEvent } from '../api/client'
import type { EventPublicOut } from '../api/client'
import { ErrorScreen, LoadingScreen } from '../components/StatusScreen'
import Pill from '../components/Pill'
import { getErrorMessage } from '../lib/errors'
import { participantSession } from '../lib/storage'

export default function Join() {
  const { joinToken } = useParams<{ joinToken: string }>()
  const navigate = useNavigate()
  const [event, setEvent] = useState<EventPublicOut | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchError, setFetchError] = useState('')
  const [joinError, setJoinError] = useState('')

  useEffect(() => {
    if (!joinToken) return
    // Chi ha già partecipato da questo browser salta direttamente alla sua pagina.
    const savedToken = participantSession.tokenForEvent(joinToken)
    if (savedToken) {
      navigate(`/me/${savedToken}`)
      return
    }
    getEvent(joinToken)
      .then(setEvent)
      .catch(() => setFetchError('Evento non trovato. Il link potrebbe essere errato.'))
  }, [joinToken, navigate])

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setJoinError('Inserisci il tuo nome'); return }
    if (!email.trim()) { setJoinError('Inserisci la tua email'); return }
    setLoading(true)
    setJoinError('')
    try {
      const result = await joinEvent(joinToken!, { name: name.trim(), email: email.trim() })
      participantSession.save({
        token: result.participant_token,
        email: result.email,
        name: result.name,
        joinToken: joinToken!,
      })
      navigate(`/me/${result.participant_token}`)
    } catch (err) {
      setJoinError(getErrorMessage(err, 'Errore durante la partecipazione'))
    }
    setLoading(false)
  }

  if (fetchError) return <ErrorScreen title="Evento non trovato" message={fetchError} />
  if (!event) return <LoadingScreen />

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="text-center mb-8">
        <div className="text-6xl mb-3">🎁</div>
        <h1 className="text-4xl font-display text-xmas-red">{event.name}</h1>
        <p className="text-gray-500 mt-1">Organizzato da <strong className="text-xmas-green">{event.host_name}</strong></p>
        <div className="flex items-center justify-center gap-4 mt-3 text-sm text-gray-500 flex-wrap">
          {event.budget != null && <Pill tone="yellow">💰 Budget: €{event.budget}</Pill>}
          {event.event_date && <Pill tone="green">📅 {new Date(event.event_date).toLocaleDateString('it-IT')}</Pill>}
          <Pill tone="blue">👥 {event.participant_count} partecipanti</Pill>
        </div>
      </div>

      <div className="card w-full max-w-sm">
        <h2 className="text-2xl font-display text-xmas-red mb-1">Unisciti all'evento!</h2>
        <p className="text-gray-500 text-sm mb-5">Accedi con la tua email per recuperare il tuo profilo o registrarti automaticamente.</p>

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
          <div>
            <label className="text-xs font-bold text-xmas-red-dark uppercase tracking-wide">La tua email</label>
            <input
              className="input-field mt-1"
              type="email"
              placeholder="es. giulia@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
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
