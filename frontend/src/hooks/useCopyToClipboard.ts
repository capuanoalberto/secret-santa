import { useCallback, useEffect, useRef, useState } from 'react'

/** Copia negli appunti e mostra un feedback "copiato" per qualche secondo. */
export function useCopyToClipboard(resetAfterMs = 2000) {
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef<number>()

  useEffect(() => () => window.clearTimeout(timeoutRef.current), [])

  const copy = useCallback(async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => setCopied(false), resetAfterMs)
  }, [resetAfterMs])

  return { copied, copy }
}
