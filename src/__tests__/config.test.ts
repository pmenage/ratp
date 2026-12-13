import { describe, expect, it } from 'vitest'
import { DEFAULT_STOP, DEPARTURE_COUNT, REFRESH_MS } from '../config'

describe('config', () => {
  it('targets buses 6140 and 6142 at Vélizy 2 towards Pont de Sèvres', () => {
    expect(DEFAULT_STOP).toEqual({
      id: 'STIF:StopArea:SP:462927:',
      name: 'Vélizy 2',
      lines: ['C00048', 'C00049'],
      direction: 'Pont de Sèvres',
    })
  })

  it('shows 3 departures', () => {
    expect(DEPARTURE_COUNT).toBe(3)
  })

  it('refreshes often enough without hammering the API', () => {
    expect(REFRESH_MS).toBeGreaterThanOrEqual(15_000)
    expect(REFRESH_MS).toBeLessThanOrEqual(60_000)
  })
})
