import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchLines } from '../../api/lines'
import { fetchDepartures } from '../../api/prim'
import { DEFAULT_STOP } from '../../config'
import { useDepartureBoard } from '../useDepartureBoard'
import { LINE_6142, LINE_6140, NOW, inMinutes, makeDeparture } from '../../test-utils/fixtures'

vi.mock('../../api/prim', () => ({ fetchDepartures: vi.fn() }))
vi.mock('../../api/lines', () => ({ fetchLines: vi.fn() }))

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
    const { result } = renderHook(() => useDepartureBoard())
    await flush()

    expect(result.current.hasApiKey).toBe(false)
    expect(result.current.isFirstLoad).toBe(true)
    expect(fetchDepartures).not.toHaveBeenCalled()
  })

  it('loads the default stop and keeps the next 3 matching departures', async () => {
    localStorage.setItem('prim-api-key', 'key')

    const { result } = renderHook(() => useDepartureBoard())
    await flush()

    expect(fetchDepartures).toHaveBeenCalledWith(DEFAULT_STOP.id, 'key', expect.any(AbortSignal))
    expect(result.current.settings.stopName).toBe(DEFAULT_STOP.name)
    expect(result.current.isFirstLoad).toBe(false)
    expect(result.current.upcoming.map((d) => [d.lineId, d.time])).toEqual([
      ['C00048', inMinutes(2)],
      ['C00049', inMinutes(6)],
      ['C00048', inMinutes(9)],
    ])
    expect(result.current.lines).toEqual({ C00048: LINE_6140, C00049: LINE_6142 })
  })

  it('saves and clears the API key', async () => {
    const { result } = renderHook(() => useDepartureBoard())

    act(() => result.current.saveKey('key'))
    await flush()
    expect(result.current.hasApiKey).toBe(true)
    expect(fetchDepartures).toHaveBeenCalledTimes(1)

    act(() => result.current.clearKey())
    expect(result.current.hasApiKey).toBe(false)
  })
})
