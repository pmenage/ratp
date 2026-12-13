// Real-time departures from the PRIM SIRI-Lite Stop Monitoring API.
// Called directly from the browser: the API allows CORS.

import type { Departure } from '../types'
import { ApiError } from './ApiError'
import {
  readDate,
  readLineCode,
  readText,
  toMonitoringRef,
  type SiriStopMonitoringResponse,
  type SiriStopVisit,
} from './siri'

const PRIM_URL = 'https://prim.iledefrance-mobilites.fr/marketplace/stop-monitoring'

// Give up on a request after this long, so a stalled network never blocks refreshes.
const TIMEOUT_MS = 10_000

function toDeparture(visit: SiriStopVisit): Departure | undefined {
  const journey = visit.MonitoredVehicleJourney ?? {}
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

async function request(url: string, apiKey: string, signal?: AbortSignal): Promise<Response> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  try {
    return await fetch(url, {
      headers: { apikey: apiKey, Accept: 'application/json' },
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
  } catch (error) {
    // Cancelled by the caller: not a network problem, let the caller ignore it
    if (signal?.aborted) {
      throw error
    }
    throw new ApiError('network')
  }
}

/**
 * All departures at the stop, sorted by time.
 * `signal` lets the caller cancel the request (e.g. when the key changes).
 */
export async function fetchDepartures(
  stop: string,
  apiKey: string,
  signal?: AbortSignal,
): Promise<Departure[]> {
  const url = `${PRIM_URL}?MonitoringRef=${encodeURIComponent(toMonitoringRef(stop))}`
  const res = await request(url, apiKey, signal)

  if (res.status === 401 || res.status === 403) {
    throw new ApiError('unauthorized', res.status)
  }
  if (res.status === 429) {
    throw new ApiError('quota', res.status)
  }
  if (!res.ok) {
    throw new ApiError('http', res.status)
  }

  const data: SiriStopMonitoringResponse = await res.json()
  const deliveries = data.Siri?.ServiceDelivery?.StopMonitoringDelivery ?? []
  const visits = deliveries.flatMap((delivery) => delivery.MonitoredStopVisit ?? [])

  return visits
    .map(toDeparture)
    .filter((departure): departure is Departure => departure !== undefined)
    .sort((a, b) => a.time.getTime() - b.time.getTime())
}
