import { describe, expect, it } from 'vitest'
import { DEFAULT_STOP, DEPARTURE_COUNT, REFRESH_MS, TRIPS } from '../config'

describe('config', () => {
  it('targets bus 6140 at Dewoitine towards Pont de Sèvres for X', () => {
    expect(DEFAULT_STOP).toEqual({
      stopId: '42009',
      stopName: 'Dewoitine',
      lines: ['C00048'],
      direction: 'Pont de Sèvres',
    })
  })

  it('offers the 4 trips of F, each on one line at one platform', () => {
    expect(TRIPS.map(({ line, stop }) => [line.name, stop.stopName, stop.arrival])).toEqual([
      ['SUBB N', 'Marcel Sembat', 'Rond-Point André Malraux'],
      ['52', 'Denfert Rochereau', 'Porte Molitor'],
      ['52', 'Porte Molitor', 'Denfert Rochereau'],
      ['123', 'Rue du Point du Jour', 'Jean Jaurès'],
    ])
    expect(new Set(TRIPS.map((trip) => trip.id)).size).toBe(TRIPS.length)
    for (const { stop } of TRIPS) {
      expect(stop.stopId).toMatch(/^\d+$/)
      expect(stop.lines).toHaveLength(1)
    }
  })

  it('shows 3 departures', () => {
    expect(DEPARTURE_COUNT).toBe(3)
  })

  it('refreshes often enough without hammering the API', () => {
    expect(REFRESH_MS).toBeGreaterThanOrEqual(15_000)
    expect(REFRESH_MS).toBeLessThanOrEqual(60_000)
  })
})
