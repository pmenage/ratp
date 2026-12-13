import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '../api/ApiError'
import { fetchDepartures } from '../api/prim'
import type { ApiErrorKind, Departure } from '../types'

type Session = {
  controller: AbortController
  inFlight: boolean
}

/**
 * Departures at the stop, refreshed every `refreshMs` while the page is
 * visible, and right away when it becomes visible again.
 *
 * Each stop/key pair is a session: changing either cancels the request in
 * flight, so a late answer for the old key is never shown. Within a session,
 * a refresh is skipped while the previous one is still running.
 */
export function useDepartures(stopId: string, apiKey: string, refreshMs: number) {
  const [departures, setDepartures] = useState<Departure[] | null>(null)
  const [error, setError] = useState<ApiErrorKind | null>(null)
  const [loading, setLoading] = useState(false)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const session = useRef<Session | null>(null)

  const refresh = useCallback(async () => {
    const current = session.current
    if (!current || current.inFlight) {
      return
    }
    current.inFlight = true
    setLoading(true)
    try {
      const result = await fetchDepartures(stopId, apiKey, current.controller.signal)
      if (current.controller.signal.aborted) {
        return
      }
      setDepartures(result)
      setError(null)
      setUpdatedAt(new Date())
    } catch (e) {
      if (current.controller.signal.aborted) {
        return
      }
      setError(e instanceof ApiError ? e.kind : 'network')
    } finally {
      current.inFlight = false
      if (session.current === current) {
        setLoading(false)
      }
    }
  }, [stopId, apiKey])

  useEffect(() => {
    if (!apiKey) {
      setDepartures(null)
      setError(null)
      setLoading(false)
      return
    }
    const current: Session = { controller: new AbortController(), inFlight: false }
    session.current = current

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
      current.controller.abort()
      session.current = null
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [apiKey, refresh, refreshMs])

  return { departures, error, loading, updatedAt, refresh }
}
