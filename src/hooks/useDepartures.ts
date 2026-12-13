import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '../api/ApiError'
import { fetchDepartures } from '../api/prim'
import type { ApiErrorKind, Departure } from '../types'

type Session = {
  id: string
  controller: AbortController
  inFlight: boolean
}

/** Last result, tagged with the session (stop + key) it belongs to. */
type Snapshot = {
  sessionId: string
  departures: Departure[] | null
  error: ApiErrorKind | null
  updatedAt: Date | null
}

/**
 * Departures at the stop, refreshed every `refreshMs` while the page is
 * visible, and right away when it becomes visible again.
 *
 * Each stop/key pair is a session: changing either cancels the request in
 * flight, and results from another session are never returned. Within a
 * session, a refresh is skipped while the previous one is still running.
 */
export function useDepartures(stopId: string, apiKey: string, refreshMs: number) {
  const sessionId = apiKey ? `${stopId}|${apiKey}` : ''
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [loadingSessionId, setLoadingSessionId] = useState<string | null>(null)
  const session = useRef<Session | null>(null)

  const refresh = useCallback(async () => {
    const current = session.current
    if (!current || current.inFlight) {
      return
    }
    current.inFlight = true
    setLoadingSessionId(current.id)
    try {
      const departures = await fetchDepartures(stopId, apiKey, current.controller.signal)
      if (current.controller.signal.aborted) {
        return
      }
      setSnapshot({ sessionId: current.id, departures, error: null, updatedAt: new Date() })
    } catch (e) {
      if (current.controller.signal.aborted) {
        return
      }
      const error = e instanceof ApiError ? e.kind : 'network'
      // Keep the last departures of this session on screen, with the error
      setSnapshot((previous) => ({
        sessionId: current.id,
        departures: previous?.sessionId === current.id ? previous.departures : null,
        error,
        updatedAt: previous?.sessionId === current.id ? previous.updatedAt : null,
      }))
    } finally {
      current.inFlight = false
      setLoadingSessionId((loading) => (loading === current.id ? null : loading))
    }
  }, [stopId, apiKey])

  useEffect(() => {
    if (!sessionId) {
      return
    }
    const current: Session = { id: sessionId, controller: new AbortController(), inFlight: false }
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
  }, [sessionId, refresh, refreshMs])

  const own = sessionId !== '' && snapshot?.sessionId === sessionId ? snapshot : null

  return {
    departures: own?.departures ?? null,
    error: own?.error ?? null,
    loading: sessionId !== '' && loadingSessionId === sessionId,
    updatedAt: own?.updatedAt ?? null,
    refresh,
  }
}
