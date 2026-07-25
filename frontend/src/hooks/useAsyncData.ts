import { useCallback, useEffect, useState } from 'react'

/**
 * Carica dati una volta e li rende ricaricabili.
 * `fetcher` deve essere stabile (avvolgilo in `useCallback`): è la dipendenza
 * che determina quando ricaricare.
 */
export function useAsyncData<T>(fetcher: () => Promise<T>, errorMessage: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')

  const reload = useCallback(() => {
    fetcher()
      .then(setData)
      .catch(() => setError(errorMessage))
  }, [fetcher, errorMessage])

  useEffect(() => { reload() }, [reload])

  return { data, error, reload }
}
