import { useMemo } from 'react'
import { DEPARTURE_COUNT, REFRESH_MS } from '../config'
import { lineIdsToLoad, selectUpcoming } from '../lib/departures'
import type { StopSettings } from '../types'
import { useDepartures } from './useDepartures'
import { useLineInfo } from './useLineInfo'
import { useNow } from './useNow'

/** Everything the departure board of a stop needs: state, derived data and actions. */
export function useDepartureBoard(settings: StopSettings, apiKey: string) {
  const { departures, error, loading, updatedAt, refresh } = useDepartures(
    settings.stopId,
    apiKey,
    REFRESH_MS,
  )
  const now = useNow(1000)

  const allDepartures = useMemo(() => departures ?? [], [departures])
  const upcoming = useMemo(
    () => selectUpcoming(allDepartures, settings, now, DEPARTURE_COUNT),
    [allDepartures, settings, now],
  )
  const lineIds = useMemo(() => lineIdsToLoad(allDepartures, settings), [allDepartures, settings])
  const lines = useLineInfo(lineIds)

  return {
    isFirstLoad: departures === null,
    upcoming,
    lines,
    now,
    error,
    loading,
    updatedAt,
    refresh,
  }
}
