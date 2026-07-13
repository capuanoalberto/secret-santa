import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { getHostDashboard, assignRandom, resetAssignments } from '../api/client'
import type { HostDashboard } from '../api/client'

export default function Host() {
  const { hostToken } = useParams<{ hostToken: string }>()
  const [data, setData] = useState<HostDashboard | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [actionMsg, setActionMsg] = useState('')
  const [copiedJoin, setCopiedJoin] = useState(false)
  const [copiedHost, setCopiedHost] = useState(false)

  const load = useCallback(() => {
    if (!hostToken) return
    getHostDashboard(hostToken)
      .then(setData)
      .catch(() => setError('Dashboard non trovata. Controlla il link.'))
  }, [hostToken])

  useEffect(() => { load() }, [load])

  const copyJoinLink = () => {
    const jt = data?.event.join_token
      || localStorage.getItem(`join_token_${data?.event.id}`)
      || ''
    navigator.clipboard.writeText(`${window.location.origin}/join/${jt}`)
    setCopiedJoin(true)
    setTimeout(() => setCopiedJoin(false), 2000)
  }

  const copyHostLink = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopiedHost(true)
    setTimeout(() => setCopiedHost(false), 2000)
  }

  const handleRandomAssign = async () => {
    if (!confirm('Generare assegnazioni casuali? L\'evento verrà bloccato.')) return
    setLoading(true)
    try {
      await assignRandom(hostToken!)
      setActionMsg('✅ Assegnazioni generate! L\'evento è ora LOCKED.')
      load()
    } catch (e: any) {
      setActionMsg(`❌ ${e?.response?.data?.detail ?? 'Errore nella generazione'}`)
    }
    setLoading(false)
  }

  const handleReset = async () => {
    if (!confirm('Resettare tutte le assegnazioni? L\'evento tornerà OPEN.')) return
    setLoading(true)
    try {
      await resetAssignments(hostToken!)
      setActionMsg('🔓 Assegnazioni resettate. Evento tornato OPEN.')
      load()
    } catch { setActionMsg('❌ Errore nel reset') }
    setLoading(false)
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="card max-w-sm w-full text-center">
          <div className="text-5xl mb-4">😔</div>
          <h2 className="text-2xl font-display text-xmas-red mb-2">Ops!</h2>
          <p className="text-gray-500 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl animate-spin">⭐</div>
          <p className="mt-4 text-gray-500 font-body">Caricamento dashboard...</p>
        </div>
      </div>
    )
  }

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
          <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-3 py-1 rounded-full">👥 {data.participants.length} partecipanti</span>
          {data.event.budget && <span className="text-xs font-semibold bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">💰 €{data.event.budget}</span>}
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
              {copiedJoin ? '✅ Copiato' : '📋 Copia'}
            </button>
          </div>
          <div className="bg-red-50 rounded-2xl p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-xmas-red-dark uppercase">Link organizzatore (privato!)</p>
              <p className="text-xs text-gray-500 truncate mt-0.5">{window.location.href.substring(0, 50)}...</p>
            </div>
            <button onClick={copyHostLink} className="btn-ghost py-2 px-3 text-xs shrink-0">
              {copiedHost ? '✅ Copiato' : '📋 Copia'}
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
            {data.assignments.map((a, i) => (
              <div key={i} className="bg-gradient-to-r from-red-50 to-green-50 rounded-2xl p-3 flex items-center gap-3 border border-red-100">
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
