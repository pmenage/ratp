import { useCallback, useState } from 'react'

const STORAGE_KEY = 'prim-api-key'

/** PRIM API key, stored only in this browser's localStorage. */
export function useApiKey() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEY) ?? '')

  const saveKey = useCallback((key: string) => {
    const trimmed = key.trim()
    if (!trimmed) {
      return
    }
    localStorage.setItem(STORAGE_KEY, trimmed)
    setApiKey(trimmed)
  }, [])

  const clearKey = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setApiKey('')
  }, [])

  return { apiKey, saveKey, clearKey }
}
