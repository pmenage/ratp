// Real-time departures from the PRIM SIRI-Lite Stop Monitoring API.
// Called directly from the browser: the API allows CORS.

import type { Departure } from '../types'
import { ApiError } from './ApiError'
import { readDate, readLineCode, readText, toMonitoringRef } from './siri'

const PRIM_URL = 'https://prim.iledefrance-mobilites.fr/marketplace/stop-monitoring'

// Give up on a request after this long, so a stalled network never blocks refreshes.
const TIMEOUT_MS = 10_000

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any

function toDeparture(visit: Json): Departure | undefined {
  const journey = visit?.MonitoredVehicleJourney ?? {}
  const call = journey.MonitoredCall ?? {}
  const time =
    readDate(call.ExpectedDepartureTime) ??
    readDate(call.ExpectedArrivalTime) ??
    readDate(call.AimedDepartureTime) ??
    readDate(call.AimedArrivalTime)
  if (!time) {
    return undefined
  }
  return {
    lineId: readLineCode(readText(journey.LineRef)),
    destination:
      readText(call.DestinationDisplay) ||
      readText(journey.DestinationName) ||
      readText(journey.DirectionName) ||
      '—',
    direction: readText(journey.DirectionName),
    time,
    aimed: readDate(call.AimedDepartureTime) ?? readDate(call.AimedArrivalTime),
    atStop: call.VehicleAtStop === true,
  }
}

async function request(url: string, apiKey: string): Promise<Response> {
  try {
    return await fetch(url, {
      headers: { apikey: apiKey, Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch {
    throw new ApiError('network')
  }
}

/** All departures at the stop, sorted by time. */
export async function fetchDepartures(stop: string, apiKey: string): Promise<Departure[]> {
  const url = `${PRIM_URL}?MonitoringRef=${encodeURIComponent(toMonitoringRef(stop))}`
  const res = await request(url, apiKey)

  if (res.status === 401 || res.status === 403) {
    throw new ApiError('unauthorized', res.status)
  }
  if (res.status === 429) {
    throw new ApiError('quota', res.status)
  }
  if (!res.ok) {
    throw new ApiError('http', res.status)
  }

  const data: Json = await res.json()
  const deliveries: Json[] = data?.Siri?.ServiceDelivery?.StopMonitoringDelivery ?? []
  const visits: Json[] = deliveries.flatMap((d) => d?.MonitoredStopVisit ?? [])

  return visits
    .map(toDeparture)
    .filter((d): d is Departure => d !== undefined)
    .sort((a, b) => a.time.getTime() - b.time.getTime())
}
