import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchLines } from '../../api/lines'
import { fetchDepartures } from '../../api/prim'
import { useDepartureBoard } from '../useDepartureBoard'
import {
  LINE_6142,
  LINE_6140,
  NOW,
  inMinutes,
  makeDeparture,
  makeSettings,
} from '../../test-utils/fixtures'

vi.mock('../../api/prim', () => ({ fetchDepartures: vi.fn() }))
vi.mock('../../api/lines', () => ({ fetchLines: vi.fn() }))

const settings = makeSettings()

async function flush() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
  vi.mocked(fetchDepartures).mockReset()
  vi.mocked(fetchLines).mockReset()
  vi.mocked(fetchDepartures).mockResolvedValue([
    makeDeparture({ lineId: 'C00048', time: inMinutes(2) }),
    makeDeparture({
      lineId: 'C00049',
      destination: 'Robinson RER',
      direction: '',
      time: inMinutes(3),
    }),
    makeDeparture({ lineId: 'C00046', time: inMinutes(4) }),
    makeDeparture({ lineId: 'C00049', time: inMinutes(6) }),
    makeDeparture({ lineId: 'C00048', time: inMinutes(9) }),
    makeDeparture({ lineId: 'C00048', time: inMinutes(12) }),
  ])
  vi.mocked(fetchLines).mockResolvedValue({ C00048: LINE_6140, C00049: LINE_6142 })
})

describe('useDepartureBoard', () => {
  it('waits for an API key before loading', async () => {
    const { result } = renderHook(() => useDepartureBoard(settings, ''))
    await flush()

    expect(result.current.isFirstLoad).toBe(true)
    expect(fetchDepartures).not.toHaveBeenCalled()
  })

  it('loads the stop and keeps the next 3 matching departures', async () => {
    const { result } = renderHook(() => useDepartureBoard(settings, 'key'))
    await flush()

    expect(fetchDepartures).toHaveBeenCalledWith(settings.stopId, 'key', expect.any(AbortSignal))
    expect(result.current.isFirstLoad).toBe(false)
    expect(result.current.upcoming.map((d) => [d.lineId, d.time])).toEqual([
      ['C00048', inMinutes(2)],
      ['C00049', inMinutes(6)],
      ['C00048', inMinutes(9)],
    ])
    expect(result.current.lines).toEqual({ C00048: LINE_6140, C00049: LINE_6142 })
  })

  it('applies the filters of the new stop when it changes', async () => {
    const { result, rerender } = renderHook(({ stop }) => useDepartureBoard(stop, 'key'), {
      initialProps: { stop: settings },
    })
    await flush()

    rerender({ stop: makeSettings({ stopId: '42', lines: ['C00046'] }) })
    expect(result.current.isFirstLoad).toBe(true)
    await flush()

    expect(fetchDepartures).toHaveBeenLastCalledWith('42', 'key', expect.any(AbortSignal))
    expect(result.current.upcoming.map((d) => d.lineId)).toEqual(['C00046'])
  })
})
