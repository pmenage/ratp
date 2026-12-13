import { describe, expect, it } from 'vitest'
import {
  computeEta,
  delayMinutes,
  lineIdsToLoad,
  matchesSettings,
  selectUpcoming,
} from '../departures'
import { NOW, inMinutes, makeDeparture, makeSettings } from '../../test-utils/fixtures'

describe('matchesSettings', () => {
  it('accepts a departure on a filtered line towards the direction', () => {
    expect(matchesSettings(makeDeparture(), makeSettings())).toBe(true)
  })

  it('rejects other lines', () => {
    expect(matchesSettings(makeDeparture({ lineId: 'C00046' }), makeSettings())).toBe(false)
  })

  it('rejects other directions', () => {
    const departure = makeDeparture({ destination: 'La Cheminée', direction: 'Retour' })
    expect(matchesSettings(departure, makeSettings())).toBe(false)
  })

  it('ignores accents and case in the direction', () => {
    const departure = makeDeparture({ destination: 'PONT DE SEVRES', direction: '' })
    expect(matchesSettings(departure, makeSettings())).toBe(true)
  })

  it('also matches on the direction name', () => {
    const departure = makeDeparture({ destination: 'Terminus', direction: 'Pont de Sèvres' })
    expect(matchesSettings(departure, makeSettings())).toBe(true)
  })

  it('accepts everything without filters', () => {
    const departure = makeDeparture({ lineId: 'C99999', destination: 'Ailleurs', direction: '' })
    expect(matchesSettings(departure, makeSettings({ lines: [], direction: '' }))).toBe(true)
  })
})

describe('selectUpcoming', () => {
  const settings = makeSettings()

  it('keeps the first matching departures, up to the count', () => {
    const departures = [
      makeDeparture({ time: inMinutes(1) }),
      makeDeparture({ time: inMinutes(2), lineId: 'C00046' }),
      makeDeparture({ time: inMinutes(3) }),
      makeDeparture({ time: inMinutes(4) }),
      makeDeparture({ time: inMinutes(5) }),
    ]

    const upcoming = selectUpcoming(departures, settings, NOW, 3)

    expect(upcoming.map((d) => d.time)).toEqual([inMinutes(1), inMinutes(3), inMinutes(4)])
  })

  it('keeps a bus that left less than 30 seconds ago, drops older ones', () => {
    const justLeft = makeDeparture({ time: new Date(NOW - 20_000) })
    const gone = makeDeparture({ time: new Date(NOW - 40_000) })

    expect(selectUpcoming([gone, justLeft], settings, NOW, 3)).toEqual([justLeft])
  })
})

describe('delayMinutes', () => {
  it('returns the delay in minutes', () => {
    expect(delayMinutes(makeDeparture({ time: inMinutes(8), aimed: inMinutes(5) }))).toBe(3)
  })

  it('returns 0 when early or without schedule', () => {
    expect(delayMinutes(makeDeparture({ time: inMinutes(4), aimed: inMinutes(5) }))).toBe(0)
    expect(delayMinutes(makeDeparture({ aimed: undefined }))).toBe(0)
  })
})

describe('computeEta', () => {
  it('reports a bus at the stop', () => {
    expect(computeEta(makeDeparture({ atStop: true, time: inMinutes(3) }), NOW)).toEqual({
      kind: 'atStop',
    })
  })

  it('reports an imminent bus under one minute', () => {
    expect(computeEta(makeDeparture({ time: new Date(NOW + 59_000) }), NOW)).toEqual({
      kind: 'imminent',
    })
  })

  it('reports whole minutes', () => {
    expect(computeEta(makeDeparture({ time: new Date(NOW + 7.9 * 60_000) }), NOW)).toEqual({
      kind: 'minutes',
      minutes: 7,
    })
  })

  it('reports later for one hour or more', () => {
    expect(computeEta(makeDeparture({ time: inMinutes(60) }), NOW)).toEqual({ kind: 'later' })
  })
})

describe('lineIdsToLoad', () => {
  it('returns the filtered lines and the lines seen, without duplicates', () => {
    const departures = [
      makeDeparture({ lineId: 'C00048' }),
      makeDeparture({ lineId: 'C00046' }),
      makeDeparture({ lineId: 'C00046' }),
    ]

    expect(lineIdsToLoad(departures, makeSettings())).toEqual(['C00048', 'C00049', 'C00046'])
  })
})
