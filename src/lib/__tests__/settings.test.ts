import { describe, expect, it } from 'vitest'
import { DEFAULT_STOP } from '../../config'
import { readStopSettings } from '../settings'

describe('readStopSettings', () => {
  it('returns null without any stop parameter', () => {
    expect(readStopSettings('')).toBeNull()
    expect(readStopSettings('?utm_source=home')).toBeNull()
  })

  it('lets the URL override name, lines and direction of the default stop', () => {
    expect(readStopSettings('?name=Ici&lines=C1,%20C2&dir=Clamart')).toEqual({
      stopId: DEFAULT_STOP.stopId,
      stopName: 'Ici',
      lines: ['C1', 'C2'],
      direction: 'Clamart',
    })
  })

  it('drops the default filters for a custom stop', () => {
    expect(readStopSettings('?stop=2159')).toEqual({
      stopId: '2159',
      stopName: '2159',
      lines: [],
      direction: '',
    })
  })

  it('reads every parameter for a custom stop', () => {
    expect(readStopSettings('?stop=2159&name=Mairie&lines=C00051,,C00043&dir=Clamart')).toEqual({
      stopId: '2159',
      stopName: 'Mairie',
      lines: ['C00051', 'C00043'],
      direction: 'Clamart',
    })
  })
})
