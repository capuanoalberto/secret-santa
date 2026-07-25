/** Unico punto in cui vivono le chiavi di localStorage usate dall'app. */
const KEYS = {
  participantToken: 'participant_token',
  participantEmail: 'participant_email',
  participantName: 'participant_name',
  participantJoinToken: 'participant_event_join_token',
} as const

export interface ParticipantSession {
  token: string
  email: string
  name: string
  joinToken: string
}

export const participantSession = {
  save({ token, email, name, joinToken }: ParticipantSession) {
    localStorage.setItem(KEYS.participantToken, token)
    localStorage.setItem(KEYS.participantEmail, email)
    localStorage.setItem(KEYS.participantName, name)
    localStorage.setItem(KEYS.participantJoinToken, joinToken)
  },

  /** Token salvato su questo browser, ma solo se appartiene all'evento indicato. */
  tokenForEvent(joinToken: string): string | null {
    const token = localStorage.getItem(KEYS.participantToken)
    const storedJoinToken = localStorage.getItem(KEYS.participantJoinToken)
    return token && storedJoinToken === joinToken ? token : null
  },
}

export const hostSession = {
  save({ eventId, joinToken, hostToken }: { eventId: string; joinToken: string; hostToken: string }) {
    localStorage.setItem(`host_${joinToken}`, hostToken)
    localStorage.setItem(`join_token_${eventId}`, joinToken)
  },

  /** Fallback per il link di invito quando la dashboard non lo restituisce. */
  joinTokenFor(eventId: string | undefined): string | null {
    return eventId ? localStorage.getItem(`join_token_${eventId}`) : null
  },
}
