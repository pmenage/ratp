// Shared test data builders.

import type { Departure, LineInfo, StopSettings } from '../types'

export const NOW = new Date('2026-12-14T08:00:00+01:00').getTime()

/** A date `minutes` after NOW. */
export function inMinutes(minutes: number): Date {
  return new Date(NOW + minutes * 60_000)
}

export function makeDeparture(overrides: Partial<Departure> = {}): Departure {
  return {
    lineId: 'C00048',
    destination: 'Pont de Sèvres',
    direction: 'Pont de Sèvres',
    time: inMinutes(5),
    aimed: inMinutes(5),
    atStop: false,
    ...overrides,
  }
}

export function makeSettings(overrides: Partial<StopSettings> = {}): StopSettings {
  return {
    stopId: 'STIF:StopArea:SP:462927:',
    stopName: 'Vélizy 2',
    lines: ['C00048', 'C00049'],
    direction: 'Pont de Sèvres',
    ...overrides,
  }
}

export const LINE_6140: LineInfo = { name: '6140', color: '#ff5a00', textColor: '#ffffff' }
export const LINE_6142: LineInfo = { name: '6142', color: '#00643c', textColor: '#ffffff' }

type VisitOptions = {
  line?: string
  destination?: string
  expected?: Date
  aimed?: Date
  atStop?: boolean
}

/** One SIRI-Lite MonitoredStopVisit, as returned by PRIM. */
export function makeVisit(options: VisitOptions = {}) {
  const expected = options.expected ?? inMinutes(5)
  const aimed = options.aimed ?? expected
  const destination = options.destination ?? 'Pont de Sèvres'
  return {
    MonitoredVehicleJourney: {
      LineRef: { value: `STIF:Line::${options.line ?? 'C00048'}:` },
      DirectionName: [{ value: destination }],
      DestinationName: [{ value: destination }],
      MonitoredCall: {
        ExpectedDepartureTime: expected.toISOString(),
        AimedDepartureTime: aimed.toISOString(),
        DestinationDisplay: [{ value: destination }],
        VehicleAtStop: options.atStop ?? false,
      },
    },
  }
}

/** A full PRIM stop-monitoring response body. */
export function makeSiriResponse(visits: unknown[]) {
  return {
    Siri: {
      ServiceDelivery: {
        StopMonitoringDelivery: [{ MonitoredStopVisit: visits }],
      },
    },
  }
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status })
}
