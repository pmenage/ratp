import { describe, expect, it } from 'vitest'
import { DEFAULT_STOP } from '../../config'
import { readStopSettings } from '../../lib/settings'

describe('readStopSettings', () => {
  it('uses the default stop without parameters', () => {
    expect(readStopSettings('')).toEqual({
      stopId: DEFAULT_STOP.id,
      stopName: DEFAULT_STOP.name,
      lines: DEFAULT_STOP.lines,
      direction: DEFAULT_STOP.direction,
    })
  })

  it('lets the URL override name, lines and direction of the default stop', () => {
    expect(readStopSettings('?name=Ici&lines=C1,%20C2&dir=Clamart')).toEqual({
      stopId: DEFAULT_STOP.id,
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
