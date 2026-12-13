import type { Departure, Eta, StopSettings } from '../types'
import { normalize } from './normalize'

// A bus that just left stays listed for this long.
const GRACE_MS = 30_000

/** True if the departure matches the configured line and direction (if any). */
export function matchesSettings(departure: Departure, settings: StopSettings): boolean {
  if (settings.line && departure.lineId !== settings.line) {
    return false
  }
  if (!settings.direction) {
    return true
  }
  const wanted = normalize(settings.direction)
  return (
    normalize(departure.destination).includes(wanted) ||
    normalize(departure.direction).includes(wanted)
  )
}

/** The next `count` departures matching the settings. */
export function selectUpcoming(
  departures: Departure[],
  settings: StopSettings,
  now: number,
  count: number,
): Departure[] {
  return departures
    .filter((d) => matchesSettings(d, settings) && d.time.getTime() > now - GRACE_MS)
    .slice(0, count)
}

/** Delay in whole minutes compared to the schedule (0 if unknown or early). */
export function delayMinutes(departure: Departure): number {
  if (!departure.aimed) {
    return 0
  }
  const delay = Math.round((departure.time.getTime() - departure.aimed.getTime()) / 60_000)
  return Math.max(delay, 0)
}

export function computeEta(departure: Departure, now: number): Eta {
  if (departure.atStop) {
    return { kind: 'atStop' }
  }
  const minutes = Math.floor((departure.time.getTime() - now) / 60_000)
  if (minutes < 1) {
    return { kind: 'imminent' }
  }
  if (minutes >= 60) {
    return { kind: 'later' }
  }
  return { kind: 'minutes', minutes }
}

/** Line ids whose name and colors are needed: the filtered line and every line seen. */
export function lineIdsToLoad(departures: Departure[], settings: StopSettings): string[] {
  const ids = departures.map((d) => d.lineId)
  if (settings.line) {
    ids.push(settings.line)
  }
  return [...new Set(ids)]
}
