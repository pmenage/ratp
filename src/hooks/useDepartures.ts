import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../api/ApiError'
import { fetchDepartures } from '../api/prim'
import type { ApiErrorKind, Departure } from '../types'

/**
 * Departures at the stop, refreshed every `refreshMs` while the page is
 * visible, and right away when it becomes visible again.
 */
export function useDepartures(stopId: string, apiKey: string, refreshMs: number) {
  const [departures, setDepartures] = useState<Departure[] | null>(null)
  const [error, setError] = useState<ApiErrorKind | null>(null)
  const [loading, setLoading] = useState(false)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)

  const refresh = useCallback(async () => {
    if (!apiKey) {
      return
    }
    setLoading(true)
    try {
      setDepartures(await fetchDepartures(stopId, apiKey))
      setError(null)
      setUpdatedAt(new Date())
    } catch (e) {
      setError(e instanceof ApiError ? e.kind : 'network')
    } finally {
      setLoading(false)
    }
  }, [stopId, apiKey])

  useEffect(() => {
    if (!apiKey) {
      setDepartures(null)
      setError(null)
      return
    }
    refresh()
    let timer = window.setInterval(refresh, refreshMs)

    const onVisibilityChange = () => {
      window.clearInterval(timer)
      if (document.visibilityState === 'visible') {
        refresh()
        timer = window.setInterval(refresh, refreshMs)
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [apiKey, refresh, refreshMs])

  return { departures, error, loading, updatedAt, refresh }
}
