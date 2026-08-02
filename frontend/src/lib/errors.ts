import axios from 'axios'

/** Pydantic antepone "Value error, " ai messaggi sollevati dai validatori. */
const VALUE_ERROR_PREFIX = /^Value error,\s*/

/**
 * Estrae il `detail` restituito da FastAPI, con un messaggio di riserva.
 *
 * FastAPI usa due forme: una stringa per gli errori sollevati a mano, e una
 * lista di oggetti per quelli di validazione. Senza il secondo caso i vincoli
 * su descrizione e categorie arriverebbero all'utente come messaggio generico.
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback
  const detail = error.response?.data?.detail

  if (typeof detail === 'string') return detail

  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0]
    if (first && typeof first.msg === 'string') {
      return first.msg.replace(VALUE_ERROR_PREFIX, '')
    }
  }

  return fallback
}
