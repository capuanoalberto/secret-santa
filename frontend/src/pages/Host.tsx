import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getHostDashboard, assignRandom, resetAssignments } from '../api/client'
import { ErrorScreen, LoadingScreen } from '../components/StatusScreen'
import Pill from '../components/Pill'
import { useAsyncData } from '../hooks/useAsyncData'
import { useCopyToClipboard } from '../hooks/useCopyToClipboard'
import { getErrorMessage } from '../lib/errors'
import { hostSession } from '../lib/storage'

export default function Host() {
  const { hostToken } = useParams<{ hostToken: string }>()
  const [loading, setLoading] = useState(false)
  const [actionMsg, setActionMsg] = useState('')
  const joinLink = useCopyToClipboard()
  const hostLink = useCopyToClipboard()

  const fetchDashboard = useCallback(() => getHostDashboard(hostToken!), [hostToken])
  const { data, error, reload } = useAsyncData(fetchDashboard, 'Dashboard non trovata. Controlla il link.')

  const copyJoinLink = () => {
    const token = data?.event.join_token || hostSession.joinTokenFor(data?.event.id) || ''
    joinLink.copy(`${window.location.origin}/join/${token}`)
  }

  const handleRandomAssign = async () => {
    if (!confirm('Generare assegnazioni casuali? L\'evento verrà bloccato.')) return
    setLoading(true)
    try {
      await assignRandom(hostToken!)
      setActionMsg('✅ Assegnazioni generate! L\'evento è ora LOCKED.')
      reload()
    } catch (err) {
      setActionMsg(`❌ ${getErrorMessage(err, 'Errore nella generazione')}`)
    }
    setLoading(false)
  }

  const handleReset = async () => {
    if (!confirm('Resettare tutte le assegnazioni? L\'evento tornerà OPEN.')) return
    setLoading(true)
    try {
      await resetAssignments(hostToken!)
      setActionMsg('🔓 Assegnazioni resettate. Evento tornato OPEN.')
      reload()
    } catch (err) {
      setActionMsg(`❌ ${getErrorMessage(err, 'Errore nel reset')}`)
    }
    setLoading(false)
  }

  if (error) return <ErrorScreen message={error} />
  if (!data) return <LoadingScreen message="Caricamento dashboard..." />

  const isLocked = data.event.status === 'LOCKED'

  return (
    <div className="min-h-screen px-4 py-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="text-5xl mb-2">🎄</div>
        <h1 className="text-3xl font-display text-xmas-red">{data.event.name}</h1>
        <p className="text-gray-500 mt-1">Dashboard organizzatore · <strong className="text-xmas-green">{data.event.host_name}</strong></p>
        <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
          {isLocked
            ? <span className="badge-locked">🔒 LOCKED</span>
            : <span className="badge-open">🟢 OPEN</span>
          }
          <Pill tone="blue">👥 {data.participants.length} partecipanti</Pill>
          {data.event.budget != null && <Pill tone="yellow">💰 €{data.event.budget}</Pill>}
        </div>
      </div>

      {/* Action message */}
      {actionMsg && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-2xl px-4 py-3 text-center font-semibold">
          {actionMsg}
        </div>
      )}

      {/* Links */}
      <div className="card mb-4">
        <h2 className="text-xl font-display text-xmas-red mb-3">🔗 Link da condividere</h2>
        <div className="space-y-3">
          <div className="bg-green-50 rounded-2xl p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-xmas-green-dark uppercase">Link per i partecipanti</p>
              <p className="text-xs text-gray-500 truncate mt-0.5">{window.location.origin}/join/...</p>
            </div>
            <button onClick={copyJoinLink} className="btn-secondary py-2 px-3 text-xs shrink-0">
              {joinLink.copied ? '✅ Copiato' : '📋 Copia'}
            </button>
          </div>
          <div className="bg-red-50 rounded-2xl p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-xmas-red-dark uppercase">Link organizzatore (privato!)</p>
              <p className="text-xs text-gray-500 truncate mt-0.5">{window.location.href.substring(0, 50)}...</p>
            </div>
            <button onClick={() => hostLink.copy(window.location.href)} className="btn-ghost py-2 px-3 text-xs shrink-0">
              {hostLink.copied ? '✅ Copiato' : '📋 Copia'}
            </button>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="card mb-4">
        <h2 className="text-xl font-display text-xmas-red mb-3">⚡ Azioni</h2>
        <div className="flex flex-wrap gap-3">
          {!isLocked && (
            <button
              className="btn-primary flex-1 min-w-[140px]"
              onClick={handleRandomAssign}
              disabled={loading || data.participants.length < 2}
            >
              🎲 Sorteggio casuale
            </button>
          )}
          {isLocked && (
            <button className="btn-ghost flex-1 min-w-[140px]" onClick={handleReset} disabled={loading}>
              🔓 Resetta assegnazioni
            </button>
          )}
        </div>
        {data.participants.length < 2 && !isLocked && (
          <p className="text-xs text-gray-400 mt-2">Servono almeno 2 partecipanti per il sorteggio</p>
        )}
      </div>

      {/* Participants */}
      <div className="card mb-4">
        <h2 className="text-xl font-display text-xmas-red mb-3">👥 Partecipanti ({data.participants.length})</h2>
        {data.participants.length === 0 ? (
          <div className="text-center py-6 text-gray-400">
            <div className="text-3xl mb-2">⏳</div>
            <p className="text-sm">Nessun partecipante ancora.<br />Condividi il link!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {data.participants.map(p => (
              <div key={p.id} className="bg-gray-50 rounded-2xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-xmas-red rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {p.name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-sm">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.wishlist_items.length} desideri</p>
                  </div>
                </div>
                <div className="text-right">
                  {p.wishlist_items.length > 0 ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">✅ Wishlist ok</span>
                  ) : (
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">📭 Vuota</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Assignments */}
      {isLocked && data.assignments.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-display text-xmas-red mb-3">🎁 Assegnazioni</h2>
          <div className="space-y-2">
            {data.assignments.map(a => (
              <div key={a.giver_id} className="bg-gradient-to-r from-red-50 to-green-50 rounded-2xl p-3 flex items-center gap-3 border border-red-100">
                <div className="w-8 h-8 bg-xmas-red rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {a.giver_name[0].toUpperCase()}
                </div>
                <div className="flex-1 flex items-center gap-2">
                  <span className="font-bold text-gray-800 text-sm">{a.giver_name}</span>
                  <span className="text-xmas-gold text-lg">→</span>
                  <span className="font-bold text-xmas-green text-sm">{a.receiver_name}</span>
                </div>
                <div className="text-lg">🎁</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
