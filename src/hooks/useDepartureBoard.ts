import { useMemo } from 'react'
import { DEPARTURE_COUNT, REFRESH_MS } from '../config'
import { lineIdsToLoad, selectUpcoming } from '../lib/departures'
import { readStopSettings } from '../lib/settings'
import { useApiKey } from './useApiKey'
import { useDepartures } from './useDepartures'
import { useLineInfo } from './useLineInfo'
import { useNow } from './useNow'

const settings = readStopSettings(window.location.search)

/** Everything the departure board needs: state, derived data and actions. */
export function useDepartureBoard() {
  const { apiKey, saveKey, clearKey } = useApiKey()
  const { departures, error, loading, updatedAt, refresh } = useDepartures(
    settings.stopId,
    apiKey,
    REFRESH_MS,
  )
  const now = useNow(1000)

  const allDepartures = useMemo(() => departures ?? [], [departures])
  const upcoming = useMemo(
    () => selectUpcoming(allDepartures, settings, now, DEPARTURE_COUNT),
    [allDepartures, now],
  )
  const lineIds = useMemo(() => lineIdsToLoad(allDepartures, settings), [allDepartures])
  const lines = useLineInfo(lineIds)

  return {
    settings,
    hasApiKey: apiKey !== '',
    saveKey,
    clearKey,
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
