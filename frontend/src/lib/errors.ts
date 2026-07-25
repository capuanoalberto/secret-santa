import axios from 'axios'

/** Estrae il `detail` restituito da FastAPI, con un messaggio di riserva. */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail
    if (typeof detail === 'string') return detail
  }
  return fallback
}
